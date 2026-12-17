<?php

declare(strict_types=1);

use App\Domain\Fitment\Resolver\FitmentResolver;
use App\Domain\Fitment\Verdict\ConditionKind;
use App\Domain\Fitment\Verdict\FitmentVerdict;
use App\Domain\Fitment\Verdict\ScopedAnswer;
use App\Domain\Fitment\Verdict\SetAnswerFloor;
use App\Domain\Fitment\Verdict\VerdictStatus;
use App\Mail\OrderConfirmationMail;
use App\Models\DocumentCondition;
use App\Models\Fitment;
use App\Models\FitmentTyreSize;
use App\Models\Order;
use App\Models\OrderLineFitment;
use App\Models\WheelModel;
use App\Services\Admin\Orders\OrderDetail;
use App\Services\Commerce\KomplettradSettings;
use App\Support\CatalogueVersion;
use Database\Seeders\CommerceSeeder;
use Database\Seeders\KomplettradOptionsSeeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Tests\Support\Storefront\KomplettradFixture;

/*
 * D-523 (the client's decision of 09.12.2026: Admin 2.1 item 1, Storefront 2.1 item 5), built as A4 behind a switch (D-506): a
 * Komplettrad's answer is the set's own — an Auflage the paper prints beside another size of the row is not said for this set,
 * in the step, the basket, the order, its mail or the admin. Less strict than D-501's floor, on purpose. An order sold before
 * D-523 keeps what it was sold with, on every page that reads it.
 */

beforeEach(function (): void {
    $this->seed([CommerceSeeder::class, KomplettradOptionsSeeder::class]);
    config(['rimify.shipping.cost_cents' => 0, 'rimify.shipping.free_from_cents' => null, 'rimify.payments.driver' => 'sandbox', 'rimify.review.enabled' => true]);
    app(KomplettradSettings::class)->setMountingPerWheelCents(2_500);
    $this->fx = KomplettradFixture::permitted();
    WheelModel::query()->whereKey($this->fx->config->wheel_model_id)->update(['is_demo' => false, 'status' => 'published']);
    $this->fx->config->forceFill(['stock_qty' => 40])->save();

    // A row with nothing of its own, and an Abnahme beside another size only.
    $rows = Fitment::query()->where('vehicle_id', $this->fx->vehicle->id)->where('wheel_config_id', $this->fx->config->id)->pluck('id');
    DB::table('fitment_tyre_size_conditions')->whereIn('fitment_tyre_size_id', FitmentTyreSize::query()->whereIn('fitment_id', $rows)->pluck('id'))->delete();
    DB::table('fitment_conditions')->whereIn('fitment_id', $rows)->delete();
    Fitment::query()->whereKey($rows)->update(['requires_entry' => false]);
    DocumentCondition::query()->create(['approval_document_id' => $this->fx->document->id, 'code' => 'A11', 'kind' => ConditionKind::Abnahme, 'text_de' => 'Braucht eine Abnahme.']);
    foreach ($rows as $id) {
        $other = FitmentTyreSize::query()->create(['fitment_id' => $id, 'width_mm' => $this->fx->size->widthMm + 40, 'aspect' => $this->fx->size->aspect + 30, 'diameter_in' => $this->fx->size->diameterIn, 'axle' => 'ALL']);
        DB::table('fitment_tyre_size_conditions')->insert(['fitment_tyre_size_id' => $other->id, 'code' => 'A11']);
    }
    CatalogueVersion::changed();
    $this->tyre = $this->fx->tyre(['load_index' => 120]);

    $this->step = fn (): array => collect($this->withCookies($this->fx->cookies())->get('/komplettraeder?groesse='.$this->fx->config->id)->assertOk()->viewData('page')['props']['config']['komplettrad']['tyres'] ?? [])->firstWhere('id', $this->tyre->id)['answer'];
    $this->buy = function (): array {
        $this->flushSession();
        $this->withCookies($this->fx->cookies())->from('/komplettraeder')->post('/warenkorb', ['kind' => 'WHEEL', 'wheelConfigId' => $this->fx->config->id, 'tyreVariantId' => $this->tyre->id, 'rdks' => 'nein', 'quantity' => 4])->assertSessionHasNoErrors();
        $line = collect($this->withCookies($this->fx->cookies())->get('/warenkorb')->viewData('page')['props']['lines'])->first();
        $this->withCookies($this->fx->cookies())->from('/kasse')->post('/kasse', ['email' => 'sa@beispiel.de', 'phone' => '', 'name' => 'Erika Mustermann', 'street' => 'Hauptstraße', 'houseNumber' => '12', 'zip' => '50667', 'city' => 'Köln', 'billingSame' => true, 'shipping' => 'standard', 'rdks' => 'nein'])->assertSessionHasNoErrors();
        $order = Order::query()->latest('id')->firstOrFail();

        return [$line, $order];
    };
    $this->frozen = static fn (Order $o): array => (array) OrderLineFitment::query()->whereIn('order_line_id', $o->lines()->pluck('id'))->firstOrFail()->verdict;
    $this->page = fn (Order $o): array => collect($this->get(URL::temporarySignedRoute('bestellung.show', now()->addDay(), ['order' => $o->public_id]))->assertOk()->viewData('page')['props']['lines'])->first();
});

it('says for the set only what the paper prints for its size — in the step, the basket, the order, its mail and the admin', function (): void {
    $answer = ($this->step)();
    expect($answer['standing'])->toBe('keine')
        ->and($answer['combination'])->toBe([]);

    [$line, $order] = ($this->buy)();
    $frozen = ($this->frozen)($order);

    // Less strict: no Abnahme for this set, so plainly „freigegeben“ — the order freezes it as said.
    expect($line['verdict']['status'])->toBe('PERMITTED')
        ->and($line['verdict']['conditions'])->not->toContain('Braucht eine Abnahme.')
        ->and($line['verdict']['sentence'])->toContain('Für dein Fahrzeug freigegeben.')
        ->and($frozen['status'])->toBe('PERMITTED')
        ->and(array_column($frozen['conditions'], 'code'))->not->toContain('A11')
        ->and(($this->page)($order)['verdict']['conditionGroups']['combination'])->not->toContain('Braucht eine Abnahme.')
        ->and(collect((new OrderConfirmationMail($order, null))->content()->with['lines'])->first()['verdict'])->toBe('Für dein Fahrzeug freigegeben.')
        ->and(collect(app(OrderDetail::class)->for($order)['lines'])->first()['snapshot']['conditionGroups']['combination'])->not->toContain('Braucht eine Abnahme.');
});

it('reads an order line frozen before D-523 as it was sold — with every Auflage of the row — and one frozen since as it is', function (): void {
    $verdict = app(FitmentResolver::class)->resolve($this->fx->vehicle->id, $this->fx->config->id);
    $key = $this->fx->size->key();
    // As OrderWriter froze a line before D-523: the row's whole answer, no `scoped`.
    $before = FitmentVerdict::fromArray($verdict->toArray());
    $since = FitmentVerdict::fromArray(ScopedAnswer::of($verdict, $key)->toArray());

    expect($verdict->status)->toBe(VerdictStatus::Conditional)
        ->and($before->scoped)->toBeFalse()
        ->and(SetAnswerFloor::frozenGroups($before, $key)['combination'])->toContain('Braucht eine Abnahme.')
        ->and($since->scoped)->toBeTrue()
        ->and(SetAnswerFloor::frozenGroups($since, $key)['combination'])->not->toContain('Braucht eine Abnahme.')
        ->and(SetAnswerFloor::frozenGroups($since, $key)['standing'])->toBe('keine');
});

it('fails closed: a size the answer does not name keeps every Auflage, and with no size chosen the answer is left as it is', function (): void {
    $verdict = app(FitmentResolver::class)->resolve($this->fx->vehicle->id, $this->fx->config->id);
    $unnamed = ScopedAnswer::of($verdict, '999/99R99');

    expect($verdict->status)->toBe(VerdictStatus::Conditional)
        ->and($unnamed->status)->toBe(VerdictStatus::Conditional)
        ->and(array_map(static fn ($c): string => $c->code, $unnamed->conditions))->toContain('A11')
        ->and(ScopedAnswer::of($verdict, null))->toBe($verdict);
});
