<?php

declare(strict_types=1);

use App\Models\AdminUser;
use App\Models\ApprovalDocument;
use App\Models\AuditLog;
use App\Models\DocumentCarEntry;
use App\Models\Fitment;
use App\Models\Order;
use App\Models\Vehicle;
use App\Models\WheelConfig;
use App\Services\Admin\Approvals\Entry\EntryView;
use App\Services\Admin\Approvals\FitmentRows;
use App\Services\Admin\Vehicles\VehicleCorrection;
use App\Support\EditStamp;
use Database\Seeders\AccessSeeder;
use Database\Seeders\ReferenceDataSeeder;
use Inertia\Testing\AssertableInertia;
use Tests\Support\Gutachten\EntryDriver;

/*
 * The admin audit's F-17 and the client's list Admin 2.1, item 3 (B3, D-537; every car since D-546): a car is corrected in
 * place and removed softly (R-04) while nothing rests on it. Once a released Gutachten or an order rests on it, it stays, and
 * a correction needs a reason the Protokoll keeps (FahrzeugListeKorrekturTest has the count of answers it moves). A draft
 * that names the car does not lock it, but the car is taken out of the draft before it can go.
 */

beforeEach(function (): void {
    $this->seed(AccessSeeder::class);
    $this->seed(ReferenceDataSeeder::class);
});

function correctionAdmin(string $role = 'super-admin'): AdminUser
{
    return AdminUser::query()->where('email', $role.'@rimify.test')->firstOrFail();
}

/** A car typed by hand, with a typo in its make and its power. */
function typedCar(array $overrides = []): Vehicle
{
    test()->actingAs(correctionAdmin(), 'admin')->post('/admin/fahrzeuge', [
        'make' => 'Prüfwrek', 'model' => 'Größe Eins', 'variant' => '1.6 Limousine', 'type_designation' => 'PW1',
        'hsn' => '0005', 'tsn' => 'ZZ8', 'eg_number' => 'e1*2007/46*0999*02', 'power_kw' => '900', 'build_from' => '03.2019',
        'build_to' => '', 'body_form' => '', 'drive_axle' => '', 'axle_load_front_kg' => '980', 'axle_load_rear_kg' => '1.150', 'max_speed_kmh' => '200',
        ...$overrides,
    ])->assertSessionHasNoErrors();

    return Vehicle::query()->latest('id')->firstOrFail();
}

/** @return array<string, string> */
function correctedForm(Vehicle $vehicle, array $changes = []): array
{
    return [...VehicleCorrection::form($vehicle), ...$changes];
}

it('corrects a car typed by hand that nothing refers to, and writes old and new to the Protokoll', function (): void {
    $car = typedCar();

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.correctable', true)
            ->where('identity.why', null)
            ->where('identity.form.make', 'Prüfwrek')
            ->where('identity.form.build_from', '03.2019')
            ->has('bodyForms')->has('drives'));

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", correctedForm($car, ['make' => 'Prüfwerk', 'power_kw' => '90']))
        ->assertSessionHasNoErrors()
        ->assertSessionHas('toast', 'Angaben korrigiert.');

    $car->refresh();
    $entry = AuditLog::query()->where('description', 'vehicle.corrected')->sole();

    expect($car->make)->toBe('Prüfwerk')
        ->and($car->power_kw)->toBe(90)
        // The figures for the tyres are the other form's: untouched.
        ->and($car->axle_load_front_kg)->toBe(980)
        ->and($entry->properties['old']['make'])->toBe('Prüfwrek')
        ->and($entry->properties['new']['power_kw'])->toBe(90);
});

it('corrects a car a released Gutachten names only with a reason, says which Gutachten, and never removes it (D-546)', function (): void {
    $car = typedCar();
    $fitment = Fitment::factory()->create(['vehicle_id' => $car->id]);
    $document = ApprovalDocument::query()->findOrFail($fitment->approval_document_id);
    $label = FitmentRows::label($document);

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.correctable', true)
            ->where('identity.locked', true)
            ->where('identity.removable', false)
            ->where('identity.documents.0.href', '/admin/gutachten/'.$document->id)
            ->where('identity.removeWhy', 'Dieses Fahrzeug steht im Gutachten '.$label.'. Es lässt sich deshalb nicht entfernen.')
            ->where('identity.lockLine', 'Dieses Fahrzeug steht im Gutachten '.$label.'. Eine Korrektur ändert die Antworten im Shop – vor dem Speichern siehst du, wie viele, und gibst einen kurzen Grund an.'));

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", correctedForm($car, ['make' => 'Prüfwerk']))
        ->assertSessionHasErrors('reason');

    expect($car->refresh()->make)->toBe('Prüfwrek');

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", correctedForm($car, ['make' => 'Prüfwerk', 'reason' => 'Tippfehler im Hersteller']))
        ->assertSessionHasNoErrors();

    expect($car->refresh()->make)->toBe('Prüfwerk');
});

it('corrects and removes a car from the vehicle list or the development data too, while nothing rests on it (D-546)', function (): void {
    $imported = Vehicle::factory()->create(['source' => 'import_kba']);

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$imported->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.correctable', true)
            ->where('identity.kind', 'liste')
            ->where('identity.removable', true)
            ->where('identity.why', null));

    $development = Vehicle::factory()->create(['source' => 'entwicklung']);

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$development->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.kind', 'entwicklung')
            ->where('identity.correctable', true));

    // Soft (R-04): the row stays, out of the shop's selection and the list.
    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$imported->id}")
        ->delete("/admin/fahrzeuge/{$imported->id}")
        ->assertSessionHasNoErrors();

    expect(Vehicle::withTrashed()->findOrFail($imported->id)->trashed())->toBeTrue();
});

it('refuses a correction that would make the car another one\'s twin, and a save from a page opened before the last', function (): void {
    $first = typedCar(['variant' => '2.0 Limousine', 'tsn' => 'ZZ9']);
    $second = typedCar();

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$second->id}")
        ->put("/admin/fahrzeuge/{$second->id}/angaben", correctedForm($second, ['variant' => '2.0 Limousine', 'tsn' => 'ZZ9']))
        ->assertSessionHasErrors('variant');

    // Keeping its own key is no twin.
    $stale = EditStamp::of(VehicleCorrection::state($second->id));
    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$second->id}")
        ->put("/admin/fahrzeuge/{$second->id}/angaben", correctedForm($second, ['model' => 'Größe Zwei']))
        ->assertSessionHasNoErrors();

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$second->id}")->withHeader(EditStamp::HEADER, $stale)
        ->put("/admin/fahrzeuge/{$second->id}/angaben", correctedForm($second->refresh(), ['model' => 'Größe Drei']))
        ->assertSessionHasErrors(['_stamp' => EditStamp::MESSAGE]);

    expect($second->refresh()->model)->toBe('Größe Zwei')->and($first->refresh()->variant)->toBe('2.0 Limousine');
});

it('is refused on the server to a role that may not change vehicles (R-11)', function (): void {
    $car = typedCar();

    $this->actingAs(correctionAdmin('content-editor'), 'admin')
        ->put("/admin/fahrzeuge/{$car->id}/angaben", correctedForm($car, ['make' => 'Prüfwerk']))
        ->assertForbidden();

    expect($car->refresh()->make)->toBe('Prüfwrek');
});

it('does not lock a car a draft names, and lists the draft to take it out of before it can go', function (): void {
    $car = typedCar();
    $draft = ApprovalDocument::factory()->draft()->create();
    Fitment::factory()->draft()->create(['vehicle_id' => $car->id, 'approval_document_id' => $draft->id]);
    $label = FitmentRows::label($draft);

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.correctable', true)
            ->where('identity.removable', false)
            ->where('identity.removeWhy', 'Das Fahrzeug steht noch im Entwurf '.$label.'. Nimm es dort zuerst heraus – dann lässt es sich entfernen.')
            ->where('identity.drafts.0.href', '/admin/gutachten/'.$draft->id));

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", correctedForm($car, ['make' => 'Prüfwerk']))
        ->assertSessionHasNoErrors();

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->delete("/admin/fahrzeuge/{$car->id}")
        ->assertSessionHasErrors('_vehicle');

    expect($car->refresh()->make)->toBe('Prüfwerk')->and($car->trashed())->toBeFalse();
});

it('asks a reason for correcting a car an order rests on, keeps the order as sold, and never removes the car', function (): void {
    $car = typedCar();
    Order::factory()->create(['vehicle_id' => $car->id]);

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.correctable', true)
            ->where('identity.locked', true)
            ->where('identity.removable', false)
            ->where('identity.documents', [])
            ->where('identity.lockLine', 'Dieses Fahrzeug steht in einer Bestellung. Eine Korrektur ändert die Antworten im Shop – vor dem Speichern siehst du, wie viele, und gibst einen kurzen Grund an. Bestellungen behalten die Angaben vom Kauf.'));

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", correctedForm($car, ['make' => 'Prüfwerk']))
        ->assertSessionHasErrors('reason');
    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->delete("/admin/fahrzeuge/{$car->id}")
        ->assertSessionHasErrors(['_vehicle' => 'Dieses Fahrzeug steht in einer Bestellung. Es lässt sich deshalb nicht entfernen.']);

    expect($car->refresh()->make)->toBe('Prüfwrek')->and($car->trashed())->toBeFalse();
});

it('keeps a car a superseded Gutachten names locked too: what rested on it stays explainable', function (): void {
    $car = typedCar();
    Fitment::factory()->retired()->create(['vehicle_id' => $car->id, 'approval_document_id' => ApprovalDocument::factory()->superseded()->create()->id]);

    expect(VehicleCorrection::lock($car))->not->toBeNull()
        ->and(VehicleCorrection::removal($car))->toStartWith('Dieses Fahrzeug steht im Gutachten ');
});

it('names a Gutachten once however many of its Fassungen name the car, and links the released one (D-540)', function (): void {
    // The preview's car 156: nineteen Fassungen of one ABE, each named — „ABE 53841, ABE 53841, … und ABE 53841“.
    $car = typedCar();
    $first = ApprovalDocument::factory()->superseded()->create(['report_number' => 'TG-1111-11-1111']);
    $second = ApprovalDocument::factory()->superseded()->create(['report_number' => 'TG-1111-11-1111', 'revision' => 2, 'supersedes_id' => $first->id]);
    $released = ApprovalDocument::factory()->create(['report_number' => 'TG-1111-11-1111', 'revision' => 3, 'supersedes_id' => $second->id]);
    $other = ApprovalDocument::factory()->superseded()->create(['report_number' => 'TG-2222-22-2222']);
    $newest = ApprovalDocument::factory()->withdrawn()->create(['report_number' => 'TG-2222-22-2222', 'revision' => 2, 'supersedes_id' => $other->id]);
    foreach ([$first, $second, $other, $newest] as $document) {
        Fitment::factory()->retired()->create(['vehicle_id' => $car->id, 'approval_document_id' => $document->id]);
    }
    Fitment::factory()->create(['vehicle_id' => $car->id, 'approval_document_id' => $released->id]);

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.documents', [
                ['id' => $released->id, 'label' => FitmentRows::label($released), 'href' => '/admin/gutachten/'.$released->id],
                ['id' => $newest->id, 'label' => FitmentRows::label($newest), 'href' => '/admin/gutachten/'.$newest->id],
            ])
            ->where('identity.lockLine', fn (string $why): bool => str_starts_with($why, 'Dieses Fahrzeug steht in den Gutachten '.FitmentRows::label($released).' und '.FitmentRows::label($newest).'. ')));
});

it('names each draft once, and says „in den Entwürfen“ where there are more (D-540)', function (): void {
    $car = typedCar();
    $drafts = [
        ApprovalDocument::factory()->draft()->create(['report_number' => 'TG-3333-33-3333']),
        ApprovalDocument::factory()->draft()->create(['report_number' => 'TG-3333-33-3333']),
        ApprovalDocument::factory()->draft()->create(['report_number' => 'TG-4444-44-4444']),
    ];
    foreach ($drafts as $draft) {
        Fitment::factory()->draft()->create(['vehicle_id' => $car->id, 'approval_document_id' => $draft->id]);
    }

    expect(VehicleCorrection::removal($car))
        ->toBe('Das Fahrzeug steht noch in den Entwürfen '.FitmentRows::label($drafts[0]).' und '.FitmentRows::label($drafts[2]).'. Nimm es dort zuerst heraus – dann lässt es sich entfernen.')
        // Every draft is one to open: the links stay one per draft.
        ->and(array_column(VehicleCorrection::drafts($car), 'id'))->toBe(array_map(static fn (ApprovalDocument $d): int => (int) $d->id, $drafts));
});

it('removes a car typed by hand that nothing rests on: softly (R-04), with one Protokoll entry, out of the list and the shop', function (): void {
    $car = typedCar();
    $before = Vehicle::withTrashed()->count();

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page->where('identity.removable', true)->where('identity.removeWhy', null)->where('can.remove', true));

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->delete("/admin/fahrzeuge/{$car->id}")
        ->assertRedirect('/admin/fahrzeuge')
        ->assertSessionHas('toast', 'Prüfwrek Größe Eins 1.6 Limousine entfernt.');

    $entry = AuditLog::query()->where('description', 'vehicle.removed')->sole();

    expect(Vehicle::withTrashed()->count())->toBe($before)
        ->and(Vehicle::withTrashed()->findOrFail($car->id)->trashed())->toBeTrue()
        ->and(Vehicle::query()->find($car->id))->toBeNull()
        ->and($entry->properties['source'])->toBe('manuell_geprueft')
        ->and($entry->subject_id)->toBe($car->id);

    $this->actingAs(correctionAdmin(), 'admin')->get('/admin/fahrzeuge?q=Prüfwrek')
        ->assertInertia(fn (AssertableInertia $page) => $page->where('pagination.total', 0));
    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")->assertNotFound();
});

it('corrects and removes a car typed from a Gutachten draft: what the document names and the page, never key numbers', function (): void {
    $draft = ApprovalDocument::factory()->draft()->create(['page_count' => 12]);
    $this->actingAs(correctionAdmin(), 'admin')->postJson("/admin/gutachten/{$draft->id}/fahrzeuge", [
        'make' => 'BMW', 'model' => '3er-Reihe', 'variant' => '', 'type_designation' => '3C', 'eg_number' => 'e1*2001/116*0447*11',
        'body_form' => '', 'drive_axle' => '', 'source_page' => 3,
    ])->assertCreated();
    $car = Vehicle::query()->latest('id')->firstOrFail();

    $this->actingAs(correctionAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.kind', 'gutachten')
            ->where('identity.correctable', true)
            ->where('identity.form.type_designation', '3C')
            ->where('identity.form.source_page', '3'));

    $form = ['make' => 'BMW', 'model' => '3er Reihe', 'variant' => '', 'type_designation' => '3CX', 'eg_number' => 'e1*2001/116*0447*12', 'body_form' => '', 'drive_axle' => '', 'source_page' => '4', 'hsn' => '0005', 'tsn' => 'ABC'];
    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", [...$form, 'source_page' => '13'])
        ->assertSessionHasErrors(['source_page' => 'Das Gutachten hat nur 12 Seiten.']);
    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", $form)
        ->assertSessionHasNoErrors()->assertSessionHas('toast', 'Angaben korrigiert.');

    $car->refresh();

    expect($car->model)->toBe('3er Reihe')
        ->and($car->type_designation)->toBe('3CX')
        ->and($car->source_page)->toBe(4)
        // No key numbers from a form for a car no Gutachten gives them to.
        ->and($car->hsn)->toBeNull()->and($car->tsn)->toBeNull()
        ->and(AuditLog::query()->where('description', 'vehicle.corrected')->sole()->properties['new']['type_designation'])->toBe('3CX');

    $this->actingAs(correctionAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->delete("/admin/fahrzeuge/{$car->id}")
        ->assertRedirect('/admin/fahrzeuge');

    expect($car->refresh()->trashed())->toBeTrue();
});

it('refuses removal on the server to a role that may not change vehicles (R-11), and writes the denial', function (): void {
    $car = typedCar();

    $this->actingAs(correctionAdmin('catalogue-manager'), 'admin')
        ->delete("/admin/fahrzeuge/{$car->id}")
        ->assertForbidden();

    expect($car->refresh()->trashed())->toBeFalse()
        ->and(AuditLog::query()->where('description', 'permission.denied')->exists())->toBeTrue();
});

it('links a car a person added from the draft\'s Erfassung to its page, and keeps it until it is taken out there', function (): void {
    $car = typedCar();
    $listed = Vehicle::factory()->create(['source' => 'import_kba']);
    $draft = ApprovalDocument::factory()->draft()->create();
    $wheel = WheelConfig::factory()->create();
    EntryDriver::car($this, correctionAdmin(), $draft->id, $car->id, $wheel->id);
    EntryDriver::car($this, correctionAdmin(), $draft->id, $listed->id, $wheel->id);

    $cars = collect(app(EntryView::class)->of($draft->fresh())['cars'])->keyBy('vehicleId');

    expect($cars[$car->id]['added'])->toBeTrue()
        ->and($cars[$listed->id]['added'])->toBeFalse()
        ->and(VehicleCorrection::removal($car))->toBe('Das Fahrzeug steht noch im Entwurf '.FitmentRows::label($draft).'. Nimm es dort zuerst heraus – dann lässt es sich entfernen.')
        ->and(VehicleCorrection::refusal($car))->toBeNull();

    // Taken out of the draft, it may go.
    $entry = DocumentCarEntry::query()->where('approval_document_id', $draft->id)->where('vehicle_id', $car->id)->firstOrFail();
    $this->actingAs(correctionAdmin(), 'admin')->deleteJson("/admin/gutachten/{$draft->id}/erfassung/fahrzeuge/{$entry->id}")->assertOk();

    expect(VehicleCorrection::removal($car->refresh()))->toBeNull();
});
