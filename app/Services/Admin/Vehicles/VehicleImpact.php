<?php

declare(strict_types=1);

namespace App\Services\Admin\Vehicles;

use App\Domain\Fitment\Infrastructure\EloquentFitmentRepository;
use App\Models\Vehicle;
use App\Services\Admin\Approvals\CombinationCensus;
use Closure;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * What a correction of a car changes in the shop (the client's list Admin 2.1, item 3; D-546): every answer the shop gives
 * for the car — each rim the fitments name, with its Komplettrad and its combinations, as the verdict census reads them
 * (CombinationCensus) — taken before and after the change, the change made inside a transaction that is always rolled back.
 * The count is the answers that differ. Orders are not counted: they keep their frozen copy (R-12).
 */
final class VehicleImpact
{
    public function __construct(private readonly CombinationCensus $census) {}

    /**
     * @param  Closure(Vehicle): void  $change  makes the change on the car it is given (locked, inside the transaction)
     * @return array{answers: int, pairs: int}
     */
    public function of(Vehicle $vehicle, Closure $change): array
    {
        $before = $this->answers((int) $vehicle->id);
        $after = [];

        DB::beginTransaction();

        try {
            $locked = Vehicle::query()->lockForUpdate()->findOrFail($vehicle->id);
            $change($locked);
            $after = $this->answers((int) $vehicle->id);
        } catch (Throwable $e) {
            DB::rollBack();

            throw $e;
        }

        DB::rollBack();

        $changed = 0;

        foreach (array_unique([...array_keys($before), ...array_keys($after)]) as $key) {
            if (json_encode($before[$key] ?? null) !== json_encode($after[$key] ?? null)) {
                $changed++;
            }
        }

        return ['answers' => $changed, 'pairs' => count($before)];
    }

    /** @return array<string, array<string, mixed>> */
    private function answers(int $vehicleId): array
    {
        return $this->census->take(new EloquentFitmentRepository, false, [$vehicleId]);
    }
}
