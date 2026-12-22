<?php

declare(strict_types=1);

use App\Services\Reset\SchemaFingerprint;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\Support\ResetFixture;

/*
 * D-546: the fields a person corrected („manuell korrigiert“) on the car and on the import's work table, and on an import row
 * the conflicts with them and the admin's choice. Nullable columns added at the end, a car's other columns untouched; down
 * drops them; the round trip leaves the schema as it was. In a database of its own.
 */

function vehicleCorrectionsMigration(): Migration
{
    return require database_path('migrations/2026_12_22_000100_vehicle_corrections.php');
}

beforeEach(function (): void {
    $this->scratch = ResetFixture::scratch();
});

afterEach(function (): void {
    DB::setDefaultConnection('mysql');
    $this->scratch->drop();
});

it('adds the marks empty to a car already there, its other columns as they were', function (): void {
    $migration = vehicleCorrectionsMigration();
    $migration->down();

    $id = DB::table('vehicles')->insertGetId(['make' => 'Prüfmarke', 'model' => 'Alt', 'variant' => 'Alt 1', 'hsn' => '9990', 'tsn' => 'A01', 'source' => 'import_kba', 'source_vehicle_id' => 990001, 'raw' => '{}',
        'build_from' => '2015-03-01', 'build_to' => '2019-12-31', 'power_kw' => 110, 'needs_review' => true, 'created_at' => now(), 'updated_at' => now()]);

    $migration->up();

    $car = DB::table('vehicles')->where('id', $id)->first();

    expect($car->corrections)->toBeNull()
        ->and((int) $car->power_kw)->toBe(110)
        ->and(Schema::hasColumns('vehicle_import_rows', ['conflicts', 'take_import']))->toBeTrue()
        ->and(Schema::hasColumn('vehicle_import_stage', 'corrections'))->toBeTrue();
});

it('goes down and up again: the schema as before', function (): void {
    $before = SchemaFingerprint::of(DB::connection());
    $migration = vehicleCorrectionsMigration();

    $migration->down();

    expect(Schema::hasColumn('vehicles', 'corrections'))->toBeFalse()
        ->and(Schema::hasColumn('vehicle_import_stage', 'corrections'))->toBeFalse()
        ->and(Schema::hasColumn('vehicle_import_rows', 'take_import'))->toBeFalse();

    $migration->up();

    expect(SchemaFingerprint::of(DB::connection()))->toBe($before);
});
