<?php

declare(strict_types=1);

namespace App\Domain\Fitment\Contracts;

use App\Domain\Fitment\Data\VehicleBuild;

/**
 * Where what a customer told us about their own car comes from — its body style and drive, where the vehicle data holds
 * none. The engine asks this and never knows it is a cookie today and an account tomorrow (R-13). The figures typed from
 * the papers (8.1, 8.2, T) it no longer gives: the shop does not ask for them since D-524.
 */
interface PapersSource
{
    /** The body style and drive the owner told us for this car, where the vehicle data holds none (§1.1). */
    public function buildFor(int $vehicleId): ?VehicleBuild;
}
