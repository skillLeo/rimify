<?php

declare(strict_types=1);

namespace App\Domain\Fitment\Verdict;

/**
 * How a Komplettrad line frozen before D-523 is read — the order page, its mail, the admin's order: as it was sold under
 * D-501 (the operator's answer of 21.11.2026), the chosen set's Auflagen raised to every Auflage of the row, whichever size
 * or combination the paper prints it beside. An order is read as it was sold.
 *
 * Since D-523 (the client's decision of 09.12.2026: Admin 2.1 item 1, Storefront 2.1 item 5) the shop says for a set only
 * what applies to it — the car's general codes, its sizes' own and its combination's own (ScopedAnswer) — and a line frozen
 * with that answer carries `scoped`: it is read as it is, and this floor adds nothing to it.
 */
final class SetAnswerFloor
{
    /**
     * A frozen line's groups: for a chosen size of a line sold before D-523, the set's answer raised as above; otherwise the
     * groups as they stand.
     *
     * @return array<string, mixed>
     */
    public static function frozenGroups(FitmentVerdict $verdict, ?string $chosenKey, ?string $axle = null, ?string $partnerKey = null): array
    {
        $groups = $verdict->conditionGroups();
        $answer = $groups->toArray($chosenKey, $axle, $partnerKey);

        if ($chosenKey === null || $verdict->scoped || $verdict->status !== VerdictStatus::Conditional) {
            return $answer;
        }

        $set = $groups->forSet($chosenKey, $partnerKey);
        $own = array_map(static fn (Condition $c): string => $c->sentenceDe(), $set);
        $raises = array_filter($verdict->conditions, static fn (Condition $c): bool => $c->downgradesVerdict() && ! in_array($c->sentenceDe(), $own, true)) !== [];

        if (! $raises) {
            return $answer;
        }

        $listed = [...(array) $answer['combination']];

        foreach ((array) $answer['sizes'] as $size) {
            $listed = [...$listed, ...$size['conditions']];
        }

        $extra = array_values(array_filter(
            array_map(static fn (Condition $c): string => $c->sentenceDe(), Condition::sorted($verdict->conditions)),
            static fn (string $sentence): bool => ! in_array($sentence, $listed, true),
        ));
        $standing = HintColour::standingOf(Condition::sorted(Condition::union($set, $verdict->conditions)), $verdict->requiresEntry || ($answer['entry'] ?? false) === true);

        return [...$answer, 'combination' => [...(array) $answer['combination'], ...$extra], ...$standing];
    }
}
