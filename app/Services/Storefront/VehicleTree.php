<?php

declare(strict_types=1);

namespace App\Services\Storefront;

use App\Support\CatalogueVersion;
use App\Support\GermanFormat;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * The make → model → variant tree the selector drills through.
 *
 * Soft-deleted vehicles are excluded at every level: a make whose last model was removed by an
 * import must stop appearing, or the customer taps into an empty list and concludes the site does
 * not know their car (R-04 keeps the rows for the orders that reference them, not for the picker).
 *
 * Cached under the catalogue's version (CatalogueVersion, D-294): a vehicle written — imported, entered by hand, merged —
 * stands in the tree at once, not when the quarter of an hour runs out.
 */
final readonly class VehicleTree
{
    private const TTL = 900;

    /** What a car's line is drawn from (`card`). */
    public const COLUMNS = [
        'id', 'variant', 'type_designation', 'hsn', 'tsn', 'vsn', 'source_vehicle_id',
        'build_from', 'build_to', 'build_from_year', 'build_from_month', 'build_to_year', 'build_to_month',
        'power_kw', 'power_ps', 'body_form', 'body_form_raw', 'needs_review', 'eg_nummer_raw',
    ];

    /**
     * @return list<array{make: string, models: int}>
     */
    public function makes(): array
    {
        /** @var list<array{make: string, models: int}> $makes */
        $makes = Cache::remember(CatalogueVersion::key('vehicle-tree.makes'), self::TTL, function (): array {
            $rows = DB::table('vehicles')
                ->whereNull('deleted_at')
                ->groupBy('make')
                ->orderBy('make')
                ->get(['make', DB::raw('COUNT(DISTINCT model) as models')]);

            $out = [];

            foreach ($rows as $row) {
                $out[] = ['make' => (string) $row->make, 'models' => (int) $row->models];
            }

            return $out;
        });

        return $makes;
    }

    /**
     * @return list<array{model: string, variants: int}>
     */
    public function models(string $make): array
    {
        $rows = DB::table('vehicles')
            ->whereNull('deleted_at')
            ->where('make', $make)
            ->groupBy('model')
            ->orderBy('model')
            ->get(['model', DB::raw('COUNT(*) as variants')]);

        $out = [];

        foreach ($rows as $row) {
            $out[] = ['model' => (string) $row->model, 'variants' => (int) $row->variants];
        }

        return $out;
    }

    /**
     * The variants of one model, each labelled with its build window.
     *
     * The build window is on the label because it is frequently the only thing distinguishing two
     * otherwise identical rows — and it is exactly the field whose axle loads and top speed differ,
     * which is to say the field that decides the legal answer.
     *
     * @return list<array<string, mixed>>
     */
    public function variants(string $make, string $model): array
    {
        $rows = DB::table('vehicles')
            ->whereNull('deleted_at')
            ->where('make', $make)
            ->where('model', $model)
            // Name, then build start, then power (the client's message of 26.11.2026, D-519).
            ->orderBy('variant')
            ->orderByRaw('build_from IS NULL, build_from')
            ->orderBy('power_kw')
            ->orderBy('id')
            ->get(self::COLUMNS);

        return array_values(array_map(self::card(...), $rows->all()));
    }

    /**
     * One car's line, as the selector draws it — in the tree under its model, and among the search's hits (D-531).
     *
     * @return array<string, mixed>
     */
    public static function card(object $row): array
    {
        return [
            'id' => (int) $row->id,
            'variant' => (string) $row->variant,
            'typeDesignation' => $row->type_designation,
            'keyNumbers' => GermanFormat::keyNumbers((string) $row->hsn, (string) $row->tsn),
            'hsn' => (string) $row->hsn,
            'tsn' => (string) $row->tsn,
            'vsn' => $row->vsn,
            // As the record states it (D-516): `12/1999 – 01/2004`, `1999 – 2004`, `seit 2020`.
            'buildWindow' => GermanFormat::vehiclePeriod($row),
            // Whether the window above says anything: beside a Feld K line an unknown one is left out.
            'buildKnown' => $row->build_from !== null || $row->build_to !== null,
            'powerKw' => $row->power_kw === null ? null : (int) $row->power_kw,
            'powerPs' => $row->power_ps === null ? null : (int) $row->power_ps,
            'bodyForm' => $row->body_form,
            // The selector's grouping (D-519): the dataset's own form name, as written; else the shop's own word.
            'form' => $row->body_form_raw ?? $row->body_form,
            // The dataset's own number: shown, small, only where two records would otherwise read the same (D-517).
            'number' => $row->source_vehicle_id === null ? null : (int) $row->source_vehicle_id,
            // Shown, not hidden: the customer is told plainly that this row is incomplete,
            // rather than being given a confident answer derived from missing data (R-03).
            'needsReview' => (bool) $row->needs_review,
            // A car known only from a Gutachten has no key numbers and no build window yet; a document
            // may split it at an extension of its EG type approval, and the halves carry different
            // rows — different bolt sets. Feld K is then the one thing that tells them apart.
            'approval' => $row->hsn === null ? GermanFormat::egRange($row->eg_nummer_raw) : null,
            // The range alone, for the phone's select, where the whole line does not fit.
            'approvalShort' => $row->hsn === null ? GermanFormat::egRange($row->eg_nummer_raw, short: true) : null,
        ];
    }
}
