<?php

declare(strict_types=1);

namespace App\Domain\Fitment\Infrastructure;

use App\Domain\Fitment\Contracts\PapersSource;
use App\Domain\Fitment\Contracts\VehicleRepository;
use App\Domain\Fitment\Data\VehicleBuild;
use App\Domain\Fitment\Data\VehicleRecord;
use Illuminate\Support\Collection;

/**
 * The vehicle repository every surface reads, with what the owner told us about the car laid over it: where the vehicle
 * data holds no body style or drive, the owner's answer fills it, else an unambiguous word of the car's name (VehicleBuild,
 * the operator's last prompt §1.1) — every surface, the admin's preview included, answers from the same; each verdict
 * records which. Because it wraps the one repository the resolver is built with, no surface can forget it (R-13).
 *
 * Only `find()` is overlaid. `byKeyNumbers()` chooses among the variants the vehicle data knows, and the disambiguation
 * must show the data's differences (R-01). Figures typed from the papers are no longer laid over anything (D-524).
 */
final readonly class PapersVehicleRepository implements VehicleRepository
{
    public function __construct(
        private VehicleRepository $inner,
        private PapersSource $papers,
    ) {}

    /** @return Collection<int, VehicleRecord> */
    public function byKeyNumbers(string $hsn, string $tsn): Collection
    {
        return $this->inner->byKeyNumbers($hsn, $tsn);
    }

    public function find(int $id): ?VehicleRecord
    {
        $vehicle = $this->inner->find($id);

        if ($vehicle === null) {
            return null;
        }

        // Body style and drive where the vehicle data holds none: the owner's answer, else a word of the name.
        return VehicleBuild::overlay($vehicle, $this->papers->buildFor($id));
    }
}
