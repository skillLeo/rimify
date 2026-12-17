<?php

declare(strict_types=1);

namespace App\Domain\Fitment\Tyres;

use App\Domain\Fitment\Data\TyreRecord;
use App\Domain\Fitment\Data\TyreSize;

/**
 * One front/rear pair the document permits for this car on this wheel (#20, D-105): the two sizes as the car's row
 * lists them, what each axle asks of its tyres — worked out from that axle's own load — and, for each axle, the tyres
 * that meet it. The customer chooses a tyre per axle (the client's Storefront 2.1 item 4, D-532): there is no list of
 * every front with every rear any more. What joins the two is `together()` — the document's own sentence about makers
 * and profile types (D-336), and one season, ours.
 *
 * Where the document lists its combinations (D-256), every combination it names is such a pair, the same size on both
 * axles included — the Komplettrad is the combination, never four of one size (D-335). An axle the shop has no tyre for
 * in its size is named (`missing`): the combination then has no set, and nothing fills the gap.
 *
 * @phpstan-type AxleMinimum array{loadIndex: int|null, speedSymbol: string|null, axleLoadKg: int|null}
 */
final readonly class MixedPair
{
    /** No set: every front and rear of one maker is two makers, where the document asks one on every tyre (D-336). */
    public const NO_SET_MAKER = 'MAKER';

    /** No set: every front and rear is two profile types, where the document asks one type on every tyre (D-336). */
    public const NO_SET_PROFILE = 'PROFILE';

    /** No set: the ones the document allows are two seasons, and the offer pairs one — ours (D-336). */
    public const NO_SET_SEASON = 'SEASON';

    /**
     * @param  AxleMinimum  $frontMinimum
     * @param  AxleMinimum  $rearMinimum
     * @param  list<TyreRecord>  $fronts  the tyres the shop sells that meet the front axle, in the pair's front size, cheapest first
     * @param  list<TyreRecord>  $rears  the same for the rear axle
     * @param  list<'FRONT'|'REAR'>  $missing  the axles no tyre the shop sells meets, in the size the pair names for them
     */
    public function __construct(
        public TyrePairing $pairing,
        /** The size as the car's row lists it on the front axle — with the Auflagen it carries itself. */
        public TyreSize $front,
        public TyreSize $rear,
        public array $frontMinimum,
        public array $rearMinimum,
        public array $fronts,
        public array $rears,
        public array $missing = [],
        /** A combination of the document's own list (D-256), the same size on both axles included — not a printed table's pair. */
        public bool $listed = false,
        /** Why both axles have tyres and still no set: the document's rule (`MAKER`, `PROFILE`) or ours (`SEASON`). */
        public ?string $noSetReason = null,
        /** The document's sentence about makers and profile types, as recorded (D-336); none asks nothing. */
        public ?TyreLineRule $rule = null,
    ) {}

    /** Whether a front and a rear exist that go together: then the customer can choose a set. */
    public function hasSet(): bool
    {
        return $this->missing === [] && $this->noSetReason === null;
    }

    /**
     * Whether this front tyre and this rear tyre go together on this pair: the document's rule about makers and profile
     * types, as its sentence records it (D-336), and one season — ours, never a refusal of the document's (the basket's
     * gate, TyreEligibility::permitsMixed(), takes two seasons the document allows). A season we do not hold is not „the same“.
     */
    public function together(TyreRecord $front, TyreRecord $rear): bool
    {
        $key = $this->matchKey($front);

        return $key !== null && $key === $this->matchKey($rear);
    }

    /**
     * What a tyre must share with the one on the other axle, as one value: its season, and its maker and profile type where
     * the document's sentence asks one on every tyre (D-336). Two tyres go together exactly where their keys are equal — the
     * page greys out the other axle's tyres by it (D-532) and never decides more. Null where a part asked for is not on
     * record: such a tyre goes with none, as `TyreLineRule::broken()` and `sameSeason()` have it.
     */
    public function matchKey(TyreRecord $tyre): ?string
    {
        $profile = $this->rule?->profile === TyreLineRule::SET;
        $maker = $profile || $this->rule?->maker === TyreLineRule::SET;
        $season = self::folded($tyre->season);
        $brand = self::folded($tyre->brandName);
        $name = self::folded($tyre->name);

        if ($season === null || ($maker && $brand === null) || ($profile && $name === null)) {
            return null;
        }

        return implode("\u{1F}", [$season, $maker ? $brand : '', $profile ? $name : '']);
    }

    /**
     * The cheapest front and rear that go together, or null where none do: for the product page's „ab“ (D-532). Each axle's list
     * is the cheapest first, so the first of each key is that key's cheapest; a tyre's price is the only part of a wheel's that
     * differs on one axle.
     *
     * @return array{0: TyreRecord, 1: TyreRecord}|null
     */
    public function cheapestSet(): ?array
    {
        $rears = [];

        foreach ($this->rears as $rear) {
            $key = $this->matchKey($rear);

            if ($key !== null && ! isset($rears[$key])) {
                $rears[$key] = $rear;
            }
        }

        $best = null;
        $seen = [];

        foreach ($this->fronts as $front) {
            $key = $this->matchKey($front);

            if ($key === null || isset($seen[$key]) || ! isset($rears[$key])) {
                continue;
            }

            $seen[$key] = true;

            if ($best === null || $front->priceCents + $rears[$key]->priceCents < $best[0]->priceCents + $best[1]->priceCents) {
                $best = [$front, $rears[$key]];
            }
        }

        return $best;
    }

    /** Trimmed and lower case, null where nothing is on record. */
    private static function folded(?string $value): ?string
    {
        $value = mb_strtolower(trim((string) $value));

        return $value === '' ? null : $value;
    }

    /** One season front and rear: a set is summer, winter or all-season (D-336, ours). */
    public static function sameSeason(TyreRecord $front, TyreRecord $rear): bool
    {
        return $front->season !== null && trim($front->season) !== '' && mb_strtolower(trim($front->season)) === mb_strtolower(trim((string) $rear->season));
    }

    /** The axle that asks for more: the higher load index; where both ask the same, the heavier axle (as C-09 names it). */
    public function bindingAxle(): string
    {
        if ($this->frontMinimum['loadIndex'] !== $this->rearMinimum['loadIndex']) {
            return $this->frontMinimum['loadIndex'] > $this->rearMinimum['loadIndex'] ? 'FRONT' : 'REAR';
        }

        return ($this->frontMinimum['axleLoadKg'] ?? 0) > ($this->rearMinimum['axleLoadKg'] ?? 0) ? 'FRONT' : 'REAR';
    }

    /**
     * Why this pair has no set, in one sentence — the axle the shop has no tyre for, by name and size; or, where both axles
     * have tyres, the rule that parts them: the document's about makers or profile types, as its sentence records it, or
     * ours about the season (D-336). Null where it has one. It says what we can offer, never what the Gutachten permits
     * beyond its recorded sentence (R-17).
     */
    public function noSetSentenceDe(): ?string
    {
        if ($this->hasSet()) {
            return null;
        }

        $front = in_array('FRONT', $this->missing, true);
        $rear = in_array('REAR', $this->missing, true);

        $why = match (true) {
            $front && $rear && $this->pairing->sameSize() => sprintf('Für %s können wir dir gerade keinen passenden Reifen anbieten', $this->front->labelDe()),
            $front && $rear => sprintf('Für die Vorderachse (%s) und die Hinterachse (%s) können wir dir gerade keine passenden Reifen anbieten', $this->front->labelDe(), $this->rear->labelDe()),
            $front => sprintf('Für die Vorderachse (%s) können wir dir gerade keinen passenden Reifen anbieten', $this->front->labelDe()),
            $rear => sprintf('Für die Hinterachse (%s) können wir dir gerade keinen passenden Reifen anbieten', $this->rear->labelDe()),
            $this->noSetReason === self::NO_SET_SEASON => 'In diesen Größen können wir dir gerade keine Reifen derselben Saison für vorne und hinten anbieten',
            // The document's rule as its own sentence, then ours — what we can offer (R-17, D-336).
            $this->noSetReason === self::NO_SET_PROFILE => 'Das Gutachten verlangt, dass die Reifen vorne und hinten vom selben Hersteller sind und dasselbe Profil haben. Solche Reifen können wir dir in diesen Größen gerade nicht anbieten',
            default => 'Das Gutachten verlangt, dass die Reifen vorne und hinten vom selben Hersteller sind. Solche Reifen können wir dir in diesen Größen gerade nicht anbieten',
        };

        return $why.' – ein Komplettrad gibt es in dieser Kombination deshalb nicht. Die Felge allein kannst du bestellen.';
    }
}
