<?php

declare(strict_types=1);

namespace App\Services\Storefront;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/**
 * The vehicle selector's search (the client's list „Storefront 2.1“, #15, D-531): one box that finds a car by what the
 * vehicle list holds — Hersteller, Modell, Form, Typ, Name, HSN and TSN —, ignoring case and spaces. „E36“ stands in
 * the list's Typ (`3/C (E36)`) and in its names, never in the model: a search over make and model alone never found it.
 *
 * The whole query is tried first, with its spaces taken out („E 36“ → `e36`, „0005 683“ → `0005683`); only where that
 * finds nothing does every word count on its own („3er e36“, „316i e36“) — so a space never widens a search that has
 * hits („E 36“ is not „e“ and „36“ anywhere). The browser applies the same rule to the cars of a model it already holds
 * (`lib/vehicleSearch.ts`).
 *
 * What comes back is sized for a list a person reads: up to {@see CARS} hits, the cars themselves; above that, where
 * they stand — Marke, Modell, Form and Typ with a count —, so the next tap narrows instead of scrolling.
 */
final readonly class VehicleSearch
{
    /** Up to this many hits, the cars themselves. */
    public const CARS = 60;

    /** Above it, at most this many places they stand in. */
    public const GROUPS = 30;

    /**
     * What a row is searched by: the list's fields, lower case, without spaces, a bar between two fields — so a match
     * across the border of two fields needs the words on their own. HSN and TSN also stand together, with and without
     * the slash, as they are read off the papers.
     */
    private const HAYSTACK = "LOWER(REPLACE(CONCAT_WS('|', make, model, COALESCE(body_form_raw, body_form), type_designation, variant, hsn, tsn, CONCAT(hsn, tsn), CONCAT(hsn, '/', tsn)), ' ', ''))";

    private const FORM = 'COALESCE(body_form_raw, body_form)';

    /**
     * @return array{total: int, cars: list<array<string, mixed>>, groups: list<array{make: string, model: string, form: string|null, type: string|null, count: int}>, moreGroups: bool}
     */
    public function find(string $query, ?string $make = null, ?string $model = null): array
    {
        $words = self::words($query);
        $none = ['total' => 0, 'cars' => [], 'groups' => [], 'moreGroups' => false];
        $whole = implode('', $words);

        // One letter matches half the list: nothing is searched for below two.
        if (mb_strlen($whole) < 2) {
            return $none;
        }

        // The whole query first; every word on its own only where the whole finds nothing.
        $needles = [$whole];
        $total = (int) $this->matching($needles, $make, $model)->count();

        if ($total === 0 && count($words) > 1) {
            $needles = $words;
            $total = (int) $this->matching($needles, $make, $model)->count();
        }

        if ($total === 0) {
            return $none;
        }

        if ($total <= self::CARS) {
            $rows = $this->matching($needles, $make, $model)
                // Marke › Modell › Form › Typ › Name, as the tree stands (the client's order); then as the tree sorts a name.
                ->orderBy('make')
                ->orderBy('model')
                ->orderByRaw(self::FORM.' IS NULL, '.self::FORM)
                ->orderByRaw('type_designation IS NULL, type_designation')
                ->orderBy('variant')
                ->orderByRaw('build_from IS NULL, build_from')
                ->orderBy('power_kw')
                ->orderBy('id')
                ->get([...VehicleTree::COLUMNS, 'make', 'model']);

            $cars = [];

            foreach ($rows as $row) {
                $cars[] = [...VehicleTree::card($row), 'make' => (string) $row->make, 'model' => (string) $row->model];
            }

            return ['total' => $total, 'cars' => $cars, 'groups' => [], 'moreGroups' => false];
        }

        // Grouped over a derived table, so the order may test the form for NULL under ONLY_FULL_GROUP_BY (MySQL).
        $places = $this->matching($needles, $make, $model)
            ->select(['make', 'model', DB::raw(self::FORM.' as form'), 'type_designation']);

        $rows = DB::query()
            ->fromSub($places, 'hit')
            ->groupBy('make', 'model', 'form', 'type_designation')
            ->orderBy('make')
            ->orderBy('model')
            ->orderByRaw('form IS NULL, form')
            ->orderByRaw('type_designation IS NULL, type_designation')
            ->limit(self::GROUPS + 1)
            ->get(['make', 'model', 'form', 'type_designation', DB::raw('COUNT(*) as n')]);

        $groups = [];

        foreach ($rows->take(self::GROUPS) as $row) {
            $groups[] = [
                'make' => (string) $row->make,
                'model' => (string) $row->model,
                'form' => self::filled($row->form),
                'type' => self::filled($row->type_designation),
                'count' => (int) $row->n,
            ];
        }

        return ['total' => $total, 'cars' => [], 'groups' => $groups, 'moreGroups' => $rows->count() > self::GROUPS];
    }

    /**
     * The query's words: lower case, split at any space.
     *
     * @return list<string>
     */
    public static function words(string $query): array
    {
        $words = preg_split('/\s+/u', mb_strtolower(trim($query)), -1, PREG_SPLIT_NO_EMPTY);

        return $words === false ? [] : $words;
    }

    /**
     * The cars whose fields hold every needle.
     *
     * @param  list<string>  $needles
     */
    private function matching(array $needles, ?string $make, ?string $model): Builder
    {
        $query = DB::table('vehicles')
            ->whereNull('deleted_at')
            ->when($make !== null && $make !== '', static fn (Builder $q) => $q->where('make', $make))
            ->when($model !== null && $model !== '', static fn (Builder $q) => $q->where('model', $model));

        foreach ($needles as $needle) {
            // A % or an _ typed is the character, never a wildcard.
            $query->whereRaw(self::HAYSTACK.' LIKE ?', ['%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $needle).'%']);
        }

        return $query;
    }

    private static function filled(mixed $value): ?string
    {
        return is_string($value) && trim($value) !== '' ? $value : null;
    }
}
