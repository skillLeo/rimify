<?php

declare(strict_types=1);

namespace App\Services\Storefront;

use App\Domain\Fitment\Data\TyreSize;
use App\Domain\Fitment\Infrastructure\EloquentTyreCatalogue;
use App\Domain\Fitment\Resolver\FitmentResolver;
use App\Domain\Fitment\Resolver\WheelSets;
use App\Domain\Fitment\Tyres\KomplettradRefusal;
use App\Domain\Fitment\Tyres\MixedPair;
use App\Domain\Fitment\Tyres\TyreEligibility;
use App\Domain\Fitment\Verdict\Condition;
use App\Domain\Fitment\Verdict\ConditionGroups;
use App\Domain\Fitment\Verdict\FitmentVerdict;
use App\Domain\Fitment\Verdict\PapersWording;
use App\Domain\Fitment\Verdict\ScopedAnswer;
use App\Domain\Fitment\Verdict\VerdictStatus;
use App\Domain\Storefront\VehicleContext;
use App\Enums\CatalogueStatus;
use App\Enums\TyreSeason;
use App\Models\BalanceWeightColour;
use App\Models\TyreVariant;
use App\Models\Vehicle;
use App\Models\WheelConfig;
use App\Services\Commerce\KomplettradPrice;
use App\Services\Commerce\KomplettradPricer;
use App\Services\Commerce\KomplettradSettings;
use App\Support\GermanFormat;
use App\Support\LinePrice;
use App\Support\MakeName;
use App\Support\Money;
use App\Support\Seller;
use App\Support\Shipping;
use App\Support\WheelTitle;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;

/**
 * The basket, held in the session and re-priced from the catalogue on every render.
 *
 * The session stores what the customer chose — a configuration id, a tyre id, a colour id and a
 * quantity — and nothing else. It never stores a price: a price in a session is a price that can
 * be stale by the time it is charged, and the one number a customer will check against their bank
 * statement is not a number worth caching.
 *
 * Every line is a WHEEL line. RIMIFY sells Felgen alone or Kompletträder, never a standalone tyre
 * (ACCURACY.md D6); a Komplettrad is a wheel line that carries its tyre. Whether that tyre may go
 * on that wheel on the chosen car is asked of the fitment engine on every add and on every render
 * (R-13), and a line that has stopped being sellable is marked, never dropped (R-11).
 */
final readonly class Basket
{
    public const SESSION_KEY = 'cart';

    /**
     * The RDKS answer — basket-level, one car, one answer — bound to the make it was given for
     * (§4.2): `['choice' => 'ja'|'nein', 'makeKey' => 'volkswagen', 'unitPriceCents' => 4900,
     * 'priceId' => 17]`. The two quote fields are never rendered, summed or billed; they exist so
     * that a price which moves between the render and the submission can be seen (§5.3).
     */
    public const SESSION_TPMS = 'cart_tpms';

    /** The shipping method the customer chose at the checkout (D-449); until then the cheapest. */
    public const SESSION_SHIPPING = 'cart_shipping';

    /** Why an order with a demo line cannot be placed. Demo rows are walkable; nothing binding happens. */
    public const DEMO_REFUSAL = 'In deinem Warenkorb liegen Felgen aus unserem Beispielsortiment. '
        .'Du kannst dir alles ansehen, bestellen kannst du sie noch nicht – es wurde nichts bestellt und nichts berechnet.';

    /** On production: a line whose verdict rests on an example document (decision 6, D-239). */
    public const DEMO_DOCUMENT_REFUSAL = 'Für eine Felge in deinem Warenkorb ist das Gutachten bei uns nur als Beispiel hinterlegt. '
        .'Bestellen kannst du sie so nicht – es wurde nichts bestellt und nichts berechnet.';

    public const SHIPPING_REFUSAL = 'Die Versandkosten werden noch festgelegt. Solange kannst du noch nicht bestellen – '
        .'dein Warenkorb bleibt gespeichert.';

    public const BLOCKED_REFUSAL = 'Eine Position im Warenkorb kann so nicht bestellt werden. Im Warenkorb siehst du, welche es ist.';

    public const EMPTY_REFUSAL = 'Dein Warenkorb ist noch leer – lege zuerst eine Felge hinein.';

    /** A Komplettrad while the mounting fee is unconfigured: nothing is guessed, the order waits (D-032). */
    public const MOUNTING_REFUSAL = 'Der Preis für Montage und Auswuchten steht noch nicht fest. '
        .'Solange kannst du Kompletträder noch nicht bestellen – dein Warenkorb bleibt gespeichert.';

    /** A Komplettrad without RDKS: its standard valves, at no charge (D-443). */
    public const VALVES_INCLUDED = 'Ventile (inklusive)';

    /** A Komplettrad in the basket and no answer to the RDKS question yet (§4.9). */
    public const TPMS_UNANSWERED_REFUSAL = 'Bitte sag uns noch, ob du RDKS-Sensoren brauchst.';

    /** `Ja` for a make whose sensor price nobody has entered: nothing is guessed, the order waits (§4.9). */
    public const TPMS_UNAVAILABLE_REFUSAL = 'Für dein Fahrzeug können wir RDKS-Sensoren gerade nicht '
        .'berechnen. Bestell ohne Sensoren oder schreib uns – wir melden uns mit dem Preis.';

    /** What the checkout card says while the make has no price (§8.3); `%s` is the make label. */
    public const TPMS_NO_PRICE_NOTICE = 'Für %s haben wir den Preis für RDKS-Sensoren noch nicht hinterlegt. '
        .'Schreib uns kurz – wir melden uns mit dem Preis. Ohne Sensoren kannst du sofort bestellen.';

    /** The same card with no vehicle at all — unreachable behind BLOCKED_REFUSAL, but never an empty notice. */
    public const TPMS_NO_VEHICLE_NOTICE = 'Für RDKS-Sensoren brauchen wir dein Fahrzeug – der Preis hängt von der Automarke ab.';

    /* What the add-time gate answers (§4.4), each a full sentence. */
    /** The page answered for another car than the one chosen by now, in another window: nothing is added for a car not on screen. */
    public const VEHICLE_CHANGED = 'Dein Fahrzeug wurde in einem anderen Fenster geändert. Prüf die Angaben und leg es noch einmal in den Warenkorb.';

    public const WHEEL_GONE = 'Diese Felge gibt es nicht mehr.';

    public const WHEEL_NOT_PERMITTED = 'Diese Felge ist für dein Fahrzeug nicht freigegeben.';

    /** UNKNOWN is not NOT_PERMITTED (R-07): a car with no Gutachten on file is not told it is unapproved. */
    public const WHEEL_UNKNOWN = 'Zu dieser Felge liegt uns für dein Fahrzeug kein Gutachten vor. Schreib uns, dann prüfen wir das für dich.';

    /** A paper on record names the car and something it needs is open (D-405): never „kein Gutachten“ beside it (R-17). */
    public const WHEEL_OPEN = 'Die Freigabe dieser Felge für dein Fahrzeug können wir noch nicht bestätigen. Schreib uns, dann prüfen wir das für dich.';

    /** The wheel is approved, the tyres are not settled: the rim is not sold until they are (fail closed). */
    public const TYRES_UNKNOWN = 'Die Felge ist für dein Fahrzeug freigegeben, die Reifen dazu können wir aber nicht bestätigen. Deshalb verkaufen wir dir die Felge noch nicht – schreib uns, dann prüfen wir das für dich.';

    /** The same, where the tyres wait only for fields of the car's papers (D-286): the way on is the customer's own. */
    public const TYRES_AWAIT_PAPERS = 'Die Felge ist für dein Fahrzeug freigegeben. Für die Reifen fehlen in unseren Fahrzeugdaten noch Achslasten oder Höchstgeschwindigkeit aus der Zulassungsbescheinigung Teil I – schreib uns, dann prüfen wir das für dich.';

    public const TYRES_NOT_PERMITTED = 'Die Felge ist für dein Fahrzeug freigegeben, die Reifen, die das Gutachten dazu nennt, aber nicht. Deshalb verkaufen wir dir die Felge nicht.';

    /** A version a car may have on one axle, or only beside another: never four of it (the client's fourth change). */
    public const ONLY_IN_SET = 'Für dein Fahrzeug ist diese Ausführung nur zusammen mit einer anderen für die zweite Achse freigegeben, nicht als vier gleiche Felgen.';

    /** Two versions no released paper names together for this car. */
    public const NOT_A_SET = 'Für dein Fahrzeug liegt uns für diese zwei Ausführungen zusammen keine Freigabe vor.';

    /** A set exists only for a car: without one nothing says which two versions belong together. */
    public const SET_NEEDS_CAR = 'Für einen Satz aus zwei Ausführungen brauchen wir dein Fahrzeug. Wähle es bitte aus, dann prüfen wir ihn.';

    public const WHEEL_SOLD_OUT = 'Diese Größe ist zurzeit nicht verfügbar.';

    public const TYRE_GONE = 'Diesen Reifen gibt es nicht mehr.';

    /**
     * One season on the whole set (the client's lists: Storefront 2.1 item 18, D-545): our rule, not the Gutachten's — the
     * engine's gate takes two seasons the document allows (TyreEligibility::permitsMixed()), so this sentence names no document.
     */
    public const MIXED_SEASONS = 'Vorne und hinten brauchen Reifen derselben Saison: Sommer-, Winter- oder Ganzjahresreifen, nicht gemischt.';

    public const NO_WEIGHT_COLOUR_REFUSAL = 'Kompletträder können wir gerade nicht zusammenstellen. Die Felge allein kannst du bestellen.';

    /** The product page's code for the sentence above — the one refusal the engine does not raise. */
    public const NO_WEIGHT_COLOUR_CODE = 'NO_WEIGHT_COLOUR';

    public const WEIGHT_COLOUR_GONE = 'Diese Farbe für die Wuchtgewichte gibt es nicht mehr.';

    /** A colour with a surcharge is never chosen for the visitor (his #15, § 312a Abs. 3 BGB, D-355). */
    public const WEIGHT_COLOUR_MISSING = 'Wähl bitte eine Farbe für die Wuchtgewichte.';

    /* How a line that has become unsellable is marked on render (§4.5). Never dropped. */
    public const LINE_TYRE_GONE = 'Diesen Reifen gibt es nicht mehr. Nimm bitte einen anderen oder bestell die Felge allein.';

    public const LINE_VEHICLE_MISSING = 'Für dieses Komplettrad brauchen wir dein Fahrzeug. Wähle es bitte wieder aus, dann prüfen wir die Reifengröße erneut.';

    public const LINE_COLOUR_GONE = 'Die gewählte Farbe der Wuchtgewichte gibt es nicht mehr. Bitte wähle eine neue Farbe.';

    /** What an unpriced component reads (§8.2) — the same words unconfigured shipping uses. */
    public const OPEN_PRICE = 'wird noch festgelegt';

    public function __construct(
        private FitmentResolver $resolver,
        private TyreEligibility $eligibility,
        private KomplettradPricer $pricer,
        private KomplettradSettings $settings,
        private WheelSets $wheelSets,
    ) {}

    /**
     * @return array{lines: list<array<string, mixed>>, totals: array<string, mixed>}
     */
    public function summary(Request $request): array
    {
        $vehicleId = $this->vehicleId($request);
        $raw = $this->raw($request);
        // The active colours, read once per render and only when a Komplettrad line needs them.
        $colours = $this->hasSet($raw) ? $this->activeColours() : new Collection;
        $lines = [];
        $subtotal = 0;

        // One entry is one line — or, for Mischbereifung, two: the front axle's and the rear's (#20, D-105).
        foreach ($raw as $line) {
            foreach ($this->render($line, $vehicleId, $colours) as $rendered) {
                $subtotal += (int) $rendered['lineTotalCents'];
                $lines[] = $rendered;
            }
        }

        // The sensors are part of the goods, so they are in the subtotal — and only on `ja` (§4.8).
        $tpms = $this->tpms($request, $lines);
        $subtotal += (int) $tpms['totalCents'];
        $lines = self::withValves($lines, $tpms['choice'] ?? null);

        // What the basket holds decides which methods ship it; the customer's choice while it still does, else the cheapest.
        $types = self::productTypes($lines);
        $method = Shipping::chosen($this->shippingChoice($request), $types, $subtotal);
        $shipping = $method->forSubtotal($subtotal);

        // While the shipping price is unknown it stays out of the total: the page says so beside
        // the figure rather than adding a number nobody has confirmed.
        $total = $subtotal + ($shipping ?? 0);
        // German prices are shown gross, so VAT is extracted from the total rather than added — in
        // integers, rounded as an invoice rounds (Money), never through a float rate. A Kleinunternehmer
        // (§ 19 UStG) charges none: the rate is 0 and the summary has no VAT line.
        $rate = Seller::current()->vatRateBp();
        $tax = Money::fromMinor($total)->vatIncluded($rate)->toMinor();

        return [
            'lines' => $lines,
            'totals' => [
                'subtotalCents' => $subtotal,
                'subtotal' => GermanFormat::money($subtotal),
                'shippingConfigured' => $method->configured(),
                'shippingCents' => $shipping,
                'shipping' => $shipping === null ? self::OPEN_PRICE : GermanFormat::money($shipping),
                'freeShipping' => $shipping === 0 && $subtotal > 0,
                // The method the total holds and every one the customer may choose instead, priced for this subtotal.
                'shippingMethod' => $method->view($subtotal),
                'shippingMethods' => array_map(static fn (Shipping $option): array => $option->view($subtotal), Shipping::options($types)),
                'vatRateBp' => $rate,
                'taxCents' => $tax,
                'tax' => GermanFormat::money($tax),
                'totalCents' => $total,
                'total' => GermanFormat::money($total),
                'count' => array_sum(array_map(static fn (array $l): int => (int) $l['quantity'], $lines)),
                // Like shipping: while the client has not named the fee, no Komplettrad can be ordered.
                'mountingConfigured' => $this->mountingConfigured(),
                'tpms' => $tpms,
            ],
        ];
    }

    /**
     * Why an order cannot be placed from this basket, or null when nothing in the basket stands in
     * the way. The checkout shows the same sentence the server answers a submission with.
     */
    public function orderRefusal(Request $request): ?string
    {
        return $this->refusalOf($this->summary($request));
    }

    /**
     * The refusals in order (§4.9); each replaces nothing above it.
     *
     * @param  array{lines: list<array<string, mixed>>, totals: array<string, mixed>}  $summary
     */
    public function refusalOf(array $summary): ?string
    {
        $lines = $summary['lines'];

        if ($lines === []) {
            return self::EMPTY_REFUSAL;
        }

        // A demo wheel — or, on a Komplettrad, a demo tyre: the line says so, and it is never sold.
        foreach ($lines as $line) {
            if (($line['demo'] ?? true) !== false) {
                return self::DEMO_REFUSAL;
            }
        }

        // An example document never stands behind a real order (decision 6, D-239). On production — where none should
        // exist at all (demo:assert-clean) — a line resting on one is refused; elsewhere it is bought, and the order is
        // born demo (OrderWriter), so the test environment's own reset takes it away.
        if (app()->environment('production')) {
            foreach ($lines as $line) {
                if (($line['demoDocument'] ?? false) === true) {
                    return self::DEMO_DOCUMENT_REFUSAL;
                }
            }
        }

        // Stock, an unsellable verdict, and any line the render marked with a reason.
        foreach ($lines as $line) {
            $verdict = $line['verdict'] ?? null;

            if (($line['inStock'] ?? false) !== true
                || ($line['blockReasons'] ?? []) !== []
                || (is_array($verdict) && ($verdict['sellable'] ?? false) !== true)) {
                return self::BLOCKED_REFUSAL;
            }
        }

        // A Komplettrad whose mounting fee nobody has named: nothing is guessed, nothing is
        // silently zero, and the order waits until the figure exists (D-032).
        foreach ($lines as $line) {
            if (($line['isSet'] ?? false) === true && ($line['priceOpen'] ?? true) === true) {
                return self::MOUNTING_REFUSAL;
            }
        }

        // The RDKS question, asked only of a basket with a Komplettrad (D-034): unanswered holds
        // the order; `ja` for a make without a price is a number nobody confirmed (§4.9).
        $tpms = $summary['totals']['tpms'] ?? null;
        $tpms = is_array($tpms) ? $tpms : [];

        if (($tpms['applicable'] ?? false) === true) {
            $choice = $tpms['choice'] ?? null;

            if ($choice === null) {
                return self::TPMS_UNANSWERED_REFUSAL;
            }

            if ($choice === 'ja' && ($tpms['available'] ?? false) !== true) {
                return self::TPMS_UNAVAILABLE_REFUSAL;
            }
        }

        if ($summary['totals']['shippingConfigured'] !== true) {
            return self::SHIPPING_REFUSAL;
        }

        return null;
    }

    /**
     * Add a line, or raise the quantity if it is already there.
     *
     * Keyed on the configuration and the tyre, not on a generated line id: choosing the same
     * combination twice is one line of eight, not two lines of four, and a basket that shows it
     * twice reads as a bug. A Felge and a Komplettrad of the same rim are two lines.
     *
     * The colour is an attribute, not part of the identity: merging keeps the stored colour unless
     * a new one is passed, and a Komplettrad added without one gets the admin's standard colour where it costs nothing
     * (§4.1, D-355) — never a surcharge the visitor did not pick.
     */
    public function add(
        Request $request,
        int $wheelConfigId,
        int $quantity,
        ?int $tyreVariantId = null,
        ?int $weightColourId = null,
        ?int $rearTyreVariantId = null,
        ?int $rearWheelConfigId = null,
    ): void {
        // A rear tyre only beside a front one: Mischbereifung is a Komplettrad (#20).
        $rearTyreVariantId = $tyreVariantId === null ? null : $rearTyreVariantId;
        $key = $this->key($wheelConfigId, $tyreVariantId, $rearTyreVariantId, $rearWheelConfigId);
        $cart = $this->rawKeyed($request);
        $existing = $cart[$key] ?? [];

        $colourId = $weightColourId ?? $this->id($existing['weightColourId'] ?? null);

        // Nothing paid is chosen for the visitor (his #15, § 312a Abs. 3 BGB, D-355): a Komplettrad added without a colour
        // takes the standard one only where it costs nothing — refusalFor() refused it before this where it would cost.
        if ($tyreVariantId !== null && $colourId === null) {
            $colourId = self::freeStandardColour()?->id;
        }

        $cart[$key] = [
            'kind' => 'WHEEL',
            'wheelConfigId' => $wheelConfigId,
            'tyreVariantId' => $tyreVariantId,
            'weightColourId' => $tyreVariantId === null ? null : $colourId,
            // A set per axle is 2 + 2, fixed (D-335): added again, it stays the one set — never 4 + 4.
            'quantity' => $rearTyreVariantId !== null || $rearWheelConfigId !== null ? TyreEligibility::MIXED_PER_AXLE : min(99, (int) ($existing['quantity'] ?? 0) + $quantity),
        ];

        // Two versions of the rim (the client's fourth change): the rear axle's. `wheelConfigId` is then the front axle's.
        if ($rearWheelConfigId !== null) {
            $cart[$key]['rearWheelConfigId'] = $rearWheelConfigId;
        }

        // Mischbereifung (D-105): the rear axle's tyre; `quantity` is then the wheels on EACH axle. Every other entry
        // keeps the shape it always had.
        if ($rearTyreVariantId !== null) {
            $cart[$key]['rearTyreVariantId'] = $rearTyreVariantId;
        }

        $request->session()->put(self::SESSION_KEY, $cart);
    }

    /**
     * Why this line may not be added right now, or null when it may — the server-side gate (R-11).
     *
     * The product page disables its button in the same cases; this is the same rule on the server,
     * so a stale tab or a hand-made request cannot put a wheel the engine refuses for the chosen
     * car — or a tyre the document does not permit on it — into the basket under a success toast.
     * With no vehicle a Felge makes no claim in either direction and may be added; a Komplettrad
     * may not, because without a verdict there is no permitted-size list (D-033).
     *
     * The quantity is a parameter, not something this method can recover: four Kompletträder
     * against one tyre in stock are refused at the click, not discovered at the checkout.
     *
     * Only a wheel that is in the shop: a published, real model. A draft, an archived model or any
     * demonstration row is not on the storefront (the review release §2), so a hand-made request for
     * one is answered as for a wheel that is gone.
     */
    public function refusalFor(
        Request $request,
        int $wheelConfigId,
        ?int $tyreVariantId = null,
        ?int $weightColourId = null,
        int $quantity = 1,
        ?int $rearTyreVariantId = null,
        ?int $rearWheelConfigId = null,
    ): ?string {
        if ($rearTyreVariantId !== null && $tyreVariantId === null) {
            return self::TYRE_GONE;
        }

        if ($rearWheelConfigId !== null) {
            return $this->setRefusal($request, $wheelConfigId, $rearWheelConfigId, $tyreVariantId, $weightColourId, $rearTyreVariantId);
        }

        $config = WheelConfig::query()->with('wheelModel')->find($wheelConfigId);
        $model = $config?->wheelModel;

        // The acceptance set's wheels are the one exception, off production (AcceptanceSet).
        if ($config === null || $model === null || $model->refusedAsDemo() || $model->status !== CatalogueStatus::Published) {
            return self::WHEEL_GONE;
        }

        $vehicleId = $this->vehicleId($request);
        $verdict = $vehicleId === null ? null : $this->resolver->resolve($vehicleId, $config->id);
        $live = $verdict;

        // The rim alone, where it sells while the tyres wait for the papers (D-289): its own answer.
        if ($verdict !== null && $tyreVariantId === null) {
            $verdict = $verdict->forRimAlone() ?? $verdict;
        }

        $refusal = $verdict === null ? null : self::verdictRefusal($verdict);

        if ($refusal !== null) {
            return $refusal;
        }

        // A version the car may have on one axle, or only beside another, is never four of it.
        if ($vehicleId !== null && $live !== null && $this->wheelSets->of($vehicleId, [(int) $config->id => $live])->onlyInSet((int) $config->id)) {
            return self::ONLY_IN_SET;
        }

        // Available or not, never a count (his admin items 7 and 10, D-299, D-301): a size marked „nicht verfügbar“ is
        // refused, and nothing is held against a shelf — the basket's own lines included.
        if (! $config->available) {
            return self::WHEEL_SOLD_OUT;
        }

        // Everything below is Komplettrad-only.
        if ($tyreVariantId === null) {
            return null;
        }

        if ($verdict === null) {
            return KomplettradRefusal::NoVehicle->sentenceDe();
        }

        $tyre = TyreVariant::query()->with('brand')->find($tyreVariantId);
        $rear = $rearTyreVariantId === null ? null : TyreVariant::query()->with('brand')->find($rearTyreVariantId);

        if ($tyre === null || ($rearTyreVariantId !== null && $rear === null)) {
            return self::TYRE_GONE;
        }

        // The one place "may this tyre go on this wheel on this car" is answered (R-13) — for a set per axle, this pair
        // from the document's table or list, each tyre on its own axle (D-105, D-335), two on each whatever was posted.
        if ($rear !== null && ! self::oneSeason($tyre, $rear)) {
            return self::MIXED_SEASONS;
        }

        $refusal = $rear === null
            ? $this->eligibility->permits($verdict, EloquentTyreCatalogue::toRecord($tyre), $quantity)
            : $this->eligibility->permitsMixed($verdict, EloquentTyreCatalogue::toRecord($tyre), EloquentTyreCatalogue::toRecord($rear), TyreEligibility::MIXED_PER_AXLE);

        if ($refusal !== null) {
            // A rule about makers or profile types says the document's own clause with it (D-336, R-17).
            return $this->eligibility->sentenceFor($verdict, $refusal);
        }

        return self::colourRefusal($weightColourId);
    }

    /**
     * Why two versions of a rim may not be added as a set right now: the car's papers name them together, each version's own
     * answer holds on its axle, both are available, and for a Komplettrad this pair of tyres goes across the two wheels. The
     * set's gate on the server (R-11), as refusalFor() is the single wheel's.
     */
    private function setRefusal(Request $request, int $frontId, int $rearId, ?int $tyreVariantId, ?int $weightColourId, ?int $rearTyreVariantId): ?string
    {
        $configs = WheelConfig::query()->with('wheelModel')->whereIn('id', [$frontId, $rearId])->get()->keyBy('id');
        $front = $configs->get($frontId);
        $rear = $configs->get($rearId);

        foreach ([$front, $rear] as $config) {
            $model = $config?->wheelModel;

            if ($model === null || $model->refusedAsDemo() || $model->status !== CatalogueStatus::Published) {
                return self::WHEEL_GONE;
            }
        }

        /** @var WheelConfig $front */
        /** @var WheelConfig $rear */
        $vehicleId = $this->vehicleId($request);

        if ($vehicleId === null) {
            return self::SET_NEEDS_CAR;
        }

        $set = $this->wheelSets->find($vehicleId, $frontId, $rearId);

        if ($set === null) {
            return self::NOT_A_SET;
        }

        foreach ([$set->front, $set->rear] as $verdict) {
            $refusal = self::verdictRefusal($tyreVariantId === null ? ($verdict->forRimAlone() ?? $verdict) : $verdict);

            if ($refusal !== null) {
                return $refusal;
            }
        }

        if (! $front->available || ! $rear->available) {
            return self::WHEEL_SOLD_OUT;
        }

        if ($tyreVariantId === null) {
            return null;
        }

        $tyre = TyreVariant::query()->with('brand')->find($tyreVariantId);
        $rearTyre = $rearTyreVariantId === null ? null : TyreVariant::query()->with('brand')->find($rearTyreVariantId);

        if ($tyre === null || $rearTyre === null) {
            return self::TYRE_GONE;
        }

        if (! self::oneSeason($tyre, $rearTyre)) {
            return self::MIXED_SEASONS;
        }

        $combined = $set->combined();
        $refusal = $this->eligibility->permitsMixed($combined, EloquentTyreCatalogue::toRecord($tyre), EloquentTyreCatalogue::toRecord($rearTyre), TyreEligibility::MIXED_PER_AXLE);

        if ($refusal !== null) {
            return $this->eligibility->sentenceFor($combined, $refusal);
        }

        return self::colourRefusal($weightColourId);
    }

    /** Whether two tyres are one season, as the tyre step offers them (D-545): a season not on record goes with none. */
    private static function oneSeason(TyreVariant $front, TyreVariant $rear): bool
    {
        return MixedPair::sameSeason(EloquentTyreCatalogue::toRecord($front), EloquentTyreCatalogue::toRecord($rear));
    }

    private static function colourRefusal(?int $weightColourId): ?string
    {
        if ($weightColourId === null) {
            if (BalanceWeightColour::default() === null) {
                return self::NO_WEIGHT_COLOUR_REFUSAL;
            }

            // No colour chosen: the free standard one goes in (add()); one with a surcharge only when the visitor picks it.
            return self::freeStandardColour() === null ? self::WEIGHT_COLOUR_MISSING : null;
        }

        return BalanceWeightColour::query()->active()->whereKey($weightColourId)->exists()
            ? null
            : self::WEIGHT_COLOUR_GONE;
    }

    /**
     * A quantity of zero is a removal, which is what the stepper's minus reaches at one. A set per axle has no stepper: it
     * is 2 + 2 (D-335), and any other amount leaves it as it is.
     */
    public function setQuantity(Request $request, string $key, int $quantity): void
    {
        $key = self::entryKey($key);
        $cart = $this->rawKeyed($request);

        if (! isset($cart[$key])) {
            return;
        }

        if ($quantity < 1) {
            unset($cart[$key]);
        } elseif ($this->id($cart[$key]['rearTyreVariantId'] ?? null) !== null || $this->id($cart[$key]['rearWheelConfigId'] ?? null) !== null) {
            return;
        } else {
            $line = $cart[$key];
            $line['quantity'] = min(99, $quantity);
            $cart[$key] = $line;
        }

        $request->session()->put(self::SESSION_KEY, $cart);
    }

    public function remove(Request $request, string $key): void
    {
        $cart = $this->rawKeyed($request);
        unset($cart[self::entryKey($key)]);

        $request->session()->put(self::SESSION_KEY, $cart);
    }

    /** Whether the basket holds this entry already: a set per axle added again stays the one set (D-335), and says so. */
    public function holds(Request $request, string $key): bool
    {
        return isset($this->rawKeyed($request)[self::entryKey($key)]);
    }

    /** Whether the same two versions lie in the basket as rims alone, beside this Komplettrad on them. */
    public function rimSetHeldBeside(Request $request, string $key): bool
    {
        $entry = $this->rawKeyed($request)[self::entryKey($key)] ?? [];
        $front = $this->id($entry['wheelConfigId'] ?? null);
        $rear = $this->id($entry['rearWheelConfigId'] ?? null);

        return $front !== null && $rear !== null && isset($this->rawKeyed($request)[$this->key($front, null, null, $rear)]);
    }

    /** Whether the entry is a set per axle — two lines, two tyres, sold together (D-105, D-335). */
    public function isSetPerAxle(Request $request, string $key): bool
    {
        $entry = $this->rawKeyed($request)[self::entryKey($key)] ?? [];

        return $this->id($entry['rearTyreVariantId'] ?? null) !== null || $this->id($entry['rearWheelConfigId'] ?? null) !== null;
    }

    public function clear(Request $request): void
    {
        $request->session()->forget(self::SESSION_KEY);
        $request->session()->forget(self::SESSION_TPMS);
        $request->session()->forget(self::SESSION_SHIPPING);
    }

    /**
     * The Wuchtgewichte colour of a Komplettrad line (§4.10): null once set, else why not. The
     * colour is re-checked for `active` here, whatever the page offered (R-11). A line that is
     * not a Komplettrad carries no weights, so there is nothing to set and nothing is written.
     */
    public function setWeightColour(Request $request, string $key, int $colourId): ?string
    {
        $key = self::entryKey($key);
        $cart = $this->rawKeyed($request);
        $line = $cart[$key] ?? null;

        if ($line === null || $this->id($line['tyreVariantId'] ?? null) === null) {
            return null;
        }

        if (! BalanceWeightColour::query()->active()->whereKey($colourId)->exists()) {
            return self::WEIGHT_COLOUR_GONE;
        }

        $line['weightColourId'] = $colourId;
        $cart[$key] = $line;

        $request->session()->put(self::SESSION_KEY, $cart);

        return null;
    }

    /**
     * Takes the tyre off a Komplettrad line (§4.10): the old key goes, the rims merge into the
     * Felgen-only line of the same configuration, capped at 99 like every merge. The colour goes
     * with the tyre — there are no weights without one. False when the key names no Komplettrad.
     */
    public function removeTyre(Request $request, string $key): bool
    {
        $key = self::entryKey($key);
        $cart = $this->rawKeyed($request);
        $line = $cart[$key] ?? null;

        if ($line === null || $this->id($line['tyreVariantId'] ?? null) === null) {
            return false;
        }

        $wheelConfigId = $this->id($line['wheelConfigId'] ?? null);

        if ($wheelConfigId === null) {
            return false;
        }

        unset($cart[$key]);

        // A set of two versions keeps its rims as the same set: two on each axle.
        $rearWheelConfigId = $this->id($line['rearWheelConfigId'] ?? null);

        if ($rearWheelConfigId !== null) {
            $cart[$this->key($wheelConfigId, null, null, $rearWheelConfigId)] = [
                'kind' => 'WHEEL',
                'wheelConfigId' => $wheelConfigId,
                'rearWheelConfigId' => $rearWheelConfigId,
                'tyreVariantId' => null,
                'weightColourId' => null,
                'quantity' => TyreEligibility::MIXED_PER_AXLE,
            ];
            $request->session()->put(self::SESSION_KEY, $cart);

            return true;
        }

        $target = $this->key($wheelConfigId);
        $existing = $cart[$target] ?? [];
        // A set per axle is 2 + 2 whatever an older session holds (D-335): both axles' rims stay, four.
        $rims = $this->id($line['rearTyreVariantId'] ?? null) === null
            ? max(1, (int) ($line['quantity'] ?? 1))
            : TyreEligibility::MIXED_PER_AXLE + TyreEligibility::MIXED_PER_AXLE;

        $cart[$target] = [
            'kind' => 'WHEEL',
            'wheelConfigId' => $wheelConfigId,
            'tyreVariantId' => null,
            'weightColourId' => null,
            'quantity' => min(99, (int) ($existing['quantity'] ?? 0) + $rims),
        ];

        $request->session()->put(self::SESSION_KEY, $cart);

        return true;
    }

    /**
     * Records the RDKS answer (§5.3), bound to the current vehicle's make, together with the quote
     * the customer was just shown — the id and the cents of the live row — so a price that moves
     * between this render and the submission can be seen (§4.2). On `nein` there is nothing to
     * charge and nothing to compare, and the quote fields are null. The whole array is rewritten;
     * a stale entry is overwritten, never trusted.
     */
    public function answerTpms(Request $request, string $choice): void
    {
        $make = $this->vehicleMake($request);
        $price = $choice === 'ja' ? $this->pricer->sensorFor($make) : null;

        $request->session()->put(self::SESSION_TPMS, [
            'choice' => $choice,
            'makeKey' => $make === null ? '' : MakeName::key($make),
            'unitPriceCents' => $price?->priceCents,
            'priceId' => $price?->priceId,
        ]);
    }

    /** The RDKS answer as it applies to the current vehicle: null while unanswered, or answered for another make (§4.2). */
    public function tpmsChoice(Request $request): ?string
    {
        $make = $this->vehicleMake($request);

        return $this->boundChoice($this->storedTpms($request), $make === null ? '' : MakeName::key($make));
    }

    /**
     * Whether the sensor price the customer was quoted (§4.2) no longer matches the live row for
     * the current vehicle's make: a changed price, a different row or a row that has gone means
     * the order must not be written at a figure nobody confirmed (§5.3). False whenever there is
     * no bound `ja` to compare — an unanswered or stale answer is refused by refusalOf(), not here.
     */
    public function tpmsQuoteChanged(Request $request): bool
    {
        $stored = $this->storedTpms($request);
        $make = $this->vehicleMake($request);

        if ($this->boundChoice($stored, $make === null ? '' : MakeName::key($make)) !== 'ja') {
            return false;
        }

        $fresh = $this->pricer->sensorFor($make);

        /*
         * A quote from the default carries no row id, so `priceId` is null on both sides while
         * nothing has changed — and stops matching the moment the admin enters a row for this make,
         * which is exactly when the customer would otherwise be billed a figure they never saw.
         */
        return $fresh === null
            || $fresh->priceId !== $stored['priceId']
            || $fresh->priceCents !== $stored['unitPriceCents'];
    }

    /** Drops the RDKS answer, so the question is asked again — at whatever the price now is. */
    public function forgetTpms(Request $request): void
    {
        $request->session()->forget(self::SESSION_TPMS);
    }

    /**
     * What the basket holds of Kompletträder, for the steps that lead to another: its wheels — the one answer on the sensors goes for them
     * all (D-411) — and its lines. As the render counts them, so a line whose wheel has gone counts for nothing. Read only where it holds any.
     *
     * @return array{wheels: int, keys: list<string>}
     */
    public function setsHeld(Request $request): array
    {
        if (! $this->containsSet($request)) {
            return ['wheels' => 0, 'keys' => []];
        }

        $tpms = $this->summary($request)['totals']['tpms'];

        return ['wheels' => (int) $tpms['quantity'], 'keys' => array_map('strval', array_keys($this->rawKeyed($request)))];
    }

    /** Whether any line in the session is a Komplettrad — read from the session shape alone, without a render. */
    public function containsSet(Request $request): bool
    {
        return $this->hasSet($this->raw($request));
    }

    /**
     * `wheel:12` for a Felge, `wheel:12:tyre:7` for a Komplettrad, `wheel:12:tyre:7:rear:9` for Mischbereifung — the
     * Felgen key is byte-identical to before, so existing sessions survive.
     */
    /**
     * What the panel after an add says (the client's #16): the line just added — for a mixed set its two axles — at the
     * amount just added and that amount's price, and the basket's count and subtotal as they now stand. Every figure is
     * the render's own (LinePrice, R-10); null where the entry did not render (a row gone in between).
     *
     * `listed`: the entry is one of the combinations the Gutachten lists (D-335) — a Komplettrad, never „Mischbereifung“.
     *
     * @return array{lines: list<array{title: string, detail: string, quantity: int, price: string}>, count: int, subtotal: string, listed: bool}|null
     */
    public function added(Request $request, string $entryKey, int $quantity): ?array
    {
        $summary = $this->summary($request);
        $lines = [];
        $wheels = 0;
        $listed = false;

        foreach ($summary['lines'] as $line) {
            if (self::entryKey((string) $line['key']) !== $entryKey) {
                continue;
            }

            $wheels += ($line['isSet'] ?? false) === true ? $quantity : 0;

            $tyre = is_array($line['tyre'] ?? null) ? $line['tyre'] : null;
            $mixed = is_array($line['mixed'] ?? null) ? $line['mixed'] : null;
            $listed = $listed || ($mixed['listed'] ?? false) === true;
            $detail = array_values(array_filter([
                $mixed !== null ? (($line['isSet'] ?? false) === true ? 'Komplettrad, ' : 'Felge, ').$mixed['axleLabel'] : $line['setLabel'],
                $line['sizeLabel'],
                $line['subtitle'],
                // The size in one piece, on a phone too.
                $tyre === null ? null : trim($tyre['brandName'].' '.$tyre['name'].' '.str_replace(' ', GermanFormat::NBSP, (string) $tyre['sizeLabel'])),
            ]));

            $lines[] = [
                'title' => trim($line['brandName'].' '.$line['title']),
                // No line begins with its „·“.
                'detail' => implode(GermanFormat::NBSP.'· ', $detail),
                'quantity' => $quantity,
                'price' => LinePrice::total(Money::fromMinor((int) $line['unitPriceCents']), $quantity)->format(),
            ];
        }

        // The sensors a „Ja“ adds to these wheels stand as their own line, so the subtotal below adds up (D-132).
        $tpms = $summary['totals']['tpms'];

        if ($lines !== [] && $wheels > 0 && ($tpms['choice'] ?? null) === 'ja' && is_int($tpms['unitPriceCents'] ?? null)) {
            $lines[] = [
                'title' => 'RDKS-Sensoren',
                'detail' => 'Wir setzen die Sensoren gleich mit ein.',
                'quantity' => $wheels,
                'price' => LinePrice::total(Money::fromMinor($tpms['unitPriceCents']), $wheels)->format(),
            ];
        }

        return $lines === [] ? null : [
            'lines' => $lines,
            'count' => (int) $summary['totals']['count'],
            'subtotal' => (string) $summary['totals']['subtotal'],
            'listed' => $listed,
        ];
    }

    public function key(int $wheelConfigId, ?int $tyreVariantId = null, ?int $rearTyreVariantId = null, ?int $rearWheelConfigId = null): string
    {
        return 'wheel:'.$wheelConfigId
            .($rearWheelConfigId === null ? '' : ':satz:'.$rearWheelConfigId)
            .($tyreVariantId === null ? '' : ':tyre:'.$tyreVariantId)
            .($tyreVariantId === null || $rearTyreVariantId === null ? '' : ':rear:'.$rearTyreVariantId);
    }

    /**
     * The session entry a rendered line belongs to: a mixed set's two lines (`…:axle:FRONT`, `…:axle:REAR`) are one
     * entry, so a change on either changes both — the axles are sold together or not at all.
     */
    public static function entryKey(string $lineKey): string
    {
        return (string) preg_replace('/:axle:(FRONT|REAR)$/', '', $lineKey);
    }

    /**
     * The EU tyre label, only where the tyre carries a verified EPREL id (ACCURACY D7) — the rule
     * the homepage's featured tyre already applies. Without one, no label is shown at all; a
     * missing class inside a labelled tyre is null, never invented. The snow and ice pictograms
     * are true only where „ja“ is on record (D-302): null is not shown as either.
     *
     * @return array{fuel: string|null, wetGrip: string|null, noiseDb: int|null, noiseClass: string|null, snowGrip: bool|null, iceGrip: bool|null, eprelId: string}|null
     */
    public static function euLabel(TyreVariant $tyre): ?array
    {
        $eprel = $tyre->eprel_id;

        if (! is_string($eprel) || trim($eprel) === '') {
            return null;
        }

        $fuel = $tyre->eu_fuel_class;
        $wet = $tyre->eu_wet_grip_class;
        $noise = $tyre->eu_noise_db;
        $noiseClass = $tyre->eu_noise_class;

        return [
            'fuel' => is_string($fuel) && $fuel !== '' ? $fuel : null,
            'wetGrip' => is_string($wet) && $wet !== '' ? $wet : null,
            'noiseDb' => is_numeric($noise) ? (int) $noise : null,
            'noiseClass' => is_string($noiseClass) && $noiseClass !== '' ? $noiseClass : null,
            'snowGrip' => $tyre->eu_snow_grip,
            'iceGrip' => $tyre->eu_ice_grip,
            'eprelId' => $eprel,
        ];
    }

    /** Whether the admin has named the mounting fee (D-032), read exactly as the pricer reads it. */
    private function mountingConfigured(): bool
    {
        return $this->settings->mountingPerWheelCents() !== null;
    }

    /** The customer's chosen shipping method, by its id; null until they choose one. */
    public function shippingChoice(Request $request): ?int
    {
        $id = $request->session()->get(self::SESSION_SHIPPING);

        return is_int($id) && $id > 0 ? $id : null;
    }

    /** The customer's choice, taken where it ships this basket — the request says so (ShippingChoiceRequest). */
    public function chooseShipping(Request $request, int $id): void
    {
        $request->session()->put(self::SESSION_SHIPPING, $id);
    }

    /**
     * What a basket holds, as a shipping method names it: rims alone, Kompletträder, or both.
     *
     * @param  list<array<string, mixed>>  $lines
     * @return list<string>
     */
    public static function productTypes(array $lines): array
    {
        $types = [];

        foreach ($lines as $line) {
            $types[($line['isSet'] ?? false) === true ? 'komplettrad' : 'felgen'] = true;
        }

        return array_keys($types);
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function rawKeyed(Request $request): array
    {
        $cart = $request->session()->get(self::SESSION_KEY, []);

        if (! is_array($cart)) {
            return [];
        }

        $out = [];

        foreach ($cart as $key => $line) {
            if (is_string($key) && is_array($line)) {
                $out[$key] = $line;
            }
        }

        return $out;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function raw(Request $request): array
    {
        $cart = $request->session()->get(self::SESSION_KEY, []);

        if (! is_array($cart)) {
            return [];
        }

        $out = [];

        foreach ($cart as $line) {
            if (is_array($line)) {
                $out[] = $line;
            }
        }

        return $out;
    }

    /** @param  list<array<string, mixed>>  $raw */
    private function hasSet(array $raw): bool
    {
        foreach ($raw as $line) {
            if ($this->id($line['tyreVariantId'] ?? null) !== null) {
                return true;
            }
        }

        return false;
    }

    /** A positive id from whatever the session holds, or null. */
    private function id(mixed $value): ?int
    {
        return is_numeric($value) && (int) $value > 0 ? (int) $value : null;
    }

    /**
     * The admin's standard colour for the Wuchtgewichte where it costs nothing: what a Komplettrad gets when the visitor
     * picked none (D-355). Null where it carries a surcharge — a paid choice is the visitor's alone (§ 312a Abs. 3 BGB).
     */
    private static function freeStandardColour(): ?BalanceWeightColour
    {
        $standard = BalanceWeightColour::default();

        return $standard !== null && (int) $standard->surcharge_cents === 0 ? $standard : null;
    }

    /**
     * @return Collection<array-key, BalanceWeightColour> the active colours in the admin's order, keyed by id
     */
    private function activeColours(): Collection
    {
        return BalanceWeightColour::query()
            ->active()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->keyBy('id');
    }

    /**
     * A line whose catalogue row has gone is dropped rather than rendered half-empty — but only
     * because it no longer exists at all. A line that still exists and has merely become
     * unavailable, or has stopped being permitted on the chosen car, is kept and MARKED: silently
     * removing it leaves the customer with no idea why their basket changed, and the whole value
     * of this product is that it explains itself.
     *
     * A Komplettrad is re-verified the same way on every render (§4.5): its tyre and its colour are
     * re-read like the wheel, the verdict is re-resolved from the current cookie vehicle, and the
     * fitment engine is asked again whether the tyre may go on it at the current quantity.
     *
     * A standalone tyre line left in an older session is not a product RIMIFY sells, so it is not
     * rendered, priced or counted.
     *
     * Mischbereifung (#20, D-105) is one entry and two lines — the front axle's tyre and the rear's, `quantity` of each
     * on the same rim size — checked together against the document's table on every render, and each carrying what
     * its axle asks for, for the order's record.
     *
     * @param  array<string, mixed>  $line
     * @param  Collection<array-key, BalanceWeightColour>  $colours
     * @return list<array<string, mixed>>
     */
    private function render(array $line, ?int $vehicleId, Collection $colours): array
    {
        if (($line['kind'] ?? 'WHEEL') !== 'WHEEL') {
            return [];
        }

        $quantity = max(1, (int) ($line['quantity'] ?? 1));

        $config = WheelConfig::query()
            ->with(['wheelModel.brand', 'wheelFinish'])
            ->find($line['wheelConfigId'] ?? null);

        if ($config === null) {
            return [];
        }

        $tyreId = $this->id($line['tyreVariantId'] ?? null);
        $isSet = $tyreId !== null;
        $rearId = $isSet ? $this->id($line['rearTyreVariantId'] ?? null) : null;
        $tyre = $isSet ? TyreVariant::query()->with('brand')->find($tyreId) : null;
        $colourId = $this->id($line['weightColourId'] ?? null);
        $colour = $isSet && $colourId !== null ? $colours->get($colourId) : null;

        // Re-computed on every render, never trusted from the session: a document may have been
        // superseded since this line was added, and the basket is the last place that can say so
        // before money changes hands.
        $verdict = $vehicleId === null ? null : $this->resolver->resolve($vehicleId, $config->id);

        // A rim alone carries the rim's own answer where it sells while the tyres wait for the papers (D-289).
        if ($verdict !== null && ! $isSet) {
            $verdict = $verdict->forRimAlone() ?? $verdict;
        }

        // Two versions of the rim, front and rear (the client's fourth change).
        $rearConfigId = $this->id($line['rearWheelConfigId'] ?? null);

        if ($rearConfigId !== null) {
            return $this->renderWheelSet($config, $rearConfigId, $tyreId, $rearId, $tyre, $colour, $vehicleId, $colours);
        }

        // A set per axle is 2 + 2 whatever an older session holds (D-335).
        if ($rearId !== null) {
            return $this->renderMixed($config, $tyreId, $rearId, $tyre, $colour, TyreEligibility::MIXED_PER_AXLE, $verdict, $colours);
        }

        // A rim that stopped selling says why in the add's own words — the tyres open, the papers missing — never the
        // basket's „kein Gutachten“ over a wheel its Gutachten approves (R-17).
        $rimRefusal = ! $isSet && $verdict !== null ? self::verdictRefusal($verdict) : null;
        $blockReasons = $isSet ? $this->blockReasons($verdict, $tyre, $colour, $quantity) : ($rimRefusal === null ? [] : [$rimRefusal]);

        // A version only for a set never stands in the basket as four, whenever it got there. Its own answer is for one axle, so a
        // green „Freigegeben“ would contradict the refusal: the line says the refusal and the way to the set, no answer (D-425).
        if ($vehicleId !== null) {
            $offer = $this->wheelSets->of($vehicleId, [(int) $config->id => $this->resolver->resolve($vehicleId, $config->id)]);

            if ($offer->onlyInSet((int) $config->id)) {
                $blockReasons[] = self::ONLY_IN_SET;
                $held = $this->line($this->key($config->id, $tyreId), $config, $isSet, $tyre, $colour, $quantity, $quantity, null, $blockReasons, $colours);
                $set = $offer->setOf((int) $config->id);
                // A set front and rear is offered only as Kompletträder (D-529).
                $held['setHref'] = $set === null ? null : $held['productHref'].'&satz='.$set->key().'&modus=komplettrad';

                return [$held];
            }
        }

        return [$this->line($this->key($config->id, $tyreId), $config, $isSet, $tyre, $colour, $quantity, $quantity, $verdict, $blockReasons, $colours)];
    }

    /**
     * A mixed set's two lines: one reason list for both — the axles are sold together — and on each, its axle, its
     * size, the size it is paired with, the table entry and what that axle asks for. Where the Gutachten lists its
     * combinations the set is one of them (D-335): each line names it, says the set is 2 + 2, and carries the answer for
     * its own axle; its Auflagen are said under the axle's name.
     *
     * @param  Collection<array-key, BalanceWeightColour>  $colours
     * @return list<array<string, mixed>>
     */
    private function renderMixed(WheelConfig $config, int $frontId, int $rearId, ?TyreVariant $front, ?BalanceWeightColour $colour, int $quantity, ?FitmentVerdict $verdict, Collection $colours): array
    {
        // One size on both axles: one tyre may be both (D-335).
        $rear = $rearId === $frontId ? $front : TyreVariant::query()->with('brand')->find($rearId);
        $reasons = [];

        if ($front === null || $rear === null) {
            $reasons[] = self::LINE_TYRE_GONE;
        }

        if ($verdict === null) {
            $reasons[] = self::LINE_VEHICLE_MISSING;
        } elseif ($front !== null && $rear !== null) {
            if (! self::oneSeason($front, $rear)) {
                $reasons[] = self::MIXED_SEASONS;
            }

            $refusal = $this->eligibility->permitsMixed($verdict, EloquentTyreCatalogue::toRecord($front), EloquentTyreCatalogue::toRecord($rear), $quantity);

            if ($refusal !== null) {
                $reasons[] = $this->eligibility->sentenceFor($verdict, $refusal);
            }
        }

        if ($colour === null) {
            $reasons[] = self::LINE_COLOUR_GONE;
        }

        $offer = $verdict !== null && $front !== null && $rear !== null ? $this->eligibility->mixedOfferFor($verdict, false) : null;
        $pair = $offer?->pairFor(self::sizeOf($front), self::sizeOf($rear));
        $key = $this->key($config->id, $frontId, $rearId);
        $lines = [];

        foreach (['FRONT' => [$front, $rear], 'REAR' => [$rear, $front]] as $axle => [$tyre, $partner]) {
            $axleLabel = $axle === 'FRONT' ? 'Vorderachse' : 'Hinterachse';
            // The papers are the set's: the other axle's size goes with this line's (ConditionGroups::entryForSet()).
            $rendered = $this->line($key.':axle:'.$axle, $config, true, $tyre, $colour, $quantity, $quantity + $quantity, $verdict, $reasons, $colours, mixed: true, axle: $axleLabel, partner: $partner === null ? null : self::sizeOf($partner)->key());
            $minimum = $pair === null ? null : ($axle === 'FRONT' ? $pair->frontMinimum : $pair->rearMinimum);

            $rendered['setLabel'] = 'Komplettrad '.$axleLabel;
            $rendered['mixed'] = [
                'setKey' => $key,
                'axle' => $axle,
                'axleLabel' => $axleLabel,
                'size' => $tyre === null ? null : self::sizeOf($tyre)->labelDe(),
                'partnerSize' => $partner === null ? null : self::sizeOf($partner)->labelDe(),
                'pairing' => $pair?->pairing->number,
                // One of the combinations the Gutachten lists (D-256), as entered — the Komplettrad itself (D-335).
                'listed' => $offer?->listed === true,
                'combinationId' => $pair?->pairing->id,
                // 2 + 2 and nothing else: no stepper (D-335).
                'fixed' => true,
                'frontTyreId' => $frontId,
                'rearTyreId' => $rearId,
                'code' => $offer?->code,
                'sourcePage' => $offer?->sourcePage,
                'rulesDe' => $offer?->rulesDe,
                'minLoadIndex' => $minimum['loadIndex'] ?? null,
                'minSpeedSymbol' => $minimum['speedSymbol'] ?? null,
                'axleLoadKg' => $minimum['axleLoadKg'] ?? null,
                'bindingAxle' => $pair?->bindingAxle(),
                'minimumSentence' => null,
            ];
            $lines[] = $rendered;
        }

        return $lines;
    }

    /**
     * A set of two versions: one line per axle, two wheels on each, each line with its own version, its own price and its own
     * version's answer. Sold together: one reason list for both lines, and checked again on every render.
     *
     * @param  Collection<array-key, BalanceWeightColour>  $colours
     * @return list<array<string, mixed>>
     */
    private function renderWheelSet(WheelConfig $front, int $rearConfigId, ?int $frontTyreId, ?int $rearTyreId, ?TyreVariant $frontTyre, ?BalanceWeightColour $colour, ?int $vehicleId, Collection $colours): array
    {
        $rear = WheelConfig::query()->with(['wheelModel.brand', 'wheelFinish'])->find($rearConfigId);

        if ($rear === null) {
            return [];
        }

        $isKomplettrad = $frontTyreId !== null;
        $rearTyre = ! $isKomplettrad || $rearTyreId === null ? null : ($rearTyreId === $frontTyreId ? $frontTyre : TyreVariant::query()->with('brand')->find($rearTyreId));
        $set = $vehicleId === null ? null : $this->wheelSets->find($vehicleId, (int) $front->id, (int) $rear->id);
        $reasons = [];

        if ($vehicleId === null) {
            $reasons[] = $isKomplettrad ? self::LINE_VEHICLE_MISSING : self::SET_NEEDS_CAR;
        } elseif ($set === null) {
            $reasons[] = self::NOT_A_SET;
        }

        $verdicts = ['FRONT' => $set?->front, 'REAR' => $set?->rear];

        if (! $isKomplettrad) {
            foreach ($verdicts as $axle => $verdict) {
                $verdicts[$axle] = $verdict === null ? null : ($verdict->forRimAlone() ?? $verdict);
            }
        }

        foreach ($verdicts as $verdict) {
            $refusal = $verdict === null ? null : self::verdictRefusal($verdict);

            if ($refusal !== null && ! in_array($refusal, $reasons, true)) {
                $reasons[] = $refusal;
            }
        }

        $offer = null;
        $pair = null;

        if ($isKomplettrad) {
            if ($frontTyre === null || $rearTyre === null) {
                $reasons[] = self::LINE_TYRE_GONE;
            } elseif ($set !== null) {
                if (! self::oneSeason($frontTyre, $rearTyre)) {
                    $reasons[] = self::MIXED_SEASONS;
                }

                $combined = $set->combined();
                $refusal = $this->eligibility->permitsMixed($combined, EloquentTyreCatalogue::toRecord($frontTyre), EloquentTyreCatalogue::toRecord($rearTyre), TyreEligibility::MIXED_PER_AXLE);

                if ($refusal !== null) {
                    $reasons[] = $this->eligibility->sentenceFor($combined, $refusal);
                }

                $offer = $this->eligibility->mixedOfferFor($combined, false);
                $pair = $offer->pairFor(self::sizeOf($frontTyre), self::sizeOf($rearTyre));
            }

            if ($colour === null) {
                $reasons[] = self::LINE_COLOUR_GONE;
            }
        }

        $key = $this->key((int) $front->id, $frontTyreId, $rearTyreId, (int) $rear->id);
        $lines = [];

        foreach (['FRONT' => [$front, $rear, $frontTyre, $rearTyre], 'REAR' => [$rear, $front, $rearTyre, $frontTyre]] as $axle => [$config, $partner, $tyre, $partnerTyre]) {
            $axleLabel = $axle === 'FRONT' ? 'Vorderachse' : 'Hinterachse';
            // The tyres go across both wheels: a Komplettrad's line says the set's answer, or its partner size would read as unknown to it.
            // The rims alone: each line its own version's.
            $verdict = $isKomplettrad && $set !== null ? $set->combined() : $verdicts[$axle];
            $rendered = $this->line($key.':axle:'.$axle, $config, $isKomplettrad, $tyre, $colour, TyreEligibility::MIXED_PER_AXLE, TyreEligibility::MIXED_PER_AXLE + TyreEligibility::MIXED_PER_AXLE, $verdict, $reasons, $colours, mixed: $isKomplettrad, axle: $axleLabel, partner: $partnerTyre === null ? null : self::sizeOf($partnerTyre)->key());
            $minimum = $pair === null ? null : ($axle === 'FRONT' ? $pair->frontMinimum : $pair->rearMinimum);

            $rendered['setLabel'] = ($isKomplettrad ? 'Komplettrad ' : 'Felge ').$axleLabel;
            $rendered['mixed'] = [
                'setKey' => $key,
                'axle' => $axle,
                'axleLabel' => $axleLabel,
                // Two versions: the partner is the other axle's rim; on a Komplettrad its tyre too.
                'frontWheelConfigId' => (int) $front->id,
                'rearWheelConfigId' => (int) $rear->id,
                'wheelSet' => true,
                'partnerWheel' => GermanFormat::wheelSize((float) $partner->width_in, (float) $partner->diameter_in, (int) $partner->et_mm),
                'size' => $tyre === null ? null : self::sizeOf($tyre)->labelDe(),
                'partnerSize' => $partnerTyre === null ? null : self::sizeOf($partnerTyre)->labelDe(),
                'pairing' => $pair?->pairing->number,
                'listed' => $offer?->listed === true,
                'combinationId' => $pair?->pairing->id,
                'fixed' => true,
                'frontTyreId' => $frontTyreId,
                'rearTyreId' => $rearTyreId,
                'code' => $offer?->code,
                'sourcePage' => $offer?->sourcePage,
                'rulesDe' => $offer?->rulesDe,
                'minLoadIndex' => $minimum['loadIndex'] ?? null,
                'minSpeedSymbol' => $minimum['speedSymbol'] ?? null,
                'axleLoadKg' => $minimum['axleLoadKg'] ?? null,
                'bindingAxle' => $pair?->bindingAxle(),
                'minimumSentence' => null,
            ];
            $lines[] = $rendered;
        }

        return $lines;
    }

    private static function sizeOf(?TyreVariant $tyre): TyreSize
    {
        return new TyreSize((int) $tyre?->width_mm, (int) $tyre?->aspect, (float) $tyre?->diameter_in);
    }

    /**
     * @param  list<string>  $blockReasons
     * @param  Collection<array-key, BalanceWeightColour>  $colours
     * @return array<string, mixed>
     */
    private function line(string $key, WheelConfig $config, bool $isSet, ?TyreVariant $tyre, ?BalanceWeightColour $colour, int $quantity, int $wheels, ?FitmentVerdict $verdict, array $blockReasons, Collection $colours, bool $mixed = false, ?string $axle = null, ?string $partner = null): array
    {
        $model = $config->wheelModel;

        // Re-priced from the catalogue and the configuration by the one pricer the order writer
        // uses (§4.6). The unit price is the KNOWN components per wheel; an unpriced one is left
        // out and `priceOpen` says so — never a guessed figure, never a silent 0,00 €.
        $price = $this->pricer->perWheel($config, $tyre, $colour);
        $unit = Money::fromMinor($price->knownPerWheelCents(), $price->currency);
        $lineTotal = LinePrice::total($unit, $quantity);

        return [
            'key' => $key,
            'kind' => 'WHEEL',
            'wheelConfigId' => $config->id,
            'slug' => $model->slug,
            // The version in this line, never whatever the product page opens on (the Gutachten rework §8).
            'productHref' => '/felgen/'.$model->slug.'?ausfuehrung='.$config->wheel_finish_id.'&groesse='.$config->id,
            'brandName' => $model->brand->name,
            // What follows the brand: model and Radtypenbezeichnung, or the title typed (D-298).
            'title' => WheelTitle::name($model),
            'subtitle' => $config->wheelFinish->name_de,
            // The version's whole spec (the Gutachten rework §8): from here it reaches the checkout, the order's frozen label,
            // the confirmation page, the mails and the admin's order.
            'sizeLabel' => GermanFormat::wheelLabel(
                (float) $config->width_in,
                (float) $config->diameter_in,
                (int) $config->et_mm,
                (int) $config->bolt_holes,
                (float) $config->bolt_circle_mm,
                (float) $config->centre_bore_mm,
            ),
            'art' => [
                'kind' => 'wheel',
                'finish' => $config->wheelFinish->art_finish,
                'spokes' => $model->spoke_count,
            ],
            'quantity' => $quantity,
            'unitPriceCents' => $unit->toMinor(),
            'unitPrice' => $unit->format(),
            'lineTotalCents' => $lineTotal->toMinor(),
            'lineTotal' => $lineTotal->format(),
            // Available or not, never a count: the rim (D-299), and the tyre — which the shop offers only with its EU
            // label on record (D-301, D-303).
            'inStock' => $config->available && ($tyre === null || $tyre->offered()),
            // A seeded demonstration row — the model or, on a Komplettrad, the tyre: it may sit in
            // the basket, it can never be ordered (ACCURACY.md D4) — unless it is the acceptance set's, off production.
            'demo' => $model->refusedAsDemo() || ($tyre !== null && $tyre->refusedAsDemo()),
            // The verdict rests on an example document (decision 6, D-239): refused on production, a born-demo order elsewhere.
            'demoDocument' => $verdict?->document?->isDemo === true,
            // A Komplettrad's tyre is chosen: its line says that size's Auflagen and no other's — on a set per axle, under
            // that axle's name, and the papers the set's (D-335).
            'verdict' => $verdict === null ? null : $this->verdictArray($verdict, $tyre === null ? null : TyreSize::keyOf((int) $tyre->width_mm, (int) $tyre->aspect, (float) $tyre->diameter_in), $mixed, $axle, $partner),
            // Mischbereifung (#20): the axle, the pair and what the axle asks for — set by renderMixed().
            'mixed' => null,
            // The Komplettrad half of the line (§4.7).
            'isSet' => $isSet,
            'setLabel' => $isSet ? 'Komplettrad' : 'Felge',
            'tyre' => $tyre === null ? null : $this->tyrePayload($tyre, $price->currency),
            'weights' => $price->isSet && $colour !== null ? $this->weightsPayload($colour, $price->currency) : null,
            'weightOptions' => $isSet ? $this->weightOptions($colours) : [],
            'mounting' => $price->isSet ? [
                'configured' => $price->mountingCents !== null,
                'unitPriceCents' => $price->mountingCents,
                'unitPrice' => $price->mountingCents === null
                    ? self::OPEN_PRICE
                    : GermanFormat::money($price->mountingCents, $price->currency),
            ] : null,
            'components' => $this->components($price, $colour, $quantity),
            'priceOpen' => ! $price->complete(),
            'blockReasons' => $blockReasons,
            'setHref' => null,
        ];
    }

    /**
     * Why a Komplettrad line cannot be ordered as it stands — full German sentences, in the order
     * of §4.5, empty when nothing is wrong.
     *
     * @return list<string>
     */
    private function blockReasons(?FitmentVerdict $verdict, ?TyreVariant $tyre, ?BalanceWeightColour $colour, int $quantity): array
    {
        $reasons = [];

        if ($tyre === null) {
            $reasons[] = self::LINE_TYRE_GONE;
        }

        if ($verdict === null) {
            $reasons[] = self::LINE_VEHICLE_MISSING;
        } elseif ($tyre !== null) {
            $refusal = $this->eligibility->permits($verdict, EloquentTyreCatalogue::toRecord($tyre), $quantity);

            if ($refusal !== null) {
                $reasons[] = $refusal->sentenceDe();
            }
        }

        if ($colour === null) {
            $reasons[] = self::LINE_COLOUR_GONE;
        }

        return $reasons;
    }

    /**
     * The valves (the client's round of 08.11.2026, §1, D-443): „Is included for free for normal. If RDKS is selected, then there is no
     * 'normal' valve. If no tire is selected when customer only orders rims then we dont send valves.“ A Komplettrad without RDKS gets
     * the row „Ventile (inklusive)“ at 0,00 €, so the warehouse knows what to fit; with RDKS none — the sensor carries the valve; a rim
     * alone none. Unanswered, none yet: the order waits for the answer (TPMS_UNANSWERED_REFUSAL). The order freezes the rows as they
     * stand here (OrderWriter::components).
     *
     * @param  list<array<string, mixed>>  $lines
     * @return list<array<string, mixed>>
     */
    private static function withValves(array $lines, mixed $choice): array
    {
        if ($choice !== 'nein') {
            return $lines;
        }

        foreach ($lines as $i => $line) {
            if (($line['isSet'] ?? false) !== true || ! is_array($line['components'] ?? null)) {
                continue;
            }

            $line['components'][] = [
                'key' => 'valves',
                'label' => self::VALVES_INCLUDED,
                'quantity' => (int) $line['quantity'],
                'unitPrice' => GermanFormat::money(0),
                'lineTotal' => GermanFormat::money(0),
                'unitPriceCents' => 0,
                'lineTotalCents' => 0,
                'open' => false,
            ];
            $lines[$i] = $line;
        }

        return $lines;
    }

    /**
     * The component rows a Komplettrad prints (§4.11): `Felge`, `Reifen`, `Montage und
     * Auswuchten`, `Wuchtgewichte (Silber)`. An unpriced component reads `wird noch festgelegt`,
     * carries no line total and is `open`. A Felgen-only line is the rim alone.
     *
     * The cents travel too: the order freezes each row as its own line (his #15, D-355).
     *
     * @return list<array{key: string, label: string, quantity: int, unitPrice: string, lineTotal: string|null, unitPriceCents: int|null, lineTotalCents: int|null, open: bool}>
     */
    private function components(KomplettradPrice $price, ?BalanceWeightColour $colour, int $quantity): array
    {
        $row = static fn (string $key, string $label, ?int $cents): array => [
            'key' => $key,
            'label' => $label,
            'quantity' => $quantity,
            'unitPrice' => $cents === null ? self::OPEN_PRICE : Money::fromMinor($cents, $price->currency)->format(),
            'lineTotal' => $cents === null ? null : LinePrice::total(Money::fromMinor($cents, $price->currency), $quantity)->format(),
            'unitPriceCents' => $cents,
            'lineTotalCents' => $cents === null ? null : LinePrice::total(Money::fromMinor($cents, $price->currency), $quantity)->toMinor(),
            'open' => $cents === null,
        ];

        $components = [$row('wheel', 'Felge', $price->wheelCents)];

        if (! $price->isSet) {
            return $components;
        }

        $components[] = $row('tyre', 'Reifen', $price->tyreCents);
        $components[] = $row('mounting', 'Montage und Auswuchten', $price->mountingCents);
        $components[] = $row(
            'weights',
            $colour === null ? 'Wuchtgewichte' : sprintf('Wuchtgewichte (%s)', $colour->name_de),
            $price->weightsPriced ? $price->weightsCents : null,
        );

        return $components;
    }

    /** @return array<string, mixed> */
    private function tyrePayload(TyreVariant $tyre, string $currency): array
    {
        return [
            'id' => (int) $tyre->id,
            'brandName' => (string) $tyre->brand?->name,
            'name' => (string) $tyre->name,
            'season' => (string) $tyre->season,
            'seasonLabel' => TyreSeason::from((string) $tyre->season)->longLabelDe(),
            'sizeLabel' => $tyre->label(),
            'unitPriceCents' => (int) $tyre->price_cents,
            'unitPrice' => GermanFormat::money((int) $tyre->price_cents, $currency),
            'inStock' => $tyre->offered(),
            'label' => self::euLabel($tyre),
        ];
    }

    /** @return array<string, mixed> */
    private function weightsPayload(BalanceWeightColour $colour, string $currency): array
    {
        return [
            'colourId' => (int) $colour->id,
            'name' => $colour->name_de,
            'swatchHex' => $colour->swatch_hex,
            'surchargeCents' => $colour->surcharge_cents,
            'surcharge' => GermanFormat::money($colour->surcharge_cents, $currency),
        ];
    }

    /**
     * @param  Collection<array-key, BalanceWeightColour>  $colours
     * @return list<array<string, mixed>>
     */
    private function weightOptions(Collection $colours): array
    {
        return $colours
            ->map(static fn (BalanceWeightColour $colour): array => [
                'id' => (int) $colour->id,
                'name' => $colour->name_de,
                'swatchHex' => $colour->swatch_hex,
                'surchargeCents' => $colour->surcharge_cents,
                'surcharge' => GermanFormat::money($colour->surcharge_cents, $colour->currency),
                'isDefault' => $colour->is_default,
            ])
            ->values()
            ->all();
    }

    /**
     * Why an answer does not sell, in one sentence — selected on the status, never through one "not sellable" branch
     * (R-07): only NOT_PERMITTED means "we checked and your car may not have this". The add's refusal and a rim line's
     * reason in the basket are this one sentence, so a line never reads „kein Gutachten“ over a wheel its Gutachten
     * approves (R-17, the interaction review of D-289). Null where it sells.
     */
    private static function verdictRefusal(FitmentVerdict $verdict): ?string
    {
        if ($verdict->isSellable()) {
            return null;
        }

        // The wheel approved and the tyres not (R-03 split): said as it is, never „kein Gutachten“.
        if (in_array($verdict->wheelStatus, [VerdictStatus::Permitted, VerdictStatus::Conditional], true)) {
            return match (true) {
                $verdict->status === VerdictStatus::NotPermitted => self::TYRES_NOT_PERMITTED,
                $verdict->tyre?->awaitsPapers() === true => self::TYRES_AWAIT_PAPERS,
                default => self::TYRES_UNKNOWN,
            };
        }

        return match (true) {
            $verdict->status === VerdictStatus::NotPermitted => self::WHEEL_NOT_PERMITTED,
            $verdict->stillOpen() => self::WHEEL_OPEN,
            default => self::WHEEL_UNKNOWN,
        };
    }

    /**
     * @return array<string, mixed>
     */
    private function verdictArray(FitmentVerdict $verdict, ?string $chosenSize = null, bool $mixed = false, ?string $axle = null, ?string $partner = null): array
    {
        // A Komplettrad's answer for the set chosen: its own Auflagen and the car's, never another combination's (D-523).
        $verdict = ScopedAnswer::of($verdict, $chosenSize, $partner);
        $documents = $verdict->documents !== [] ? $verdict->documents : array_filter([$verdict->document]);
        $groups = $verdict->conditionGroups();
        // A Komplettrad's set says what applies to it, as the order freezes it (D-523).
        $set = $chosenSize === null ? $verdict->conditions : $groups->forSet($chosenSize, $partner);
        // Mischbereifung is never „nur Hinweise“: the pairing table asks for one maker and a confirmation in the car (D-105).
        $notesOnly = $verdict->notesOnly() && ! $mixed;

        return [
            'status' => $verdict->status->value,
            'label' => $notesOnly || ! $mixed ? $verdict->displayLabelDe() : $verdict->status->labelDe(),
            // Every Auflage a Hinweis (#23, D-104): „Freigegeben“, quietly „mit Hinweisen“.
            'notesOnly' => $notesOnly,
            'sellable' => $verdict->isSellable(),
            // Why not, in the verdict's own words: a line whose paper leaves something open never reads „kein Gutachten“ (D-405, R-17).
            'reason' => $verdict->reason?->textDe,
            'requiresEntry' => $verdict->requiresEntry,
            'papersExempt' => $verdict->papersExempt(),
            // The one short sentence the checkout repeats up to the order button (Block G); the Auflagen stay
            // behind a link, in full, below.
            'sentence' => self::verdictSentence($verdict, $groups, $chosenSize, $mixed, $partner),
            // A rim sold alone (D-289): our own sentence — the sizes it may only be fitted with —, said in the open beside
            // the line, never among the Auflagen from the document (R-17).
            'rimAloneNote' => $verdict->rimAloneNoteDe,
            // The Gutachten and revisions the answer rests on: the checkout's record of what the customer was
            // shown (CheckoutShown), so a document changed since is noticed before money is taken.
            'basis' => array_map(static fn ($d): string => $d->id.'@'.$d->revision, $documents),
            // Full German sentences, never codes: a customer shown `A02` and left to work out
            // what it means has been told nothing (R-15). Flat, for the checkout's record of what was shown
            // (CheckoutShown) — what the customer reads is `conditionGroups`.
            'conditions' => array_map(
                static fn (Condition $condition): string => $condition->sentenceDe(),
                $set,
            ),
            // The Auflagen as the document hangs them: the combination's once, each tyre size's with that size — or,
            // for a Komplettrad, what applies to its tyre, on a set per axle under that axle's name (ConditionGroups).
            'conditionGroups' => $groups->toArray($chosenSize, $axle, $partner),
        ];
    }

    /**
     * The verdict in one sentence, as the checkout repeats it on every line: the label's own words, the number of
     * Auflagen (their text is one link away) and the Eintragung where the document asks for it. Where the Auflagen
     * differ by tyre size and none is chosen, it says so rather than counting sizes that will never be fitted together.
     */
    private static function verdictSentence(FitmentVerdict $verdict, ?ConditionGroups $groups = null, ?string $chosenSize = null, bool $mixed = false, ?string $partner = null): string
    {
        $groups ??= $verdict->conditionGroups();
        $bySize = $chosenSize === null && ($groups->differBySize() || $groups->entryDiffers());
        // Counted as the line shows them: a Komplettrad's set with its own Auflagen and the car's (D-523).
        $count = count($chosenSize === null ? $groups->all() : $groups->forSet($chosenSize, $partner));
        $sentence = match ($verdict->status) {
            VerdictStatus::Permitted => 'Für dein Fahrzeug freigegeben.',
            // The rim sold alone (D-289): what makes it conditional is the tyre sizes — said first —, then the document's.
            VerdictStatus::Conditional => $verdict->rimAlone ? match (true) {
                $bySize => 'Für dein Fahrzeug freigegeben, nur mit einer der zulässigen Reifengrößen und mit Auflagen je nach Reifengröße.',
                $count === 0 => 'Für dein Fahrzeug freigegeben, nur mit einer der zulässigen Reifengrößen.',
                default => sprintf('Für dein Fahrzeug freigegeben, nur mit einer der zulässigen Reifengrößen und mit %d %s.', $count, $count === 1 ? 'Auflage' : 'Auflagen'),
            } : match (true) {
                // Every Auflage a Hinweis (D-104): nothing to do, so not „mit Auflagen“ — never for Mischbereifung (D-105).
                $verdict->notesOnly() && ! $mixed => 'Für dein Fahrzeug freigegeben, mit Hinweisen aus dem Gutachten.',
                $bySize => 'Für dein Fahrzeug freigegeben, mit Auflagen je nach Reifengröße.',
                $count === 0 => 'Für dein Fahrzeug freigegeben, mit Auflagen.',
                default => sprintf('Für dein Fahrzeug freigegeben, mit %d %s.', $count, $count === 1 ? 'Auflage' : 'Auflagen'),
            },
            default => $verdict->status->labelDe().'.',
        };

        // Where the sizes differ in the Abnahme, one line names them — never one answer for all sizes.
        if ($bySize && $groups->entryDiffers()) {
            $line = PapersWording::entryBySize(array_map(static fn (array $s): array => ['size' => $s['size']->labelDe(), 'entry' => $s['entry']], $groups->sizes), $verdict->papersExempt());

            return $verdict->isSellable() ? trim($sentence.' '.$line.' '.PapersWording::papersLine($verdict->papersExempt())) : $sentence;
        }

        if (! $verdict->isSellable()) {
            return $sentence;
        }

        // The papers, as the product page says them (PapersWording): the Auflagen's line, then the document's — for a
        // chosen tyre, that size's; on a set per axle, the set's (D-335).
        $papers = array_filter([
            PapersWording::entryLine($chosenSize !== null && $partner !== null ? $groups->entryForSet($chosenSize, $partner) : $groups->entryFor($chosenSize, $verdict->requiresEntry), $verdict->papersExempt()),
            PapersWording::papersLine($verdict->papersExempt()),
        ]);

        return $papers === [] ? $sentence : $sentence.' '.implode(' ', $papers);
    }

    /**
     * The RDKS block of the totals (§4.8): whether the question applies, what one sensor costs for
     * the CURRENT vehicle's make — re-read from `tpms_sensor_prices` on every render, never from
     * the session — and the answer, read from the session only when it was given for that same
     * make (§4.2). The `line` string is formatted here, once, so the page prints it and never
     * multiplies cents (§5.4).
     *
     * @param  list<array<string, mixed>>  $lines
     * @return array<string, mixed>
     */
    private function tpms(Request $request, array $lines): array
    {
        $quantity = 0;

        foreach ($lines as $line) {
            if (($line['isSet'] ?? false) === true) {
                $quantity += (int) $line['quantity'];
            }
        }

        return $this->tpmsQuote($request, $quantity);
    }

    /**
     * The RDKS question as the product page asks it beside a Komplettrad (the client's #15): the same block the basket
     * renders, for the set the page would add — the sensor price for the current vehicle's make, re-read from
     * `tpms_sensor_prices`, and the answer already given for that make, if any.
     *
     * @return array<string, mixed>
     */
    public function tpmsOffer(Request $request, int $quantity): array
    {
        return $this->tpmsQuote($request, $quantity);
    }

    /** @return array<string, mixed> */
    private function tpmsQuote(Request $request, int $quantity): array
    {
        $applicable = $quantity > 0;
        $make = $applicable ? $this->vehicleMake($request) : null;
        $makeKey = $make === null ? '' : MakeName::key($make);
        $price = $makeKey === '' ? null : $this->pricer->sensorFor($make);
        $choice = $applicable ? $this->boundChoice($this->storedTpms($request), $makeKey) : null;

        $unit = $price?->priceCents;
        $currency = $price === null ? 'EUR' : $price->currency;
        $total = $choice === 'ja' && $unit !== null ? LinePrice::total(Money::fromMinor($unit, $currency), $quantity)->toMinor() : 0;
        // The quote's spelling where there is one (it is what the order line will say), else the vehicle's.
        $makeLabel = $price !== null ? $price->makeLabelDe : ($make === null ? null : MakeName::normalise($make));

        $notice = null;

        if ($applicable && $price === null) {
            $notice = $makeLabel === null ? self::TPMS_NO_VEHICLE_NOTICE : sprintf(self::TPMS_NO_PRICE_NOTICE, $makeLabel);
        }

        return [
            'applicable' => $applicable,
            'quantity' => $quantity,
            'available' => $price !== null,
            'makeLabel' => $makeLabel,
            'unitPriceCents' => $unit,
            'unitPrice' => $unit === null ? null : GermanFormat::money($unit, $currency),
            'line' => $unit === null ? null : sprintf('%d × %s', $quantity, GermanFormat::money($unit, $currency)),
            'choice' => $choice,
            'totalCents' => $total,
            'total' => GermanFormat::money($total, $currency),
            // What „Ja“ would add, whatever has been answered: the product page shows it on the tile before anyone answers.
            'yesTotal' => $unit === null ? null : LinePrice::total(Money::fromMinor($unit, $currency), $quantity)->format(),
            'yesTotalCents' => $unit === null ? null : LinePrice::total(Money::fromMinor($unit, $currency), $quantity)->toMinor(),
            'notice' => $notice,
        ];
    }

    /**
     * What the session holds for the RDKS answer (§4.2), every field checked: a session is
     * client-adjacent state and nothing in it is assumed well-formed.
     *
     * @return array{choice: string|null, makeKey: string, unitPriceCents: int|null, priceId: int|null}
     */
    private function storedTpms(Request $request): array
    {
        $raw = $request->session()->get(self::SESSION_TPMS);
        $raw = is_array($raw) ? $raw : [];
        $choice = $raw['choice'] ?? null;
        $makeKey = $raw['makeKey'] ?? null;

        return [
            'choice' => $choice === 'ja' || $choice === 'nein' ? $choice : null,
            'makeKey' => is_string($makeKey) ? $makeKey : '',
            'unitPriceCents' => $this->id($raw['unitPriceCents'] ?? null),
            'priceId' => $this->id($raw['priceId'] ?? null),
        ];
    }

    /**
     * The stored answer, or null unless it was given for this very make: a stale answer never
     * survives a vehicle change, in either direction, and no make at all binds nothing (§4.2).
     *
     * @param  array{choice: string|null, makeKey: string, unitPriceCents: int|null, priceId: int|null}  $stored
     */
    private function boundChoice(array $stored, string $makeKey): ?string
    {
        return $makeKey !== '' && $stored['makeKey'] === $makeKey ? $stored['choice'] : null;
    }

    /** The current vehicle's make as the catalogue spells it, or null without a vehicle or without a usable make. */
    private function vehicleMake(Request $request): ?string
    {
        $vehicleId = $this->vehicleId($request);

        if ($vehicleId === null) {
            return null;
        }

        $make = Vehicle::query()->whereKey($vehicleId)->value('make');

        return is_string($make) && trim($make) !== '' ? $make : null;
    }

    /** The car this request answers for: the chosen one, as the cookie holds it. */
    public function vehicleId(Request $request): ?int
    {
        $raw = $request->cookie(VehicleContext::COOKIE);

        return VehicleContext::decode(is_string($raw) ? $raw : null)?->vehicleId;
    }
}
