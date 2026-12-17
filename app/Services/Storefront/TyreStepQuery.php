<?php

declare(strict_types=1);

namespace App\Services\Storefront;

/**
 * The Komplettrad's tyre step as its address names it (the client's lists: Storefront 2.1 items 3–5, D-532): four alike or a
 * tyre per axle, the combination, the tyre chosen on each axle, the filters, the order and how many pages of each row are
 * open. Read leniently — a value that does not read is no value —, and nothing in it is believed: the server offers only
 * what the engine permits, and a tyre named here that it does not permit is said to be gone, never chosen (R-11, R-13).
 */
final readonly class TyreStepQuery
{
    public const SORTS = ['preis-auf', 'preis-ab', 'marke'];

    /**
     * @param  'same'|'mixed'|null  $mode
     * @param  list<string>  $seasons
     * @param  list<string>  $brands
     * @param  array{alle: int, vorne: int, hinten: int}  $pages
     */
    public function __construct(
        public ?string $mode = null,
        /** The combination by its address name (`225-35-19_255-30-19`). */
        public ?string $pair = null,
        /** Four alike: the tyre. */
        public int $tyre = 0,
        public int $front = 0,
        public int $rear = 0,
        public array $seasons = [],
        public array $brands = [],
        public string $sort = 'preis-auf',
        public array $pages = ['alle' => 1, 'vorne' => 1, 'hinten' => 1],
    ) {}
}
