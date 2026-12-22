<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Every car can be corrected, the ones from the vehicle list too (the client's list Admin 2.1, item 3, reopened 22.12.2026;
 * D-546):
 *
 *   - `vehicles.corrections`: the fields a person corrected — „manuell korrigiert“ —, each with what the list said before,
 *     when, and who. The next import does not overwrite them silently: where the file says otherwise, its Probelauf names the
 *     conflict. The import's work table holds the same column, as it holds every column of a car (VehicleImportStageTest).
 *   - `vehicle_import_rows.conflicts`: for a row, the corrected fields the file says otherwise, with both values; and
 *     `take_import`: the admin's choice for that row — false („Korrektur behalten“, the default) or true („Importwert
 *     übernehmen“).
 *
 * Nullable columns added at the end: no row is rewritten, on either engine. Down drops them.
 */
return new class extends Migration
{
    public function up(): void
    {
        // On the work table in the car's place — after the car's last column, before the table's own three —, so a work table
        // made again `LIKE vehicles` is the same table (VehicleImportStageMigrationTest).
        $last = (string) last(Schema::getColumnListing('vehicles'));

        foreach (['vehicles' => null, 'vehicle_import_stage' => $last] as $table => $after) {
            Schema::table($table, function (Blueprint $t) use ($after): void {
                $column = $t->json('corrections')->nullable()->comment('Manuell korrigierte Felder: Spalte → {list, at, by}');

                if ($after !== null) {
                    $column->after($after);
                }
            });
        }

        Schema::table('vehicle_import_rows', function (Blueprint $t): void {
            $t->json('conflicts')->nullable()->comment('Manuell korrigierte Felder, die die Datei anders nennt');
            $t->boolean('take_import')->default(false)->comment('false: Korrektur behalten · true: Importwert übernehmen');
        });
    }

    public function down(): void
    {
        Schema::table('vehicle_import_rows', function (Blueprint $t): void {
            $t->dropColumn(['conflicts', 'take_import']);
        });

        foreach (['vehicles', 'vehicle_import_stage'] as $table) {
            Schema::table($table, function (Blueprint $t): void {
                $t->dropColumn('corrections');
            });
        }
    }
};
