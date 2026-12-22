<?php

declare(strict_types=1);

namespace App\Models;

use App\Domain\Fitment\Infrastructure\EloquentVehicleRepository;
use Database\Factories\VehicleFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * A vehicle variant from the PKW-Liste export.
 *
 * Never hard-deleted (R-04): a vehicle that disappears from a new export is soft-deleted, so it
 * stops appearing in the selector while existing approval rows keep resolving and two-year-old
 * orders stay readable.
 *
 * @property int $id
 * @property string|null $hsn null, with the TSN, for a car typed from a Gutachten until a dataset brings them
 * @property string|null $tsn
 * @property string|null $vsn
 * @property string $make
 * @property string $model
 * @property string $variant
 * @property Carbon|null $build_from
 * @property Carbon|null $build_to
 * @property int|null $build_from_year the period as the record states it (D-516): a month the record does not know is null
 * @property int|null $build_from_month
 * @property int|null $build_to_year null: still built (R-02)
 * @property int|null $build_to_month
 * @property array<string, array{list: mixed, at: string, by: int}>|null $corrections fields marked „manuell korrigiert“ (D-546)
 * @property string|null $body_form_raw the dataset's own form name, for the selector only (D-519)
 * @property int|null $axle_load_front_kg
 * @property int|null $axle_load_rear_kg
 * @property int|null $max_speed_kmh
 * @property bool $needs_review
 * @property string $source one of VehicleSource: an import, `gutachten`, `manuell_geprueft` or `entwicklung`
 * @property int|null $source_document_id the Gutachten a `gutachten` car was typed from
 * @property int|null $source_page the page of that Gutachten
 * @property bool $is_demo
 * @property string|null $demo_ref
 */
class Vehicle extends Model
{
    /** @use HasFactory<VehicleFactory> */
    use HasFactory;

    use SoftDeletes;

    protected $fillable = [
        'source_vehicle_id', 'hsn', 'tsn', 'vsn', 'make', 'model', 'variant', 'type_designation',
        'eg_nummer_raw', 'abe_nummer_raw', 'body_form', 'body_form_raw', 'drive_axle', 'build_from', 'build_to',
        'build_from_year', 'build_from_month', 'build_to_year', 'build_to_month',
        'axle_load_front_kg', 'axle_load_rear_kg', 'max_speed_kmh',
        'power_kw', 'power_ps', 'displacement_ccm', 'doors', 'seats',
        'needs_review', 'raw', 'imported_at',
        // Fixed at insert (trg_veh_demo_fixed): where the car came from, and whether it is demo data.
        'source', 'is_demo', 'demo_ref', 'source_document_id', 'source_page',
    ];

    /**
     * A car saved with dates and no period of its own — typed by hand, from a Gutachten, by a seeder — gets the period its
     * dates say, months known (D-516). The import sets the period itself, months as the file has them.
     */
    protected static function booted(): void
    {
        static::saving(static function (Vehicle $vehicle): void {
            if ($vehicle->isDirty('build_from') && ! $vehicle->isDirty(['build_from_year', 'build_from_month'])) {
                $vehicle->build_from_year = $vehicle->build_from === null ? null : (int) $vehicle->build_from->format('Y');
                $vehicle->build_from_month = $vehicle->build_from === null ? null : (int) $vehicle->build_from->format('n');
            }

            if ($vehicle->isDirty('build_to') && ! $vehicle->isDirty(['build_to_year', 'build_to_month'])) {
                $vehicle->build_to_year = $vehicle->build_to === null ? null : (int) $vehicle->build_to->format('Y');
                $vehicle->build_to_month = $vehicle->build_to === null ? null : (int) $vehicle->build_to->format('n');
            }
        });
    }

    /** `12/1999 – 01/2004`, `1999 – 2004`, `seit 2020` — the period as the record states it (D-516). */
    public function periodLabel(): string
    {
        return EloquentVehicleRepository::period($this)->label();
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'build_from' => 'immutable_date',
            'build_to' => 'immutable_date',
            'build_from_year' => 'integer',
            'build_from_month' => 'integer',
            'build_to_year' => 'integer',
            'build_to_month' => 'integer',
            'axle_load_front_kg' => 'integer',
            'axle_load_rear_kg' => 'integer',
            'max_speed_kmh' => 'integer',
            'power_kw' => 'integer',
            'power_ps' => 'integer',
            'displacement_ccm' => 'integer',
            'doors' => 'integer',
            'seats' => 'integer',
            'needs_review' => 'boolean',
            'is_demo' => 'boolean',
            'raw' => 'array',
            // The fields a person corrected — „manuell korrigiert“ —, each with what it said before (D-546).
            'corrections' => 'array',
            'imported_at' => 'immutable_datetime',
        ];
    }

    /**
     * Normalises an EC approval number so the join survives the four incompatible formats the
     * source uses — `e1*2001/116*0447*11`, `E1*98/14*0105*`, bare national codes like `A333*`.
     *
     * Applied on import and on every lookup. Never stored destructively: `eg_nummer_raw` keeps
     * the original for display and for the audit trail.
     */
    public static function normaliseEcNumber(?string $raw): ?string
    {
        if ($raw === null) {
            return null;
        }

        $value = preg_replace('/\s+/u', '', trim($raw));

        if ($value === null || $value === '') {
            return null;
        }

        $value = mb_strtolower($value);
        $value = rtrim($value, '*');              // trailing asterisks carry no information
        $value = (string) preg_replace('/\*+/', '*', $value);  // collapse doubled separators

        return $value === '' ? null : $value;
    }

    /**
     * HSN keeps its leading zeros. A source that supplies three characters is left-padded rather
     * than accepted, because `005` and `0005` are different manufacturers.
     */
    /** @return Attribute<string|null, string|null> */
    protected function hsn(): Attribute
    {
        return Attribute::make(
            set: fn (?string $value): ?string => $value === null || $value === ''
                ? $value
                : str_pad(mb_strtoupper(trim($value)), 4, '0', STR_PAD_LEFT),
        );
    }

    /**
     * TSN is upper-cased on write; the collation then matches `aas` against `AAS` on read.
     *
     * @return Attribute<string|null, string|null>
     */
    protected function tsn(): Attribute
    {
        return Attribute::make(
            set: fn (?string $value): ?string => $value === null ? null : mb_strtoupper(trim($value)),
        );
    }

    /**
     * Writing the raw EC number always refreshes the normalised join column with it.
     *
     * @return Attribute<string|null, array{eg_nummer_raw: string|null, eg_nummer_norm: string|null}>
     */
    protected function egNummerRaw(): Attribute
    {
        return Attribute::make(
            set: fn (?string $value): array => [
                'eg_nummer_raw' => $value,
                'eg_nummer_norm' => self::normaliseEcNumber($value),
            ],
        );
    }

    /** Still in production: no end date at all, which is not the same as "ends today". */
    public function isStillBuilt(): bool
    {
        return $this->build_to === null;
    }

    /**
     * R-03: a vehicle whose axle loads or top speed could not be parsed can never produce a
     * positive verdict. The engine asks this before it asks anything else.
     */
    public function hasCompleteLegalData(): bool
    {
        return ! $this->needs_review
            && $this->axle_load_front_kg !== null && $this->axle_load_front_kg > 0
            && $this->axle_load_rear_kg !== null && $this->axle_load_rear_kg > 0
            && $this->max_speed_kmh !== null && $this->max_speed_kmh > 0;
    }

    /** @return HasMany<Fitment, $this> */
    public function fitments(): HasMany
    {
        return $this->hasMany(Fitment::class);
    }
}
