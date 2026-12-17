<?php

declare(strict_types=1);

use App\Domain\Fitment\Data\TyreSize;
use App\Domain\Fitment\Resolver\FitmentResolver;
use App\Domain\Fitment\Tyres\KomplettradRefusal;
use App\Domain\Fitment\Verdict\ConditionKind;
use App\Domain\Fitment\Verdict\PapersWording;
use App\Http\Controllers\Storefront\WarenkorbController;
use App\Mail\OrderConfirmationMail;
use App\Models\DocumentCondition;
use App\Models\DocumentTyreCombination;
use App\Models\Fitment;
use App\Models\FitmentTyreSize;
use App\Models\Order;
use App\Models\OrderLine;
use App\Models\OrderLineFitment;
use App\Models\TyreVariant;
use App\Models\WheelModel;
use App\Services\Admin\Orders\OrderDetail;
use App\Services\Commerce\KomplettradSettings;
use App\Services\Storefront\Basket;
use Database\Seeders\CommerceSeeder;
use Database\Seeders\KomplettradOptionsSeeder;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Tests\Support\Storefront\KomplettradFixture;

/*
 * F-10, end to end (the operator's decision of 24.10.2026 on the client's item 8, D-335): where the Gutachten lists its
 * tyre combinations, the product page offers the Komplettrad as those combinations and never as four of one size; the
 * basket holds a set as 2 + 2, fixed; the order freezes the combination's row and both axles — size, tyre, the answer —
 * on each of its two lines, and the order says each axle's Auflagen under the axle's name.
 */

beforeEach(function (): void {
    $this->seed([CommerceSeeder::class, KomplettradOptionsSeeder::class]);
    config(['rimify.shipping.cost_cents' => 0, 'rimify.shipping.free_from_cents' => null, 'rimify.payments.driver' => 'sandbox', 'rimify.review.enabled' => true]);
    app(KomplettradSettings::class)->setMountingPerWheelCents(2_500);
});

/** The fixture car's field K, and the entry of the document that takes it in (every extension of 0287). */
const KOMBI_CAR_K = 'e1*2001/116*0287*05';

const KOMBI_ENTRY = 'e1*2001/116*0287*..';

/**
 * The fixture's permitted car and rim, its row given a wider size the document gives the rear axle alone — with its own
 * Auflage, „keine Schneeketten“ — and the document a list of two combinations: Nr. 1 the fixture's size on both axles,
 * Nr. 2 that size at the front with the wider one at the rear.
 *
 * @return array{0: KomplettradFixture, 1: TyreSize, 2: TyreSize, 3: DocumentTyreCombination, 4: DocumentTyreCombination}
 */
function kombiShopSetup(): array
{
    $fx = KomplettradFixture::permitted();
    WheelModel::query()->whereKey($fx->config->wheel_model_id)->update(['is_demo' => false]);
    $fx->config->forceFill(['stock_qty' => 40])->save();

    $front = $fx->size;
    $rear = new TyreSize($front->widthMm + 30, $front->aspect - 5, $front->diameterIn);

    DocumentCondition::query()->create([
        'approval_document_id' => $fx->document->id,
        'code' => 'K12',
        'kind' => ConditionKind::Hinweis,
        'text_de' => 'Die Verwendung von Schneeketten ist nicht zulässig.',
        'source_page' => 7,
    ]);

    foreach (Fitment::query()->where('vehicle_id', $fx->vehicle->id)->where('wheel_config_id', $fx->config->id)->get() as $row) {
        $size = FitmentTyreSize::query()->create(['fitment_id' => $row->id, 'width_mm' => $rear->widthMm, 'aspect' => $rear->aspect, 'diameter_in' => $rear->diameterIn, 'axle' => 'REAR']);
        DB::table('fitment_tyre_size_conditions')->insert(['fitment_tyre_size_id' => $size->id, 'code' => 'K12']);
    }

    // The car's field K, and the entry of the document's Verwendungsbereich it falls under: the list is that entry's
    // (his admin item 19, D-358).
    $fx->vehicle->forceFill(['eg_nummer_raw' => KOMBI_CAR_K, 'eg_nummer_norm' => KOMBI_CAR_K])->save();

    $combination = static fn (int $number, TyreSize $f, TyreSize $r): DocumentTyreCombination => DocumentTyreCombination::query()->create([
        'approval_document_id' => $fx->document->id, 'eg_number' => KOMBI_ENTRY, 'eg_number_norm' => KOMBI_ENTRY, 'number' => $number,
        'front_width_mm' => $f->widthMm, 'front_aspect' => $f->aspect, 'front_diameter_in' => $f->diameterIn,
        'rear_width_mm' => $r->widthMm, 'rear_aspect' => $r->aspect, 'rear_diameter_in' => $r->diameterIn,
        'source_page' => 5,
    ]);

    return [$fx, $front, $rear, $combination(1, $front, $front), $combination(2, $front, $rear)];
}

/** @param  array<string, mixed>  $attributes */
function kombiShopTyre(TyreSize $size, array $attributes = []): TyreVariant
{
    return TyreVariant::factory()->size($size->widthMm, $size->aspect, $size->diameterIn)->withSpeedSymbol('(Y)')->create([
        'name' => 'Sport Contact', 'season' => 'sommer', 'load_index' => 120, 'stock_qty' => 8,
        'price_cents' => 15_000, 'currency' => 'EUR', 'is_demo' => false, ...$attributes,
    ]);
}

/**
 * The Komplettrad's tyre step for a combination (D-532): its rows by axle, each with the ids of its tyres.
 *
 * @return array<string, list<int>>
 */
function kombiStepRows(KomplettradFixture $fx, string $slug): array
{
    $step = test()->withCookies($fx->cookies())->get('/komplettraeder?groesse='.$fx->config->id.'&bereifung=verschieden&kombination='.$slug)->assertOk()->viewData('page')['props']['achsen'];

    expect($step['pair'])->toBe($slug);

    return collect($step['rows'])->mapWithKeys(static fn (array $row): array => [$row['axle'] => collect($row['tyres'])->pluck('id')->all()])->all();
}

/** @return array<string, mixed> the product page's row for the fixture's size */
function kombiShopRow(KomplettradFixture $fx): array
{
    $page = test()->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->assertOk()->viewData('page');

    return collect($page['props']['configs'])->firstWhere('id', $fx->config->id);
}

it('offers the Komplettrad as the Gutachten\'s combinations, holds a set as 2 + 2 and freezes both axles with the combination @admin-208', function (): void {
    [$fx, $front, $rear, $nr1, $nr2] = kombiShopSetup();
    $frontTyre = kombiShopTyre($front);
    $rearTyre = kombiShopTyre($rear, ['brand_id' => $frontTyre->brand_id, 'price_cents' => 18_000]);

    // The product page: no four of one size, the two combinations in their numbering — each axle's Auflagen by name.
    $row = kombiShopRow($fx);
    $offer = $row['komplettrad'];
    $combinations = collect($offer['combinations']);

    expect($offer['refusal'])->toBeNull()
        ->and($offer['tyres'])->toBe([])
        ->and($offer['perAxle'])->toBe(2)
        ->and($offer['sourcePage'])->toBe(5)
        ->and($row['mischbereifung'])->toBeNull()
        ->and($combinations->pluck('number')->all())->toBe([1, 2])
        ->and($combinations[0]['sameSize'])->toBeTrue()
        ->and($combinations[0]['tyres'])->toBe(['front' => 1, 'rear' => 1])
        ->and($combinations[1]['tyres'])->toBe(['front' => 1, 'rear' => 1])
        // A row per axle in the tyre step (D-532): one size on both axles offers its tyre on both, two sizes each its own.
        ->and(kombiStepRows($fx, $combinations[0]['slug']))->toBe(['vorne' => [$frontTyre->id], 'hinten' => [$frontTyre->id]])
        ->and(kombiStepRows($fx, $combinations[1]['slug']))->toBe(['vorne' => [$frontTyre->id], 'hinten' => [$rearTyre->id]])
        // One size on both axles is one group for both, holding every Auflage of it — never „Für beide Achsen“ above it.
        ->and($combinations[0]['answer']['combination'])->toBe([])
        ->and(collect($combinations[0]['answer']['sizes'])->pluck('axle')->all())->toBe(['Vorder- und Hinterachse'])
        ->and($combinations[1]['answer']['perAxle'])->toBeTrue()
        ->and(collect($combinations[1]['answer']['sizes'])->map(static fn (array $a): array => [$a['axle'], $a['size'], $a['conditions']])->all())->toBe([
            ['Vorderachse', $front->labelDe(), []],
            ['Hinterachse', $rear->labelDe(), ['Die Verwendung von Schneeketten ist nicht zulässig.']],
        ]);

    // The basket: two of each whatever was posted — and added again, still the one set.
    $add = fn () => $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontTyre->id,
        'rearTyreVariantId' => $rearTyre->id, 'quantity' => 4,
    ]);

    // A combination of the Gutachten is the Komplettrad itself: never called „Mischbereifung“, whatever its sizes. Added
    // again, it says it is there already — never „hinzugefügt“ over nothing added.
    $add()->assertSessionHasNoErrors()->assertSessionHas('toast', 'Komplettrad zum Warenkorb hinzugefügt.');
    $add()->assertSessionHasNoErrors()->assertSessionHas('toast', WarenkorbController::SET_HELD_TOAST)
        ->assertSessionHas('added.heading', WarenkorbController::SET_HELD_TOAST);

    $key = 'wheel:'.$fx->config->id.':tyre:'.$frontTyre->id.':rear:'.$rearTyre->id;

    expect(session(Basket::SESSION_KEY)[$key]['quantity'])->toBe(2);

    // No stepper: an amount posted to the set leaves it 2 + 2.
    $this->withCookies($fx->cookies())->from('/warenkorb')->patch('/warenkorb/'.$key.':axle:FRONT', ['quantity' => 3]);

    expect(session(Basket::SESSION_KEY)[$key]['quantity'])->toBe(2);

    $this->withCookies($fx->cookies())->get('/warenkorb')->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->has('lines', 2)
            ->where('lines.0.quantity', 2)
            ->where('lines.0.mixed.fixed', true)
            ->where('lines.0.mixed.listed', true)
            ->where('lines.0.mixed.combinationId', $nr2->id)
            ->where('lines.0.mixed.pairing', 2)
            ->where('lines.0.verdict.conditionGroups.axle', 'Vorderachse')
            ->where('lines.1.verdict.conditionGroups.axle', 'Hinterachse')
            ->where('lines.1.verdict.conditionGroups.combination', fn ($sentences): bool => collect($sentences)->contains('Die Verwendung von Schneeketten ist nicht zulässig.'))
            ->where('lines.0.verdict.conditionGroups.combination', fn ($sentences): bool => ! collect($sentences)->contains('Die Verwendung von Schneeketten ist nicht zulässig.'))
            ->where('totals.count', 4));

    // The order: two lines in one package, each freezing the combination's row and both axles.
    $this->withCookies($fx->cookies())->from('/kasse')->post('/kasse', [
        'email' => 'kombi@beispiel.de', 'phone' => '', 'name' => 'Erika Mustermann', 'street' => 'Hauptstraße',
        'houseNumber' => '12', 'zip' => '50667', 'city' => 'Köln', 'billingSame' => true, 'shipping' => 'standard', 'rdks' => 'nein',
    ])->assertSessionHasNoErrors();

    $order = Order::query()->latest('id')->firstOrFail();
    $lines = OrderLine::query()->where('order_id', $order->id)->orderBy('id')->get();
    $frozen = OrderLineFitment::query()->whereIn('order_line_id', $lines->pluck('id'))->orderBy('order_line_id')->get()
        ->map(static fn (OrderLineFitment $f): array => $f->verdict['combination'] ?? []);

    expect($lines->pluck('axle')->all())->toBe(['FRONT', 'REAR'])
        ->and($lines->pluck('quantity')->all())->toBe([2, 2])
        ->and($lines[0]->package_group)->toBe($lines[1]->package_group)
        // Both lines frozen with the combination: the loop below checks two records, never none (TEST-SMELLS §2).
        ->and($frozen->filter(static fn (array $c): bool => $c !== [])->count())->toBe(2);

    foreach ($frozen as $combination) {
        expect($combination)->toMatchArray(['id' => $nr2->id, 'number' => 2, 'sourcePage' => 5])
            ->and($combination['status'])->toBeIn(['PERMITTED', 'CONDITIONAL'])
            ->and($combination['front'])->toMatchArray(['axle' => 'FRONT', 'size' => $front->labelDe()])
            ->and($combination['front']['tyre']['id'])->toBe($frontTyre->id)
            // Each axle with every Auflage that holds on it — the row's, and its size's own: the chains at the rear alone.
            ->and($combination['front']['conditions'])->not->toContain('Die Verwendung von Schneeketten ist nicht zulässig.')
            ->and($combination['rear'])->toMatchArray(['axle' => 'REAR', 'size' => $rear->labelDe()])
            ->and($combination['rear']['conditions'])->toContain('Die Verwendung von Schneeketten ist nicht zulässig.')
            ->and(array_diff($combination['front']['conditions'], $combination['rear']['conditions']))->toBe([])
            ->and($combination['rear']['tyre']['id'])->toBe($rearTyre->id)
            // What the paper prints beside the rear size, or nothing (D-481) — never a figure derived from the car.
            ->and($combination['rear'])->toHaveKey('minLoadIndex');
    }

    // The admin's order: what went on which axle, and each axle's Auflagen under its name — never the rear's at the front.
    $detail = collect(app(OrderDetail::class)->for($order)['lines']);

    expect($detail->pluck('snapshot.conditionGroups.axle')->all())->toBe(['Vorderachse', 'Hinterachse'])
        ->and($detail[0]['snapshot']['conditionGroups']['combination'])->not->toContain('Die Verwendung von Schneeketten ist nicht zulässig.')
        ->and($detail[1]['snapshot']['conditionGroups']['combination'])->toContain('Die Verwendung von Schneeketten ist nicht zulässig.')
        ->and($detail[0]['snapshot']['combination']['number'])->toBe(2)
        ->and(collect($detail[0]['snapshot']['combination']['axles'])->pluck('axle')->all())->toBe(['Vorderachse', 'Hinterachse']);
});

it('sells the combination with one size on both axles as that combination, one tyre on both — never as four of one size @admin-208', function (): void {
    [$fx, $front] = kombiShopSetup();
    $tyre = kombiShopTyre($front);

    // Four of one size is refused at the basket's gate in so many words (R-11).
    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $tyre->id, 'quantity' => 4,
    ])->assertSessionHasErrors(['tyreVariantId' => KomplettradRefusal::AsCombination->sentenceDe()]);

    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $tyre->id, 'rearTyreVariantId' => $tyre->id, 'quantity' => 2,
    ])->assertSessionHasNoErrors()->assertSessionHas('toast', 'Komplettrad zum Warenkorb hinzugefügt.');

    $this->withCookies($fx->cookies())->get('/warenkorb')->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->has('lines', 2)
            ->where('lines.0.mixed.axle', 'FRONT')
            ->where('lines.0.mixed.pairing', 1)
            ->where('lines.0.tyre.id', $tyre->id)
            ->where('lines.1.mixed.axle', 'REAR')
            ->where('lines.1.tyre.id', $tyre->id)
            ->where('lines.1.blockReasons', [])
            ->where('totals.count', 4));

    // The tyres go from both axles at once, said as both: the four rims stay.
    $key = 'wheel:'.$fx->config->id.':tyre:'.$tyre->id.':rear:'.$tyre->id;

    $this->withCookies($fx->cookies())->from('/warenkorb')->delete('/warenkorb/'.$key.':axle:FRONT/reifen')
        ->assertSessionHas('toast', WarenkorbController::SET_TYRES_REMOVED_TOAST);

    expect(session(Basket::SESSION_KEY))->toHaveKey('wheel:'.$fx->config->id)
        ->and(session(Basket::SESSION_KEY)['wheel:'.$fx->config->id]['quantity'])->toBe(4)
        ->and(session(Basket::SESSION_KEY))->not->toHaveKey($key);
});

it('says the set\'s Eintragung on both axles\' lines — basket, order page, mail and admin — where one size needs it @admin-208', function (): void {
    [$fx, $front, $rear] = kombiShopSetup();
    $frontTyre = kombiShopTyre($front);
    $rearTyre = kombiShopTyre($rear, ['brand_id' => $frontTyre->brand_id, 'price_cents' => 18_000]);

    // The wider rear size alone is to be inspected and entered in the papers (as the A01 of the review's Prüfrad).
    DocumentCondition::query()->create([
        'approval_document_id' => $fx->document->id,
        'code' => 'K20',
        'kind' => ConditionKind::Abnahme,
        'text_de' => 'Die Rad-Reifen-Kombination ist von einem amtlich anerkannten Sachverständigen abzunehmen und in die Fahrzeugpapiere einzutragen.',
        'source_page' => 7,
    ]);
    $sizes = FitmentTyreSize::query()->where('width_mm', $rear->widthMm)->where('aspect', $rear->aspect)->pluck('id');

    expect($sizes)->not->toBeEmpty();

    foreach ($sizes as $size) {
        DB::table('fitment_tyre_size_conditions')->insert(['fitment_tyre_size_id' => $size, 'code' => 'K20']);
    }

    // The precondition the set rests on: each size's own answer differs — the front size alone needs none.
    $groups = app(FitmentResolver::class)->resolve($fx->vehicle->id, $fx->config->id)?->conditionGroups();

    expect($groups?->entryFor($front->key(), true))->toBeFalse()
        ->and($groups?->entryFor($rear->key(), false))->toBeTrue()
        // The product page says the set's already (D-335).
        ->and(collect(kombiShopRow($fx)['komplettrad']['combinations'])->firstWhere('number', 2)['answer']['entry'])->toBeTrue();

    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontTyre->id, 'rearTyreVariantId' => $rearTyre->id, 'quantity' => 2,
    ])->assertSessionHasNoErrors();

    // The basket: both lines need it — the front's too, the car carries both sizes.
    $basket = $this->withCookies($fx->cookies())->get('/warenkorb')->assertOk()->viewData('page')['props']['lines'];

    expect(collect($basket)->pluck('mixed.axle')->all())->toBe(['FRONT', 'REAR'])
        ->and(collect($basket)->pluck('verdict.conditionGroups.entry')->all())->toBe([true, true]);

    foreach ($basket as $line) {
        expect($line['verdict']['sentence'])->toContain(PapersWording::entryLine(true, $line['verdict']['papersExempt']))
            ->and($line['verdict']['conditions'])->not->toContain('Keine Eintragung erforderlich.');
    }

    $this->withCookies($fx->cookies())->from('/kasse')->post('/kasse', [
        'email' => 'kombi@beispiel.de', 'phone' => '', 'name' => 'Erika Mustermann', 'street' => 'Hauptstraße',
        'houseNumber' => '12', 'zip' => '50667', 'city' => 'Köln', 'billingSame' => true, 'shipping' => 'standard', 'rdks' => 'nein',
    ])->assertSessionHasNoErrors();

    $order = Order::query()->latest('id')->firstOrFail();

    // The order page, the confirmation mail and the admin's order say it on both lines as well.
    $page = $this->withCookies($fx->cookies())->get('/bestellung/'.$order->public_id)->assertOk()->viewData('page')['props']['lines'];
    $mail = (new OrderConfirmationMail($order, null))->content()->with['lines'];
    $detail = app(OrderDetail::class)->for($order)['lines'];

    expect(collect($page)->pluck('verdict.conditionGroups.axle')->all())->toBe(['Vorderachse', 'Hinterachse'])
        ->and(collect($page)->pluck('verdict.conditionGroups.entry')->all())->toBe([true, true])
        ->and(collect($mail)->pluck('axle')->all())->toBe(['Vorderachse', 'Hinterachse'])
        ->and(collect($mail)->pluck('entry')->filter()->count())->toBe(2)
        ->and(collect($detail)->pluck('snapshot.conditionGroups.entry')->all())->toBe([true, true]);
});

it('offers no Komplettrad in a combination the shop has no tyre for on one axle — the rim alone stays, and nothing fills the gap @admin-208', function (): void {
    [$fx, $front, $rear] = kombiShopSetup();
    $frontTyre = kombiShopTyre($front);
    // A size no combination names, on the shelf beside it.
    $other = kombiShopTyre(new TyreSize($front->widthMm + 10, $front->aspect - 5, $front->diameterIn), ['brand_id' => $frontTyre->brand_id]);

    $combinations = collect(kombiShopRow($fx)['komplettrad']['combinations']);

    expect($combinations[1]['tyres'])->toBe(['front' => 1, 'rear' => 0])
        ->and($combinations[1]['from'])->toBeNull()
        ->and($combinations[1]['noSet'])->toBe('Für die Hinterachse ('.$rear->labelDe().') können wir dir gerade keinen passenden Reifen anbieten – ein Komplettrad gibt es in dieser Kombination deshalb nicht. Die Felge allein kannst du bestellen.')
        ->and($combinations[0]['tyres'])->toBe(['front' => 1, 'rear' => 1])
        ->and($combinations[0]['from'])->not->toBeNull()
        // The tyre step shows no rows for the combination with an empty axle — its notice stands alone.
        ->and(kombiStepRows($fx, $combinations[1]['slug']))->toBe([]);

    // Never another size in the gap.
    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontTyre->id, 'rearTyreVariantId' => $other->id, 'quantity' => 2,
    ])->assertSessionHasErrors(['tyreVariantId' => KomplettradRefusal::MixedPairNotListed->sentenceDe()]);

    // The rim alone stays buyable.
    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'quantity' => 4,
    ])->assertSessionHasNoErrors()->assertSessionHas('toast', 'Zum Warenkorb hinzugefügt.');
});

it('gives a car the combinations of the entry its field K falls under, never another type\'s @admin-219', function (): void {
    [$fx, $front] = kombiShopSetup();
    kombiShopTyre($front);

    // A second entry of the same Verwendungsbereich with a list of its own, on a page of its own: one combination, the
    // fixture's size on both axles.
    $other = 'e1*2001/116*0300*..';
    DocumentTyreCombination::query()->create([
        'approval_document_id' => $fx->document->id, 'eg_number' => $other, 'eg_number_norm' => $other, 'number' => 1,
        'front_width_mm' => $front->widthMm, 'front_aspect' => $front->aspect, 'front_diameter_in' => $front->diameterIn,
        'rear_width_mm' => $front->widthMm, 'rear_aspect' => $front->aspect, 'rear_diameter_in' => $front->diameterIn,
        'source_page' => 6,
    ]);

    // The fixture's car (0287) keeps its own entry's two, on its page.
    $offer = kombiShopRow($fx)['komplettrad'];

    expect(collect($offer['combinations'])->pluck('number')->all())->toBe([1, 2])
        ->and($offer['sourcePage'])->toBe(5);

    // A car of the other type on the same rim: that entry's one combination, on that entry's page.
    $fx->vehicle->forceFill(['eg_nummer_raw' => 'e1*2001/116*0300*02', 'eg_nummer_norm' => 'e1*2001/116*0300*02'])->save();
    $offer = kombiShopRow($fx)['komplettrad'];

    expect($offer['refusal'])->toBeNull()
        ->and(collect($offer['combinations'])->pluck('number')->all())->toBe([1])
        ->and($offer['combinations'][0]['sameSize'])->toBeTrue()
        ->and($offer['sourcePage'])->toBe(6);
});

it('confirms no tyres for a car whose field K no entry takes in — never a neighbour\'s list, and the rim waits as any unconfirmed one @admin-219', function (): void {
    [$fx, $front] = kombiShopSetup();
    $tyre = kombiShopTyre($front);

    // The precondition: on its own entry the car is sold the combinations.
    expect(kombiShopRow($fx)['komplettrad']['refusal'])->toBeNull();

    // Another approval number of the same directive: no entry of the list takes it in.
    $fx->vehicle->forceFill(['eg_nummer_raw' => 'e1*2001/116*0999*01', 'eg_nummer_norm' => 'e1*2001/116*0999*01'])->save();
    $row = kombiShopRow($fx);

    // The wheel's half stands; the tyres' half says what is missing and what would resolve it (R-17) — never a guess.
    expect($row['verdict']['wheelStatus'])->toBeIn(['PERMITTED', 'CONDITIONAL'])
        ->and($row['verdict']['status'])->toBe('UNKNOWN')
        ->and($row['verdict']['tyre']['status'])->toBe('UNKNOWN')
        ->and($row['verdict']['tyre']['lines'])->toBe([FitmentResolver::NO_COMBINATION_ENTRY])
        ->and($row['verdict']['rimSellable'])->toBeFalse()
        ->and($row['komplettrad']['refusalCode'])->toBe(KomplettradRefusal::TyresUnknown->value)
        ->and($row['komplettrad']['combinations'] ?? [])->toBe([]);

    // No Komplettrad of any pair, and the rim alone waits as any rim whose tyres are unconfirmed (R-03, D-289): only
    // the papers' figures let it go alone.
    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $tyre->id, 'rearTyreVariantId' => $tyre->id, 'quantity' => 2,
    ])->assertSessionHasErrors();

    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'quantity' => 4,
    ])->assertSessionHasErrors(['wheelConfigId' => Basket::TYRES_UNKNOWN]);

    expect(session(Basket::SESSION_KEY) ?? [])->toBe([]);
});

it('says a combination\'s own Auflage with that combination, on both its axles — and with no other combination (D-451, D-523) @admin-451', function (): void {
    [$fx, $front, $rear, $nr1, $nr2] = kombiShopSetup();
    DocumentCondition::query()->create([
        'approval_document_id' => $fx->document->id,
        'code' => 'B01',
        'kind' => ConditionKind::Karosseriearbeit,
        'text_de' => 'Die Radhausausschnitte hinten sind zu bördeln.',
        'source_page' => 7,
    ]);
    DB::table('document_tyre_combination_conditions')->insert(['document_tyre_combination_id' => $nr2->id, 'wheel_config_id' => $fx->config->id, 'code' => 'B01', 'created_at' => now(), 'updated_at' => now()]);
    $frontTyre = kombiShopTyre($front);
    $rearTyre = kombiShopTyre($rear, ['brand_id' => $frontTyre->brand_id, 'price_cents' => 18_000]);
    $verdict = app(FitmentResolver::class)->resolve($fx->vehicle->id, $fx->config->id);
    $bördeln = $verdict->pairConditions[0]->conditions[0]->sentenceDe();
    $said = static fn (array $answer): array => [...$answer['combination'], ...collect($answer['sizes'])->flatMap(static fn (array $s): array => $s['conditions'])->all()];

    $combinations = collect(kombiShopRow($fx)['komplettrad']['combinations']);

    // Nr. 2 says it once, for both axles, under neither axle alone. Nr. 1 never: an Auflage entered on a combination counts for
    // that combination only (D-523, the client's decision of 09.12.2026; under D-501 every combination said it).
    expect($verdict->pairConditions)->toHaveCount(1)
        ->and($said($combinations[0]['answer']))->not->toContain($bördeln)
        ->and($combinations[1]['answer']['standing'])->toBe('auflagen')
        ->and($combinations[1]['answer']['combination'])->toContain($bördeln)
        ->and(collect($combinations[1]['answer']['sizes'])->flatMap(static fn (array $s): array => $s['conditions'])->all())->not->toContain($bördeln);

    // The basket and the order: each axle's line of the set says it.
    $this->withCookies($fx->cookies())->from('/felgen')->post('/warenkorb', [
        'kind' => 'WHEEL', 'wheelConfigId' => $fx->config->id, 'tyreVariantId' => $frontTyre->id, 'rearTyreVariantId' => $rearTyre->id, 'quantity' => 4,
    ])->assertSessionHasNoErrors();

    $this->withCookies($fx->cookies())->get('/warenkorb')->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->has('lines', 2)
            ->where('lines.0.verdict.conditionGroups.combination', fn ($sentences): bool => collect($sentences)->contains($bördeln))
            ->where('lines.1.verdict.conditionGroups.combination', fn ($sentences): bool => collect($sentences)->contains($bördeln)));

    $this->withCookies($fx->cookies())->from('/kasse')->post('/kasse', [
        'email' => 'kombi@beispiel.de', 'phone' => '', 'name' => 'Erika Mustermann', 'street' => 'Hauptstraße',
        'houseNumber' => '12', 'zip' => '50667', 'city' => 'Köln', 'billingSame' => true, 'shipping' => 'standard', 'rdks' => 'nein',
    ])->assertSessionHasNoErrors();

    $frozen = OrderLineFitment::query()->whereIn('order_line_id', OrderLine::query()->where('order_id', Order::query()->latest('id')->value('id'))->pluck('id'))
        ->orderBy('order_line_id')->get()->map(static fn (OrderLineFitment $f): array => $f->verdict['combination'] ?? []);

    expect($frozen)->toHaveCount(2);

    foreach ($frozen as $combination) {
        expect($combination['number'])->toBe(2)
            ->and($combination['front']['conditions'])->toContain($bördeln)
            ->and($combination['rear']['conditions'])->toContain($bördeln);
    }
});
