<?php

declare(strict_types=1);

namespace Tests\Support\Fitment;

use App\Domain\Fitment\Tyres\MixedPair;

/**
 * What a customer can put together on a pair since the tyres are chosen per axle (D-532): every front of its list with
 * every rear of its list that goes with it (MixedPair::together()). The engine no longer lists these; a test still asks
 * which sets the rules leave, so it builds them here — the front list's order, then the rear list's.
 */
final class AxleChoices
{
    /** @return list<array{0: int, 1: int}> front and rear tyre ids */
    public static function sets(MixedPair $pair): array
    {
        $sets = [];

        foreach ($pair->fronts as $front) {
            foreach ($pair->rears as $rear) {
                if ($pair->together($front, $rear)) {
                    $sets[] = [$front->id, $rear->id];
                }
            }
        }

        return $sets;
    }
}
