<?php

declare(strict_types=1);

use App\Models\AdminUser;
use App\Models\AuditLog;
use App\Models\Fitment;
use App\Models\Vehicle;
use App\Models\VehicleImport;
use App\Services\Admin\Approvals\FitmentRows;
use App\Services\Admin\Vehicles\VehicleCorrection;
use App\Services\Admin\Vehicles\VehicleImporter;
use Database\Seeders\AccessSeeder;
use Database\Seeders\ReferenceDataSeeder;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia;

/*
 * The client's list Admin 2.1, item 3, reopened 22.12.2026 (D-546): „Sometimes the imported data is not that good“ — every car
 * can be corrected, the ones from the vehicle list too. Each field changed is marked „manuell korrigiert“; the next import of
 * the list does not overwrite it silently but names the conflict, and the admin keeps the correction (the default) or takes
 * the file's value. Where a released Gutachten rests on the car, the page says which and how many of the shop's answers move,
 * and the save needs a reason, which the Protokoll keeps.
 */

beforeEach(function (): void {
    $this->seed(AccessSeeder::class);
    $this->seed(ReferenceDataSeeder::class);
});

function listAdmin(string $role = 'super-admin'): AdminUser
{
    return AdminUser::query()->where('email', $role.'@rimify.test')->firstOrFail();
}

/** The list's file, in the columns VehicleImportTest's file has; the car's speed may change. */
function listFile(string $speed = '225'): UploadedFile
{
    $header = ['HSN', 'TSN', 'Hersteller', 'Handelsname', 'Variante', 'Fahrzeugtyp', 'EG-Nummer', 'Leistung kW', 'Baubeginn', 'Bauende', 'Achslast vorn kg', 'Achslast hinten kg', 'Höchstgeschwindigkeit km/h'];
    $row = ['0005', 'ZA1', 'Testmarke', 'Modell', '2.0 Limousine', 'T1', 'e1*2007/46*0316*12', '110', '03.2015', '12.2019', '1.050', '1.120', $speed];

    return UploadedFile::fake()->createWithContent('fahrzeuge.csv', implode(';', $header)."\n".implode(';', $row)."\n");
}

/** A Probelauf through the page's own path: announced, sent in parts, marked complete (as VehicleImportTest does it). */
function listProbelauf(object $test, UploadedFile $file): VehicleImport
{
    $bytes = (string) file_get_contents((string) $file->getRealPath());
    $started = $test->actingAs(listAdmin(), 'admin')
        ->postJson('/admin/fahrzeuge/import/hochladen', ['name' => $file->getClientOriginalName(), 'size' => strlen($bytes), 'quelle' => 'import_kba'])
        ->assertCreated();
    $id = (int) $started->json('id');
    $part = (int) $started->json('part');

    for ($offset = 0; $offset < strlen($bytes); $offset += $part) {
        $test->actingAs(listAdmin(), 'admin')
            ->post('/admin/fahrzeuge/import/'.$id.'/teil', ['offset' => $offset, 'part' => UploadedFile::fake()->createWithContent('teil', substr($bytes, $offset, $part))], ['Accept' => 'application/json'])
            ->assertOk();
    }

    $test->actingAs(listAdmin(), 'admin')->postJson('/admin/fahrzeuge/import/'.$id.'/fertig')->assertOk();

    return VehicleImport::query()->findOrFail($id);
}

/** The list's one car, imported through the page's own path. */
function listedCar(object $test): Vehicle
{
    $test->actingAs(listAdmin(), 'admin')
        ->post('/admin/fahrzeuge/import/'.listProbelauf($test, listFile())->id.'/importieren')
        ->assertSessionHasNoErrors();

    return Vehicle::query()->sole();
}

/** @return array<string, string> */
function listForm(Vehicle $vehicle, array $changes = []): array
{
    return [...VehicleCorrection::form($vehicle), ...$changes];
}

it('corrects a car of the vehicle list in every field, a year alone where the month is not known, and marks each field „manuell korrigiert“ @admin-3', function (): void {
    $car = listedCar($this);

    $this->actingAs(listAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.kind', 'liste')
            ->where('identity.correctable', true)
            ->where('identity.removable', true)
            ->where('identity.locked', false)
            ->where('identity.corrected', [])
            ->where('identity.form.power_kw', '110'));

    $this->actingAs(listAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", listForm($car, ['power_kw' => '120', 'build_from' => '2014', 'model' => 'Modell S']))
        ->assertSessionHasNoErrors()
        ->assertSessionHas('toast', 'Angaben korrigiert.');

    $car->refresh();

    expect($car->power_kw)->toBe(120)
        ->and($car->model)->toBe('Modell S')
        // A year alone: the month stays unknown, never January (D-516).
        ->and($car->build_from_year)->toBe(2014)
        ->and($car->build_from_month)->toBeNull()
        ->and(array_keys((array) $car->corrections))->toContain('power_kw', 'model', 'build_from_year', 'build_from_month')
        ->and($car->corrections['power_kw']['list'])->toBe('110')
        ->and(VehicleCorrection::corrected($car))->toBe(['Handelsbezeichnung', 'Leistung', 'Bauzeitraum'])
        ->and(AuditLog::query()->where('description', 'vehicle.corrected')->sole()->properties['new']['power_kw'])->toBe(120);

    // Put back to what the list says, a field says what the list says again: its mark goes.
    $this->actingAs(listAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", listForm($car, ['model' => 'Modell']))
        ->assertSessionHasNoErrors();

    expect(VehicleCorrection::corrected($car->refresh()))->toBe(['Leistung', 'Bauzeitraum']);
});

it('keeps a correction when the same file comes again, names the conflict, and takes the file\'s value only when chosen @admin-3', function (): void {
    $car = listedCar($this);

    $this->actingAs(listAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", listForm($car, ['power_kw' => '120']))
        ->assertSessionHasNoErrors();

    // The same file again, its speed changed too: that changes; the corrected power is a conflict, never overwritten silently.
    $import = listProbelauf($this, listFile('230'));
    $entry = $import->planEntries()[0];

    expect($import->summary)->toMatchArray([VehicleImporter::UPDATE => 1, 'conflicts' => 1])
        ->and($entry['changes'])->toBe(['max_speed_kmh'])
        ->and($entry['conflicts'])->toEqual([['field' => 'power_kw', 'label' => 'Leistung', 'ours' => '120', 'theirs' => '110']])
        ->and($entry['takeImport'])->toBeFalse();

    $this->actingAs(listAdmin(), 'admin')->get('/admin/fahrzeuge/import/'.$import->id)
        ->assertInertia(fn (AssertableInertia $page) => $page->where('rows.0.conflicts.0.field', 'power_kw')->where('rows.0.takeImport', false));

    // Imported as it stands: the correction stays, the rest of the row is written.
    $this->actingAs(listAdmin(), 'admin')->post('/admin/fahrzeuge/import/'.$import->id.'/importieren', ['plan' => $import->plan_hash])->assertSessionHasNoErrors();

    expect($car->refresh()->power_kw)->toBe(120)
        ->and($car->max_speed_kmh)->toBe(230)
        ->and(VehicleCorrection::corrected($car))->toBe(['Leistung']);

    // The next file, the admin chooses its value: written, and the field is no longer marked.
    $next = listProbelauf($this, listFile('230'));

    expect($next->summary)->toMatchArray([VehicleImporter::UNCHANGED => 1, 'conflicts' => 1]);

    $this->actingAs(listAdmin(), 'admin')->from('/admin/fahrzeuge/import/'.$next->id)
        ->post('/admin/fahrzeuge/import/'.$next->id.'/konflikt', ['line' => 2, 'take' => true])
        ->assertSessionHasNoErrors()
        ->assertSessionHas('toast', 'Zeile 2: Der Import übernimmt den Wert aus der Datei.');

    $next->refresh();

    // The choice is part of the plan: a page opened before it is told to reload.
    $this->actingAs(listAdmin(), 'admin')->post('/admin/fahrzeuge/import/'.$next->id.'/importieren', ['plan' => $import->plan_hash])->assertSessionHasErrors('import');
    $this->actingAs(listAdmin(), 'admin')->post('/admin/fahrzeuge/import/'.$next->id.'/importieren', ['plan' => $next->plan_hash])->assertSessionHasNoErrors();

    expect($car->refresh()->power_kw)->toBe(110)
        ->and($car->corrections)->toBeNull()
        ->and(VehicleCorrection::corrected($car))->toBe([]);
});

it('takes a choice only on a row with a conflict, only in a Probelauf, and only from who may import (R-11) @admin-3', function (): void {
    $car = listedCar($this);
    $this->actingAs(listAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", listForm($car, ['power_kw' => '120']))->assertSessionHasNoErrors();
    $import = listProbelauf($this, listFile());

    $this->actingAs(listAdmin(), 'admin')->from('/admin/fahrzeuge/import/'.$import->id)
        ->post('/admin/fahrzeuge/import/'.$import->id.'/konflikt', ['line' => 3, 'take' => true])
        ->assertSessionHasErrors(['import' => 'In dieser Zeile gibt es keinen Konflikt mit einer Korrektur.']);

    $this->actingAs(listAdmin('catalogue-manager'), 'admin')
        ->post('/admin/fahrzeuge/import/'.$import->id.'/konflikt', ['line' => 2, 'take' => true])
        ->assertForbidden();

    $import->forceFill(['status' => VehicleImport::APPLIED])->save();

    $this->actingAs(listAdmin(), 'admin')->from('/admin/fahrzeuge/import/'.$import->id)
        ->post('/admin/fahrzeuge/import/'.$import->id.'/konflikt', ['line' => 2, 'take' => true])
        ->assertSessionHasErrors(['import' => 'Die Wahl geht nur im Probelauf, vor dem Import.']);

    expect($import->lines()->where('line', 2)->value('take_import'))->toBeFalsy();
});

it('says which Gutachten rests on a car and how many answers a correction moves, and saves it only with a reason the Protokoll keeps @admin-3', function (): void {
    $car = listedCar($this);
    $fitment = Fitment::factory()->create(['vehicle_id' => $car->id, 'status' => 'published']);
    $label = FitmentRows::label($fitment->approvalDocument()->firstOrFail());

    $this->actingAs(listAdmin(), 'admin')->get("/admin/fahrzeuge/{$car->id}")
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('identity.correctable', true)
            ->where('identity.locked', true)
            ->where('identity.removable', false)
            ->where('identity.lockLine', 'Dieses Fahrzeug steht im Gutachten '.$label.'. Eine Korrektur ändert die Antworten im Shop – vor dem Speichern siehst du, wie viele, und gibst einen kurzen Grund an.'));

    // Before the save: the Gutachten and the count of the shop's answers that differ — nothing written.
    $folgen = $this->actingAs(listAdmin(), 'admin')
        ->postJson("/admin/fahrzeuge/{$car->id}/angaben/folgen", listForm($car, ['build_from' => '2016']))
        ->assertOk()
        ->assertJsonPath('documents.0.label', $label)
        ->assertJsonPath('needsReason', true)
        ->assertJsonPath('orders', 0);

    expect($folgen->json('pairs'))->toBe(1)
        ->and($folgen->json('answers'))->toBeInt()
        ->and($car->refresh()->build_from_year)->toBe(2015);

    // A save without a reason is refused, and nothing changes.
    $this->actingAs(listAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", listForm($car, ['power_kw' => '120']))
        ->assertSessionHasErrors('reason');

    expect($car->refresh()->power_kw)->toBe(110);

    $this->actingAs(listAdmin(), 'admin')->from("/admin/fahrzeuge/{$car->id}")
        ->put("/admin/fahrzeuge/{$car->id}/angaben", listForm($car, ['power_kw' => '120', 'reason' => 'Leistung laut Zulassungsbescheinigung des Kunden']))
        ->assertSessionHasNoErrors();

    $entry = AuditLog::query()->where('description', 'vehicle.corrected')->sole();

    expect($car->refresh()->power_kw)->toBe(120)
        ->and($entry->properties['reason'])->toBe('Leistung laut Zulassungsbescheinigung des Kunden')
        ->and($entry->properties['documents'])->toBe([$label])
        ->and($entry->properties['answers_changed'])->toBeInt();

    // The impact check is asked of the same right as the save (R-11).
    $this->actingAs(listAdmin('catalogue-manager'), 'admin')
        ->postJson("/admin/fahrzeuge/{$car->id}/angaben/folgen", listForm($car))
        ->assertForbidden();
});

it('counts the answers a correction moves: a build period the Gutachten does not cover changes the car\'s answer @admin-3', function (): void {
    $car = listedCar($this);
    // The Gutachten's row covers the cars built 2015 to 2019 — the list's car, 03.2015 to 12.2019.
    Fitment::factory()->create(['vehicle_id' => $car->id, 'status' => 'published', 'build_from' => '2015-01-01', 'build_to' => '2019-12-31']);
    $impact = fn (array $changes) => $this->actingAs(listAdmin(), 'admin')->postJson("/admin/fahrzeuge/{$car->id}/angaben/folgen", listForm($car, $changes))->assertOk()->json();

    expect($impact([])['answers'])->toBe(0)
        // Another name moves no answer; a period the row does not cover moves the car's one answer.
        ->and($impact(['model' => 'Modell S'])['answers'])->toBe(0)
        ->and($impact(['build_from' => '2021', 'build_to' => '2022'])['answers'])->toBe(1)
        ->and($car->refresh()->build_from_year)->toBe(2015);
});
