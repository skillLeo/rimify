<?php

declare(strict_types=1);

use App\Domain\Fitment\Data\TyreSize;
use App\Domain\Fitment\Resolver\FitmentResolver;
use App\Domain\Fitment\Tyres\KomplettradRefusal;
use App\Domain\Fitment\Verdict\ConditionKind;
use App\Models\BalanceWeightColour;
use App\Models\DocumentCondition;
use App\Models\Fitment;
use App\Models\FitmentTyreSize;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\OrderLineFitment;
use App\Models\TyreVariant;
use App\Models\WheelModel;
use App\Services\Commerce\KomplettradSettings;
use App\Services\Storefront\Basket;
use App\Support\CatalogueVersion;
use App\Support\Money;
use Database\Seeders\CommerceSeeder;
use Database\Seeders\KomplettradOptionsSeeder;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Tests\Support\Storefront\KomplettradFixture;

/*
 * #20 Mischbereifung, end to end (D-105): the product page offers only the pairs the released Gutachten's table lists
 * for the car, the basket re-asks the engine on every add (R-11) and holds the set as two axle lines, and the order
 * freezes each axle on its own line — its size, the size it was paired with, the table entry and what the axle asked.
 */

beforeEach(function (): void {
    $this->seed([CommerceSeeder::class, KomplettradOptionsSeeder::class]);
    config(['rimify.shipping.cost_cents' => 0, 'rimify.shipping.free_from_cents' => null, 'rimify.payments.driver' => 'sandbox', 'rimify.review.enabled' => true]);
    app(KomplettradSettings::class)->setMountingPerWheelCents(2_500);
});

/**
 * The fixture's permitted car and rim, its row given a second size and the document a pairing table in V19's words:
 * the fixture's size at the front with the wider one at the rear — and a third size the row lists that the table does
 * not pair, the plausible pair no one may buy.
 *
 * @return array{0: KomplettradFixture, 1: TyreSize, 2: TyreSize, 3: TyreSize}
 */
function mixedSetup(): array
{
    $fx = KomplettradFixture::permitted();
    WheelModel::query()->whereKey($fx->config->wheel_model_id)->update(['is_demo' => false]);
    $fx->config->forceFill(['stock_qty' => 40])->save();

    $front = $fx->size;
    $rear = new TyreSize($front->widthMm + 30, $front->aspect - 5, $front->diameterIn);
    $unlisted = new TyreSize($front->widthMm + 10, $front->aspect - 5, $front->diameterIn);
    $r = static fn (TyreSize $s): string => $s->widthMm.'/'.$s->aspect.'R'.(int) $s->diameterIn;

    DocumentCondition::query()->create([
        'approval_document_id' => $fx->document->id,
        'code' => 'V19',
        'kind' => ConditionKind::ReifenKombination,
        'text_de' => 'Bei Verwendung verschiedener Reifengrößen an Vorder- und Hinterachse sind folgende Reifenkombinationen, sofern die Reifengrößen in der Spalte "Reifen" aufgeführt sind, möglich: (Vorderachse – Hinterachse) '
            ."Nr. 1: {$r($front)} – {$r($rear)}; Nr. 2: 315/25R23 – 335/25R23. "
            .'Es sind nur Reifen eines Herstellers und achsweise eines Profiltyps zulässig, für die der Reifen- oder Fahrzeughersteller die Eignung für das jeweilige Fahrzeug bestätigt. Diese Bestätigung ist vom Führer des Fahrzeugs mitzuführen.',
        'source_page' => 12,
    ]);

    $rows = Fitment::query()->where('vehicle_id', $fx->vehicle->id)->where('wheel_config_id', $fx->config->id)->get();

    foreach ($rows as $row) {
        DB::table('fitment_conditions')->insert(['fitment_id' => $row->id, 'code' => 'V19', 'note_de' => null]);

        foreach ([$rear, $unlisted] as $size) {
            FitmentTyreSize::query()->create(['fitment_id' => $row->id, 'width_mm' => $size->widthMm, 'aspect' => $size->aspect, 'diameter_in' => $size->diameterIn, 'axle' => 'ALL']);
        }
    }

    return [$fx, $front, $rear, $unlisted];
}

/**
 * The Komplettrad's tyre step at this address, a row per axle (the client's lists: Storefront 2.1 item 4, D-532): what the page
 * holds for the combination named, the tyres given in the address chosen — or not, where the rules refuse them.
 *
 * @return array<string, mixed>
 */
function mixedStep(mixed $test, KomplettradFixture $fx, string $query): array
{
    return $test->withCookies($fx->cookies())->get('/komplettraeder?groesse='.$fx->config->id.'&bereifung=verschieden'.$query)->assertOk()->viewData('page')['props']['achsen'];
}

/** @param  array<string, mixed>  $attributes */
function mixedTyreOf(TyreSize $size, array $attributes = []): TyreVariant
{
    return TyreVariant::factory()->size($size->widthMm, $size->aspect, $size->diameterIn)->withSpeedSymbol('(Y)')->create([
        'name' => 'Sport Contact', 'season' => 'sommer', 'load_index' => 120, 'stock_qty' => 8,
        'price_cents' => 15_000, 'currency' => 'EUR', 'is_demo' => false, ...$attributes,
    ]);
}

it('offers the listed pair on the product page, sells it as two axle lines and freezes each axle on its own order line @kunde-20', function (): void {
    [$fx, $front, $rear, $unlisted] = mixedSetup();
    $frontTyre = mixedTyreOf($front);
    $rearTyre = mixedTyreOf($rear, ['brand_id' => $frontTyre->brand_id, 'price_cents' => 18_000]);
    $colour = BalanceWeightColour::default();
    $verdict = app(FitmentResolver::class)->resolve((int) $fx->vehicle->id, (int) $fx->config->id);

    expect($verdict->tyre?->figuresPermitted)->toBeTrue();

    // The product page: one pair — the table's, front first — with the set that is one maker's one line.
    $page = $this->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->assertOk()->viewData('page');
    $ours = collect($page['props']['configs'])->firstWhere('id', $fx->config->id);
    $mixed = $ours['mischbereifung'];

    expect($mixed['refusal'])->toBeNull()
        ->and($mixed['sourcePage'])->toBe(12)
        ->and($mixed['rules'])->toStartWith('Es sind nur Reifen eines Herstellers')
        ->and($mixed['pairs'])->toHaveCount(1)
        ->and($mixed['pairs'][0]['front'])->toBe($front->labelDe())
        ->and($mixed['pairs'][0]['rear'])->toBe($rear->labelDe())
        ->and($mixed['pairs'][0]['minSentence'])->toBeNull()
        ->and($mixed['pairs'][0]['tyres'])->toBe(['front' => 1, 'rear' => 1])
        ->and($mixed['pairs'][0]['from'])->not->toBeNull();

    // The tyre step: a row per axle, never every front with every rear (D-532) — the front tyre in front, the rear behind,
    // both chosen from the address.
    $step = mixedStep($this, $fx, '&kombination='.$mixed['pairs'][0]['slug'].'&reifen_vorne='.$frontTyre->id.'&reifen_hinten='.$rearTyre->id);
    $rows = collect($step['rows'])->keyBy('axle');

    expect($step['mode'])->toBe('mixed')
        ->and($step['pair'])->toBe($mixed['pairs'][0]['slug'])
        ->and($step['gone'])->toBeFalse()
        ->and($rows->keys()->all())->toBe(['vorne', 'hinten'])
        ->and(collect($rows['vorne']['tyres'])->pluck('id')->all())->toBe([$frontTyre->id])
        ->and(collect($rows['hinten']['tyres'])->pluck('id')->all())->toBe([$rearTyre->id])
        ->and($rows['vorne']['chosen']['id'])->toBe($frontTyre->id)
        ->and($rows['hinten']['chosen']['id'])->toBe($rearTyre->id)
        ->and($rows['vorne']['chosen']['match'])->toBe($rows['hinten']['chosen']['match']);

    // Priced in every active Wuchtgewichte colour, so the card shows what the basket charges for the colour picked (PDP-07).
    $prices = collect($rows['vorne']['chosen']['prices']);

    expect($prices->pluck('colourId')->sort()->values()->all())->toBe(BalanceWeightColour::query()->active()->orderBy('id')->pluck('id')->all())
        ->and($prices->firstWhere('colourId', $colour?->id)['wheels'])->toBe($rows['vorne']['chosen']['wheels']);

    // Each axle's two tyres on their own (the client's lists: Storefront 2.1 item 6, D-527) — to the cent, and the two together
    // what the set's cheapest offer starts from on the product page.
    $euro = static fn (int $cents): string => Money::fromMinor($cents, 'EUR')->format();

    expect($rows['vorne']['chosen']['tyres'])->toBe($euro(2 * (int) $frontTyre->price_cents))
        ->and($rows['hinten']['chosen']['tyres'])->toBe($euro(36_000))
        ->and($rows['vorne']['chosen']['tyresCents'] + $rows['hinten']['chosen']['tyresCents'])->toBe(2 * (int) $frontTyre->price_cents + 36_000)
        ->and($rows['vorne']['chosen']['wheelsCents'] + $rows['hinten']['chosen']['wheelsCents'])->toBe($mixed['pairs'][0]['from']['forFourCents']);

    // The basket: two of each, as one entry rendered as the front axle's line and the rear's.
    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontTyre->id,
        'rearTyreVariantId' => $rearTyre->id, 'quantity' => 2,
    ])->assertSessionHasNoErrors()->assertSessionHas('toast', 'Mischbereifung zum Warenkorb hinzugefügt.');

    $this->withCookies($fx->cookies())->get('/warenkorb')->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->has('lines', 2)
            ->where('lines.0.mixed.axle', 'FRONT')
            ->where('lines.0.quantity', 2)
            ->where('lines.0.tyre.id', $frontTyre->id)
            ->where('lines.0.mixed.partnerSize', $rear->labelDe())
            ->where('lines.0.mixed.pairing', 1)
            ->where('lines.0.verdict.notesOnly', false)
            ->where('lines.1.mixed.axle', 'REAR')
            ->where('lines.1.tyre.id', $rearTyre->id)
            ->where('lines.1.blockReasons', [])
            ->where('totals.count', 4)
            ->where('totals.tpms.quantity', 4));

    // The order: two lines in one package group, each axle frozen on its own.
    $this->withCookies($fx->cookies())->from('/kasse')->post('/kasse', [
        'email' => 'misch@beispiel.de', 'phone' => '', 'name' => 'Erika Mustermann', 'street' => 'Hauptstraße',
        'houseNumber' => '12', 'zip' => '50667', 'city' => 'Köln', 'billingSame' => true, 'shipping' => 'standard', 'rdks' => 'nein',
    ])->assertSessionHasNoErrors();

    $order = Order::query()->latest('id')->firstOrFail();
    $lines = OrderLine::query()->where('order_id', $order->id)->orderBy('id')->get();

    expect($lines)->toHaveCount(2)
        ->and($lines->pluck('axle')->all())->toBe(['FRONT', 'REAR'])
        ->and($lines->pluck('quantity')->all())->toBe([2, 2])
        ->and($lines[0]->package_group)->toBe($lines[1]->package_group)
        ->and($lines[0]->label)->toStartWith('Komplettrad Vorderachse: ')
        ->and($lines[1]->label)->toStartWith('Komplettrad Hinterachse: ')
        // Each tyre in the frozen words as the workshop fits it — brand, profile, size — whatever its EU label (D-303).
        ->and($lines[0]->label)->toEndWith(' mit '.$frontTyre->brand->name.' Sport Contact '.$frontTyre->label())
        ->and($lines[1]->label)->toEndWith(' mit '.$rearTyre->brand->name.' Sport Contact '.$rearTyre->label());

    // Each axle's price on its own line, to the cent (D-527): its two tyres at its tyre's price, and every line adds up.
    $tyreRow = static fn (OrderLine $line): array => collect($line->components)->firstWhere('key', 'tyre');

    expect($tyreRow($lines[0]))->toMatchArray(['quantity' => 2, 'unitPriceCents' => (int) $frontTyre->price_cents, 'lineTotalCents' => 2 * (int) $frontTyre->price_cents])
        ->and($tyreRow($lines[1]))->toMatchArray(['quantity' => 2, 'unitPriceCents' => 18_000, 'lineTotalCents' => 36_000]);

    foreach ($lines as $line) {
        expect($line->line_total_cents)->toBe($line->quantity * $line->unit_price_cents);
    }

    $frozen = OrderLineFitment::query()->whereIn('order_line_id', $lines->pluck('id'))->orderBy('order_line_id')->get()
        ->map(static fn (OrderLineFitment $f): array => $f->verdict['mixedTyres'] ?? []);

    expect($frozen[0])->toMatchArray(['axle' => 'FRONT', 'size' => $front->labelDe(), 'partnerSize' => $rear->labelDe(), 'pairing' => 1, 'sourcePage' => 12])
        ->and($frozen[1])->toMatchArray(['axle' => 'REAR', 'size' => $rear->labelDe(), 'partnerSize' => $front->labelDe(), 'pairing' => 1])
        // D-481: nothing derived from the car — the paper prints no index beside these sizes, so none is frozen.
        ->and($frozen[0]['minLoadIndex'])->toBeNull()
        ->and($frozen[1]['axleLoadKg'])->toBe($fx->vehicle->axle_load_rear_kg);
});

// D-336: V19 asks one maker on every tyre and one profile type on each axle — nothing more. The engine asked one tyre
// line front and rear of every document, and refused what V19 allows.
it('offers and sells two profile types of one maker under V19, and refuses two makers quoting the recorded clause @d-336', function (): void {
    [$fx, $front, $rear] = mixedSetup();
    $frontTyre = mixedTyreOf($front);
    $touring = mixedTyreOf($rear, ['brand_id' => $frontTyre->brand_id, 'name' => 'Touring Contact']);
    $otherMaker = mixedTyreOf($rear, ['name' => 'Grip']);

    expect($otherMaker->brand_id)->not->toBe($frontTyre->brand_id);

    $page = $this->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->assertOk()->viewData('page');
    $pair = collect($page['props']['configs'])->firstWhere('id', $fx->config->id)['mischbereifung']['pairs'][0];

    // The rear row holds both rear tyres; the key says which goes with the front one (D-532): the maker's other line does,
    // the other maker's tyre does not — the page greys it out, and an address that names it loses it.
    $rows = collect(mixedStep($this, $fx, '&kombination='.$pair['slug'].'&reifen_vorne='.$frontTyre->id)['rows'])->keyBy('axle');
    $rear = collect($rows['hinten']['tyres'])->keyBy('id');
    $key = $rows['vorne']['chosen']['match'];

    expect($pair['tyres'])->toBe(['front' => 1, 'rear' => 2])
        ->and($rear->keys()->sort()->values()->all())->toBe(collect([$touring->id, $otherMaker->id])->sort()->values()->all())
        ->and($key)->not->toBeNull()
        ->and($rear[$touring->id]['match'])->toBe($key)
        ->and($rear[$otherMaker->id]['match'])->not->toBe($key);

    $named = mixedStep($this, $fx, '&kombination='.$pair['slug'].'&reifen_vorne='.$frontTyre->id.'&reifen_hinten='.$otherMaker->id);

    expect(collect($named['rows'])->firstWhere('axle', 'hinten')['chosen'])->toBeNull()
        ->and($named['gone'])->toBeTrue()
        ->and(collect(mixedStep($this, $fx, '&kombination='.$pair['slug'].'&reifen_vorne='.$frontTyre->id.'&reifen_hinten='.$touring->id)['rows'])->firstWhere('axle', 'hinten')['chosen']['id'])->toBe($touring->id);

    $add = fn (int $rearId) => $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontTyre->id, 'rearTyreVariantId' => $rearId, 'quantity' => 2,
    ]);

    $add($touring->id)->assertSessionHasNoErrors();
    $add($otherMaker->id)->assertSessionHasErrors([
        'tyreVariantId' => 'Die Reifen vorne und hinten müssen vom selben Hersteller sein. Im Gutachten steht dazu: „Es sind nur Reifen eines Herstellers und achsweise eines Profiltyps zulässig […]“',
    ]);
});

it('refuses at the basket a plausible pair the table does not list, and the listed pair the wrong way round — R-11 @kunde-20', function (): void {
    [$fx, $front, $rear, $unlisted] = mixedSetup();
    $frontTyre = mixedTyreOf($front);
    $rearTyre = mixedTyreOf($rear, ['brand_id' => $frontTyre->brand_id]);
    $other = mixedTyreOf($unlisted, ['brand_id' => $frontTyre->brand_id]);
    $post = fn (int $a, int $b) => $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $a, 'rearTyreVariantId' => $b, 'quantity' => 2,
    ]);

    $post($frontTyre->id, $other->id)->assertSessionHasErrors(['tyreVariantId' => KomplettradRefusal::MixedPairNotListed->sentenceDe()]);
    $post($rearTyre->id, $frontTyre->id)->assertSessionHasErrors(['tyreVariantId' => KomplettradRefusal::MixedPairNotListed->sentenceDe()]);

    expect(session(Basket::SESSION_KEY, []))->toBe([]);
});

it('says nothing about Mischbereifung on a product page whose document prints no pairing table @kunde-20', function (): void {
    $fx = KomplettradFixture::permitted();
    $page = $this->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->assertOk()->viewData('page');

    expect(collect($page['props']['configs'])->firstWhere('id', $fx->config->id)['mischbereifung'])->toBeNull();
});

// The client's answer of 21.11.2026 („keep the logic for load and speed index minimums“): a pair takes each axle's printed
// figures — a rear tyre below the rear size's minimum is refused at the basket, the same pair with a strong enough rear sells.
it('refuses a listed pair whose rear tyre is below the rear size\'s printed minimum, and sells it with one that reaches it', function (): void {
    [$fx, $front, $rear] = mixedSetup();
    FitmentTyreSize::query()->whereIn('fitment_id', Fitment::query()->where('vehicle_id', $fx->vehicle->id)->where('wheel_config_id', $fx->config->id)->pluck('id'))
        ->where('width_mm', $rear->widthMm)->where('aspect', $rear->aspect)->update(['min_load_index' => 100, 'min_speed_symbol' => 'Y']);
    CatalogueVersion::changed();
    $frontTyre = mixedTyreOf($front);
    $weakRear = mixedTyreOf($rear, ['brand_id' => $frontTyre->brand_id, 'load_index' => 99]);
    $rearTyre = mixedTyreOf($rear, ['brand_id' => $frontTyre->brand_id, 'load_index' => 100]);
    $post = fn (int $b) => $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontTyre->id, 'rearTyreVariantId' => $b, 'quantity' => 2,
    ]);

    $post($weakRear->id)->assertSessionHasErrors('tyreVariantId');
    expect(session(Basket::SESSION_KEY, []))->toBe([]);

    // The tyre step offers the rear tyre that reaches the minimum only, and an address naming the other one does not choose it.
    $slug = collect($this->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->viewData('page')['props']['configs'])->firstWhere('id', $fx->config->id)['mischbereifung']['pairs'][0]['slug'];
    $step = mixedStep($this, $fx, '&kombination='.$slug.'&reifen_vorne='.$frontTyre->id.'&reifen_hinten='.$weakRear->id);
    $rearRow = collect($step['rows'])->firstWhere('axle', 'hinten');

    expect(collect($rearRow['tyres'])->pluck('id')->all())->toBe([$rearTyre->id])
        ->and($rearRow['chosen'])->toBeNull()
        ->and($step['gone'])->toBeTrue();

    $post($rearTyre->id)->assertSessionHasNoErrors();
    expect(session(Basket::SESSION_KEY, []))->not->toBe([]);
});

// The brief for B1 (D-532): a hundred tyres on each axle — what made the old list of every front with every rear unreadable —
// is two rows of twelve, built in under three seconds, never ten thousand sets.
it('builds the tyre step for a hundred tyres per axle in under three seconds, twelve to a row @d-532', function (): void {
    [$fx, $front, $rear] = mixedSetup();
    $brand = mixedTyreOf($front)->brand_id;

    for ($i = 1; $i < 100; $i++) {
        mixedTyreOf($front, ['brand_id' => $brand, 'name' => "Vorne {$i}", 'price_cents' => 10_000 + $i]);
    }

    for ($i = 0; $i < 100; $i++) {
        mixedTyreOf($rear, ['brand_id' => $brand, 'name' => "Hinten {$i}", 'price_cents' => 12_000 + $i]);
    }

    CatalogueVersion::changed();
    $slug = collect($this->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->viewData('page')['props']['configs'])->firstWhere('id', $fx->config->id)['mischbereifung']['pairs'][0]['slug'];

    $started = hrtime(true);
    $step = mixedStep($this, $fx, '&kombination='.$slug);
    $ms = (hrtime(true) - $started) / 1e6;
    $rows = collect($step['rows'])->keyBy('axle');

    expect([$rows['vorne']['offered'], $rows['hinten']['offered']])->toBe([100, 100])
        ->and([count($rows['vorne']['tyres']), count($rows['hinten']['tyres'])])->toBe([12, 12])
        ->and($ms)->toBeLessThan(3_000);
});

it('builds the set in one season, always one and never two — from the address too, and the basket refuses a mixed one @kunde-18b', function (): void {
    [$fx, $front, $rear] = mixedSetup();
    $summer = mixedTyreOf($front);
    $summerRear = mixedTyreOf($rear, ['brand_id' => $summer->brand_id]);
    $winter = mixedTyreOf($front, ['brand_id' => $summer->brand_id, 'season' => 'winter']);
    $winterRear = mixedTyreOf($rear, ['brand_id' => $summer->brand_id, 'season' => 'winter']);
    // All-season only at the front: shown, never to be chosen — the rear would have none.
    mixedTyreOf($front, ['brand_id' => $summer->brand_id, 'season' => 'ganzjahres']);

    $page = $this->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->assertOk()->viewData('page');
    $slug = '&kombination='.collect($page['props']['configs'])->firstWhere('id', $fx->config->id)['mischbereifung']['pairs'][0]['slug'];
    $ids = static fn (array $step, string $axle): array => collect(collect($step['rows'])->firstWhere('axle', $axle)['tyres'])->pluck('id')->sort()->values()->all();

    // The calendar's season where both axles have it: Winter from October to March, Sommer from April to September.
    Carbon\Carbon::setTestNow('2026-12-22 12:00:00');
    $step = mixedStep($this, $fx, $slug);

    expect($step['filter']['season'])->toBe('winter')
        ->and(collect($step['facets']['seasons'])->mapWithKeys(fn (array $s): array => [$s['value'] => $s['available']])->all())
        ->toBe(['sommer' => true, 'winter' => true, 'ganzjahres' => false])
        ->and($ids($step, 'vorne'))->toBe([$winter->id])
        ->and($ids($step, 'hinten'))->toBe([$winterRear->id]);

    Carbon\Carbon::setTestNow('2026-05-04 12:00:00');
    expect(mixedStep($this, $fx, $slug)['filter']['season'])->toBe('sommer');

    // Two seasons in the address are one, a season an axle cannot have is none, and nothing ever means every season.
    expect(mixedStep($this, $fx, $slug.'&saison=winter,sommer')['filter']['season'])->toBe('winter')
        ->and(mixedStep($this, $fx, $slug.'&saison=ganzjahres')['filter']['season'])->toBe('sommer')
        ->and(mixedStep($this, $fx, $slug.'&saison=')['filter']['season'])->toBe('sommer');

    // A tyre of another season named in the address is not chosen: no mixed set is built from a link either.
    $mixed = mixedStep($this, $fx, $slug.'&saison=sommer&reifen_vorne='.$summer->id.'&reifen_hinten='.$winterRear->id);
    $rows = collect($mixed['rows'])->keyBy('axle');

    expect($rows['vorne']['chosen']['id'])->toBe($summer->id)
        ->and($rows['hinten']['chosen'])->toBeNull()
        ->and($mixed['gone'])->toBeTrue();

    // A link without a season takes the season of the tyres it names.
    $named = collect(mixedStep($this, $fx, $slug.'&reifen_vorne='.$winter->id.'&reifen_hinten='.$winterRear->id)['rows'])->keyBy('axle');

    expect($named['vorne']['chosen']['id'])->toBe($winter->id)
        ->and($named['hinten']['chosen']['id'])->toBe($winterRear->id);

    // The basket, asked directly, refuses the mixed set (R-11) and takes the one-season one.
    $add = fn (int $frontId, int $rearId) => $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontId, 'rearTyreVariantId' => $rearId, 'quantity' => 2,
    ]);

    $add($summer->id, $winterRear->id)->assertSessionHasErrors(['tyreVariantId' => Basket::MIXED_SEASONS]);
    expect(session(Basket::SESSION_KEY, []))->toBe([]);

    $add($summer->id, $summerRear->id)->assertSessionHasNoErrors();

    Carbon\Carbon::setTestNow();
});
