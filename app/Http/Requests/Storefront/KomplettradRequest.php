<?php

declare(strict_types=1);

namespace App\Http\Requests\Storefront;

use App\Enums\TyreSeason;
use App\Services\Storefront\TyreStepQuery;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Where the Komplettrad's steps open (the Gutachten rework §9): the version of the rim, and the step — read from the address, so the
 * server renders the state the browser shows. Open to anyone. Nothing is refused: a step that does not read opens the first one that
 * can be shown, a size that does not exist leads back to the rims (the controller).
 */
class KomplettradRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [];
    }

    public function size(): int
    {
        $size = $this->query('groesse');

        return is_string($size) && ctype_digit($size) ? (int) $size : 0;
    }

    /** The rear axle's version of a set of two (the client's fourth change); `groesse` is then the front's. 0 for none. */
    public function rearSize(): int
    {
        $size = $this->query('hinten');

        return is_string($size) && ctype_digit($size) ? (int) $size : 0;
    }

    /**
     * The tyre step as the address names it (D-532): `bereifung` gleich|verschieden, `kombination`, `reifen` (four alike),
     * `reifen_vorne` and `reifen_hinten`, `saison` and `marke` as lists, `sortierung`, and `seite`, `seite_vorne`, `seite_hinten`
     * — the pages of each row open. What does not read is left out; the controller checks everything else against the engine.
     */
    public function tyreStep(): TyreStepQuery
    {
        $mode = match ($this->query('bereifung')) {
            'gleich' => 'same',
            'verschieden' => 'mixed',
            default => null,
        };
        $pair = $this->query('kombination');
        $sort = $this->query('sortierung');

        return new TyreStepQuery(
            mode: $mode,
            pair: is_string($pair) && preg_match('/^[0-9A-Za-z._-]{1,80}$/', $pair) === 1 ? $pair : null,
            tyre: $this->idOf('reifen'),
            front: $this->idOf('reifen_vorne'),
            rear: $this->idOf('reifen_hinten'),
            seasons: array_values(array_intersect($this->listOf('saison'), array_map(static fn (TyreSeason $s): string => $s->value, TyreSeason::cases()))),
            brands: array_slice($this->listOf('marke'), 0, 20),
            sort: is_string($sort) && in_array($sort, TyreStepQuery::SORTS, true) ? $sort : 'preis-auf',
            pages: ['alle' => $this->pageOf('seite'), 'vorne' => $this->pageOf('seite_vorne'), 'hinten' => $this->pageOf('seite_hinten')],
        );
    }

    private function idOf(string $name): int
    {
        $value = $this->query($name);

        return is_string($value) && ctype_digit($value) && strlen($value) <= 10 ? (int) $value : 0;
    }

    /** 1 to 50: a row opens one page at a time, and an address cannot ask for the whole shelf at once. */
    private function pageOf(string $name): int
    {
        $value = $this->query($name);

        return is_string($value) && ctype_digit($value) && strlen($value) <= 3 ? max(1, min(50, (int) $value)) : 1;
    }

    /** @return list<string> a comma list, each value trimmed, none empty or longer than 60 characters */
    private function listOf(string $name): array
    {
        $value = $this->query($name);

        if (! is_string($value) || strlen($value) > 1000) {
            return [];
        }

        $items = array_map('trim', explode(',', $value));

        return array_values(array_unique(array_filter($items, static fn (string $item): bool => $item !== '' && mb_strlen($item) <= 60)));
    }

    /** The three steps since D-489, by name in the address: `?schritt=extras`. */
    public const STEPS = ['reifen' => 1, 'extras' => 2, 'warenkorb' => 3];

    /**
     * The step from 1 (Reifen) to 3 (Warenkorb), or null. Named since D-489 removed the first step, „Felge“ (the client's round
     * of 18.11.2026, item 5): a number from before keeps the step it named — 1 Felge and 2 Reifen open the tyres, 3 the Extras,
     * 4 the Warenkorb — so an old link or bookmark never lands one step further than it said.
     */
    public function step(): ?int
    {
        $step = $this->query('schritt');

        if (! is_string($step)) {
            return null;
        }

        return self::STEPS[$step] ?? match ($step) {
            '1', '2' => 1,
            '3' => 2,
            '4' => 3,
            default => null,
        };
    }
}
