<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Enums\CatalogueStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\KomplettradRequest;
use App\Models\WheelConfig;
use App\Services\Admin\Catalogue\TyreModels;
use App\Services\Commerce\KomplettradPricer;
use App\Services\Content\ShopTexts;
use App\Services\Storefront\Basket;
use App\Support\LinePrice;
use App\Support\Money;
use App\Support\WheelTitle;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The Komplettrad, step by step (the Gutachten rework §9): 1 Felge, the version from the product page; 2 Reifen; 3 Extras; 4 Warenkorb.
 *
 * Nothing here decides whether a tyre may be fitted: the very row the product page ships (FelgenController::answerFor), so the two can
 * never disagree, with the verdict and the tyres TyreEligibility permits on it (R-13). The basket asks the engine again on the add
 * whatever was shown (R-11). What this adds are the tyres' photographs, by their models, and the mounting fee for the sum.
 */
class KomplettradController extends Controller
{
    private const SET_OF = 4;

    public function __construct(
        private readonly FelgenController $felgen,
        private readonly TyreModels $models,
        private readonly KomplettradPricer $pricer,
        private readonly Basket $basket,
        private readonly ShopTexts $texts,
    ) {}

    public function show(KomplettradRequest $request): Response|RedirectResponse
    {
        $config = WheelConfig::query()
            ->with(['wheelModel.brand', 'wheelFinish'])
            ->whereKey($request->size())
            ->whereHas('wheelModel', static fn ($q) => $q->where('status', CatalogueStatus::Published->value))
            ->first();

        // No such size: back to the rims, never a dead end, and with a word where a size was named.
        if ($config === null) {
            return $request->size() === 0 ? redirect('/felgen') : redirect('/felgen')->with('toast', 'Diese Ausführung finden wir nicht mehr im Shop.');
        }

        // No car, no set: nothing says which two versions belong together.
        if ($request->rearSize() !== 0 && $this->basket->vehicleId($request) === null) {
            return redirect('/felgen/'.$config->wheelModel->slug)->with('toast', Basket::SET_NEEDS_CAR);
        }

        // A set of two versions, named by both, or one of them named alone: the steps are for the set.
        $rear = $request->rearSize() === 0 ? null : WheelConfig::query()->whereKey($request->rearSize())->where('wheel_model_id', $config->wheel_model_id)->first();
        $answer = $rear === null ? $this->felgen->answerFor($request, $config, countsAsCheck: false) : $this->felgen->setAnswerFor($request, $config, $rear);

        if ($answer === null || ($request->rearSize() !== 0 && $rear === null)) {
            return redirect('/felgen/'.$config->wheelModel->slug)->with('toast', 'Diesen Satz gibt es für dein Fahrzeug nicht.');
        }

        $row = $answer['config'];

        if ($rear === null && ($row['onlyInSet'] ?? false) === true && is_string($row['setKey'] ?? null)) {
            [$setFront, $setRear] = explode('-', $row['setKey']);

            return redirect('/komplettraeder?'.http_build_query(['groesse' => $setFront, 'hinten' => $setRear]));
        }

        $held = $this->basket->setsHeld($request);
        $options = $answer['komplettradOptions'];

        // The basket holds one answer on the sensors, for all its wheels (D-411): the question names what it costs for all of them.
        if (is_array($options)) {
            $options['tpms'] = $this->basket->tpmsOffer($request, self::SET_OF + $held['wheels']);
        }

        $model = $config->wheelModel;
        $finish = $config->wheelFinish;
        $mounting = $this->pricer->mountingPerWheel();
        $currency = $row['currency'] ?? 'EUR';

        return Inertia::render('Komplettrad/Index', [
            'product' => [
                'slug' => $model->slug,
                'brandName' => $model->brand->name,
                'modelName' => WheelTitle::name($model),
                'finishId' => (int) $config->wheel_finish_id,
                'finishName' => $finish->name_de,
                // The finish's own photograph or null: the page then draws the outline, never another finish's.
                'image' => is_array($finish->image_manifest) ? $finish->image_manifest : null,
                'art' => ['finish' => $finish->art_finish, 'spokes' => (int) $model->spoke_count],
            ],
            'config' => $row,
            'options' => $options,
            'inBasket' => $held,
            // The tyre step's rows (D-532): built, filtered and paged on the server from the address — alone on a partial reload.
            'achsen' => fn (): array => $this->tyreStep($request, $config, $rear),
            // The admin's words for the RIMIFY-Check in the tyre step (Inhalte › Texte, D-528): the product page's own.
            'checkTexts' => fn (): array => $this->texts->group('check.'),
            // Null while nobody has named a fee (D-032): the page says so, never a guessed figure.
            'mounting' => $mounting === null ? null : [
                'each' => Money::fromMinor($mounting, is_string($currency) ? $currency : 'EUR')->format(),
                'total' => LinePrice::total(Money::fromMinor($mounting, is_string($currency) ? $currency : 'EUR'), self::SET_OF)->format(),
            ],
            // The other rim dimensions of this finish the car may have, to switch to from the tyre step (D-488).
            'rimChoices' => $this->felgen->rimChoices($request, $config, $rear),
            'schritt' => $request->step(),
        ]);
    }

    /**
     * The tyre step's rows with the photographs of the tyres on them, by their models — a tyre without one shows the neutral outline.
     *
     * @return array<string, mixed>
     */
    private function tyreStep(KomplettradRequest $request, WheelConfig $config, ?WheelConfig $rear): array
    {
        $step = $this->felgen->tyreStep($request, $config, $rear, $request->tyreStep());
        $ids = [];

        foreach ($step['rows'] as $row) {
            foreach ([...$row['tyres'], ...($row['chosen'] === null ? [] : [$row['chosen']])] as $tyre) {
                $ids[] = (int) $tyre['id'];
            }
        }

        return [...$step, 'photos' => (object) $this->models->photosOf(array_values(array_unique($ids)))];
    }
}
