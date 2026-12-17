<?php

declare(strict_types=1);

namespace App\Domain\Fitment\Verdict;

/**
 * A Komplettrad's answer for the set chosen (D-523, replacing D-501's floor — the client's decision of 09.12.2026: Admin 2.1
 * item 1, Storefront 2.1 item 5): the car's general codes („Allgemeine Codes dieses Fahrzeugs“) on every set, a code entered
 * on a tyre combination with that combination only, a size's own with the axle it stands on. Built behind a switch as A4 of
 * the brief of 22.11.2026 (D-506); since D-523 the shop's only answer.
 *
 * Only the wheel half moves, and only as the resolver makes it (FitmentResolver: the Eintragung, or an Auflage that is no tyre
 * limit): with the set's own Auflagen and the set's own Eintragung. The tyre half stays as resolved, the weaker of the two
 * decides, and anything other than a CONDITIONAL answer for a Komplettrad is returned as it is — fail closed.
 */
final class ScopedAnswer
{
    /** The answer for this set; with no size chosen, or anything but a live CONDITIONAL Komplettrad, the verdict itself. */
    public static function of(FitmentVerdict $verdict, ?string $sizeKey, ?string $partnerKey = null): FitmentVerdict
    {
        if ($sizeKey === null || $verdict->status !== VerdictStatus::Conditional
            || $verdict->rimAlone || $verdict->restored || $verdict->reason !== null || $verdict->tyre === null) {
            return $verdict;
        }

        $groups = $verdict->conditionGroups();
        $set = $groups->forSet($sizeKey, $partnerKey);
        $entry = $partnerKey === null ? $groups->entryFor($sizeKey, $verdict->requiresEntry) : $groups->entryForSet($sizeKey, $partnerKey);

        $affects = array_filter($set, static fn (Condition $c): bool => $c->downgradesVerdict() && ! $c->affectsTyreChoice) !== [];
        $wheel = $entry || $affects ? VerdictStatus::Conditional : VerdictStatus::Permitted;
        // Tyre limits are the tyres' half: kept whole, never scoped away with the Auflagen.
        $tyreLimits = array_values(array_filter($verdict->conditions, static fn (Condition $c): bool => $c->affectsTyreChoice && ! in_array($c, $set, false)));

        return $verdict->scopedTo(
            conditions: Condition::sorted([...$set, ...$tyreLimits]),
            status: VerdictStatus::weaker($wheel, $verdict->tyre->status),
            wheelStatus: $wheel,
            requiresEntry: $entry,
        );
    }
}
