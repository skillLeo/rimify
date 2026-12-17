<?php

declare(strict_types=1);

namespace App\Services\Admin\Vehicles;

use App\Enums\DocumentStatus;
use App\Enums\VehicleSource;
use App\Models\ApprovalDocument;
use App\Models\Vehicle;
use App\Services\Admin\Approvals\FitmentRows;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * The cars a person added in the admin — typed by hand from their papers (`manuell_geprueft`) or from a Gutachten
 * (`gutachten`) — can be corrected and removed (the client's list Admin 2.1, item 3; B3, D-537). Removing is a soft delete
 * (R-04): the row stays, with everything that refers to it, and leaves the shop's selection and the admin's list.
 *
 * Both stop the moment something rests on the car: a released Gutachten that names it (published, superseded or withdrawn —
 * history that must stay explainable) or an order. Its details are then locked, and the way to change what a Gutachten
 * says about the car is a new Fassung of that Gutachten. A draft that names the car does not lock it — a draft is not an
 * answer yet — but a car still entered in a draft is taken out there first, so no draft points at a removed car.
 *
 * Cars from the vehicle list stay as the list delivers them: they change with its next import, and only the figures it
 * leaves empty (the axle loads and the top speed, R-03) are entered on the car's page. The development cars stay as seeded.
 */
final class VehicleCorrection
{
    /** The sources a person adds in the admin: those may be corrected and removed. */
    public const ADDED = [VehicleSource::ManuellGeprueft->value, VehicleSource::Gutachten->value];

    /** What a correction may change on a car typed by hand: the papers' own details — never the axle loads and the top speed, which have their own form. */
    public const FIELDS = ['make', 'model', 'variant', 'type_designation', 'hsn', 'tsn', 'eg_nummer_raw', 'power_kw', 'build_from', 'build_to', 'body_form', 'drive_axle'];

    /** What a correction may change on a car typed from a Gutachten: what the document names, and the page (no key numbers, D-216). */
    public const DOCUMENT_FIELDS = ['make', 'model', 'variant', 'type_designation', 'eg_nummer_raw', 'body_form', 'drive_axle', 'source_page'];

    /** The vehicle list's own word for where its cars come from. */
    public const FROM_LIST = 'Kommt aus der Fahrzeugliste – Änderungen über den nächsten Import.';

    public const FROM_DEVELOPMENT = 'Testfahrzeug aus den Entwicklungsdaten – bleibt, wie es ist.';

    /** `manuell`, `gutachten`, `liste` or `entwicklung`: which kind of car this is, for the page. */
    public static function kind(Vehicle $vehicle): string
    {
        return match ($vehicle->getAttribute('source')) {
            VehicleSource::ManuellGeprueft->value => 'manuell',
            VehicleSource::Gutachten->value => 'gutachten',
            VehicleSource::Entwicklung->value => 'entwicklung',
            default => 'liste',
        };
    }

    public static function added(Vehicle $vehicle): bool
    {
        return in_array($vehicle->getAttribute('source'), self::ADDED, true);
    }

    /** @return list<string> */
    public static function fields(Vehicle $vehicle): array
    {
        return $vehicle->getAttribute('source') === VehicleSource::Gutachten->value ? self::DOCUMENT_FIELDS : self::FIELDS;
    }

    /**
     * What rests on the car: the released Gutachten that name it, and its orders. Null where nothing does.
     *
     * Every released Fassung locks — a superseded one is a record too —, but a Gutachten is named and linked once: at its
     * released Fassung, where „Neue Fassung anlegen“ is, else its newest (D-540).
     *
     * @return array{documents: list<array{id: int, label: string, href: string}>, orders: int}|null
     */
    public static function lock(Vehicle $vehicle): ?array
    {
        $documents = self::documents($vehicle, released: true)
            ->groupBy(static fn (ApprovalDocument $d): string => FitmentRows::label($d))
            ->map(static fn (Collection $fassungen): ApprovalDocument => $fassungen->first(static fn (ApprovalDocument $d): bool => $d->status === DocumentStatus::Published)
                ?? $fassungen->sortByDesc('id')->firstOrFail())
            ->map(static fn (ApprovalDocument $d): array => ['id' => (int) $d->id, 'label' => FitmentRows::label($d), 'href' => '/admin/gutachten/'.$d->id])
            ->values()->all();
        // Every order the car is on: by the order's own car, or by a line's frozen approval (R-12) — each order once.
        $orders = DB::table('orders')->where('vehicle_id', $vehicle->id)->pluck('id')
            ->merge(DB::table('order_line_fitments')->join('order_lines', 'order_lines.id', '=', 'order_line_fitments.order_line_id')->where('order_line_fitments.vehicle_id', $vehicle->id)->pluck('order_lines.order_id'))
            ->unique()->count();

        return $documents === [] && $orders === 0 ? null : ['documents' => $documents, 'orders' => $orders];
    }

    /** Why this vehicle's details cannot be corrected; null where they can. */
    public static function refusal(Vehicle $vehicle): ?string
    {
        if (! self::added($vehicle)) {
            return self::sourceLine($vehicle);
        }

        $lock = self::lock($vehicle);

        return $lock === null ? null : self::lockLine($lock);
    }

    /** Why this vehicle cannot be removed; null where it can. */
    public static function removal(Vehicle $vehicle): ?string
    {
        if ($vehicle->trashed()) {
            return 'Dieses Fahrzeug ist schon entfernt.';
        }

        if (! self::added($vehicle)) {
            return self::sourceLine($vehicle);
        }

        $lock = self::lock($vehicle);

        if ($lock !== null) {
            return self::lockLine($lock);
        }

        $drafts = self::documents($vehicle, released: false);

        if ($drafts->isNotEmpty()) {
            // Each name once, and the plural where there are more (D-540).
            $names = $drafts->map(static fn (ApprovalDocument $d): string => FitmentRows::label($d))->unique()->values()->all();

            return 'Das Fahrzeug steht noch '.(count($names) === 1 ? 'im Entwurf ' : 'in den Entwürfen ').self::listed($names).'. Nimm es dort zuerst heraus – dann lässt es sich entfernen.';
        }

        return null;
    }

    /**
     * The drafts that name the car, each with its link: where to take it out first.
     *
     * @return list<array{id: int, label: string, href: string}>
     */
    public static function drafts(Vehicle $vehicle): array
    {
        return self::documents($vehicle, released: false)
            ->map(static fn (ApprovalDocument $d): array => ['id' => (int) $d->id, 'label' => FitmentRows::label($d), 'href' => '/admin/gutachten/'.$d->id])
            ->values()->all();
    }

    public static function sourceLine(Vehicle $vehicle): string
    {
        return self::kind($vehicle) === 'entwicklung' ? self::FROM_DEVELOPMENT : self::FROM_LIST;
    }

    /** @param array{documents: list<array{id: int, label: string, href: string}>, orders: int} $lock */
    public static function lockLine(array $lock): string
    {
        $parts = [];

        if ($lock['documents'] !== []) {
            $names = array_column($lock['documents'], 'label');
            $parts[] = (count($names) === 1 ? 'im Gutachten ' : 'in den Gutachten ').self::listed($names);
        }

        if ($lock['orders'] > 0) {
            $parts[] = $lock['orders'] === 1 ? 'in einer Bestellung' : 'in '.$lock['orders'].' Bestellungen';
        }

        $line = 'Dieses Fahrzeug steht '.implode(' und ', $parts).'. Seine Angaben bleiben deshalb, wie sie sind, und es lässt sich nicht entfernen.';

        return $lock['documents'] === []
            ? $line
            : $line.' Was ein Gutachten über das Fahrzeug sagt, änderst du über „Neue Fassung anlegen“ auf der Seite des Gutachtens.';
    }

    /**
     * The details as the correction form shows them: text, the build window as `MM.JJJJ`.
     *
     * @return array<string, string>
     */
    public static function form(Vehicle $vehicle): array
    {
        $month = static fn (mixed $date): string => $date instanceof \DateTimeInterface ? $date->format('m.Y') : '';

        return [
            'make' => (string) $vehicle->make,
            'model' => (string) $vehicle->model,
            'variant' => (string) $vehicle->variant,
            'type_designation' => (string) $vehicle->getAttribute('type_designation'),
            'hsn' => (string) $vehicle->hsn,
            'tsn' => (string) $vehicle->tsn,
            'eg_number' => (string) $vehicle->getAttribute('eg_nummer_raw'),
            'power_kw' => $vehicle->getAttribute('power_kw') === null ? '' : (string) $vehicle->getAttribute('power_kw'),
            'build_from' => $month($vehicle->build_from),
            'build_to' => $month($vehicle->build_to),
            'body_form' => (string) $vehicle->getAttribute('body_form'),
            'drive_axle' => (string) $vehicle->getAttribute('drive_axle'),
            'source_page' => $vehicle->getAttribute('source_page') === null ? '' : (string) $vehicle->getAttribute('source_page'),
        ];
    }

    /**
     * The details as they are stored, for the EditStamp of the correction form.
     *
     * @return array<string, mixed>
     */
    public static function state(int $id, bool $lock = false): array
    {
        $row = DB::table('vehicles')->where('id', $id)->when($lock, static fn ($q) => $q->lockForUpdate())->first([...self::FIELDS, 'source_page']);

        return $row === null ? [] : (array) $row;
    }

    /**
     * The Gutachten that name the car — through a row or an entry —, released ones or drafts.
     *
     * @return Collection<int, ApprovalDocument>
     */
    private static function documents(Vehicle $vehicle, bool $released): Collection
    {
        return ApprovalDocument::query()
            ->when($released, static fn ($q) => $q->where('status', '!=', DocumentStatus::Draft->value), static fn ($q) => $q->where('status', DocumentStatus::Draft->value))
            ->where(static function ($q) use ($vehicle): void {
                $q->whereIn('id', DB::table('fitments')->where('vehicle_id', $vehicle->id)->select('approval_document_id'))
                    ->orWhereIn('id', DB::table('document_car_entries')->where('vehicle_id', $vehicle->id)->select('approval_document_id'));
            })
            ->orderBy('id')
            ->get();
    }

    /** @param list<string> $names */
    private static function listed(array $names): string
    {
        $last = array_pop($names);

        return $names === [] ? (string) $last : implode(', ', $names).' und '.$last;
    }
}
