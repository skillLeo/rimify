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
 * Every car can be corrected (the client's list Admin 2.1, item 3: „Sometimes the imported data is not that good“; B3, D-537,
 * widened by D-546): a car typed by hand (`manuell_geprueft`), one typed from a Gutachten (`gutachten`), one from the vehicle
 * list and a development car. Each field a person changes is marked „manuell korrigiert“ (`vehicles.corrections`), with what
 * it said before: the next import of the list does not overwrite it silently — its Probelauf names the conflict, and the
 * admin keeps the correction (the default) or takes the file's value.
 *
 * Where a released Gutachten (published, superseded or withdrawn) or an order rests on the car, the correction is still
 * possible, but asked first: the page shows which Gutachten and how many of the shop's answers the change moves
 * (VehicleImpact), and the save needs a short reason, which the Protokoll keeps. Orders keep what was sold (R-12).
 *
 * Removing is a soft delete (R-04) and stops the moment something rests on the car: a released Gutachten or an order. A
 * draft that names the car does not lock it — a draft is not an answer yet — but a car still entered in a draft is taken
 * out there first, so no draft points at a removed car.
 */
final class VehicleCorrection
{
    /** The sources a person adds in the admin: those may be corrected and removed. */
    public const ADDED = [VehicleSource::ManuellGeprueft->value, VehicleSource::Gutachten->value];

    /** What a correction may change on a car typed by hand: the papers' own details — never the axle loads and the top speed, which have their own form. */
    public const FIELDS = ['make', 'model', 'variant', 'type_designation', 'hsn', 'tsn', 'eg_nummer_raw', 'power_kw', 'build_from', 'build_to', 'body_form', 'drive_axle'];

    /** What a correction may change on a car typed from a Gutachten: what the document names, and the page (no key numbers, D-216). */
    public const DOCUMENT_FIELDS = ['make', 'model', 'variant', 'type_designation', 'eg_nummer_raw', 'body_form', 'drive_axle', 'source_page'];

    /** The build period's columns: corrected together, as the form asks for them. */
    public const PERIOD = ['build_from', 'build_to', 'build_from_year', 'build_from_month', 'build_to_year', 'build_to_month'];

    /** Each correctable column as the page and the Probelauf name it. */
    public const LABELS = [
        'make' => 'Hersteller', 'model' => 'Handelsbezeichnung', 'variant' => 'Variante', 'type_designation' => 'Fahrzeugtyp',
        'hsn' => 'HSN', 'tsn' => 'TSN', 'eg_nummer_raw' => 'Feld K', 'power_kw' => 'Leistung', 'body_form' => 'Karosserie',
        'drive_axle' => 'Antrieb', 'source_page' => 'Seite im Gutachten', 'build_from' => 'Bauzeitraum', 'build_to' => 'Bauzeitraum',
        'build_from_year' => 'Bauzeitraum', 'build_from_month' => 'Bauzeitraum', 'build_to_year' => 'Bauzeitraum', 'build_to_month' => 'Bauzeitraum',
    ];

    /** The shortest reason the Protokoll takes for a correction something rests on. */
    public const REASON_MIN = 5;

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

    /** A car of the vehicle list (or a development car): its build period may name a year without its month (D-516). */
    public static function fromList(Vehicle $vehicle): bool
    {
        return ! self::added($vehicle);
    }

    /**
     * The fields marked „manuell korrigiert“, each named once, in the form's order.
     *
     * @return list<string>
     */
    public static function corrected(Vehicle $vehicle): array
    {
        $marks = (array) ($vehicle->getAttribute('corrections') ?? []);

        return array_values(array_unique(array_values(array_intersect_key(self::LABELS, $marks))));
    }

    /**
     * The marks after a correction: each column that changed is „manuell korrigiert“, with what it said before the first
     * correction — the value the list gave, which a later correction does not overwrite —, when and by whom. A column put
     * back to that first value loses its mark: it says what the list says again.
     *
     * @param  array<string, mixed>  $before  the columns as they were
     * @param  array<string, mixed>  $after  the columns as they are now
     * @return array<string, array{list: mixed, at: string, by: int}>|null
     */
    public static function marks(Vehicle $vehicle, array $before, array $after, int $adminId): ?array
    {
        /** @var array<string, array{list: mixed, at: string, by: int}> $marks */
        $marks = (array) ($vehicle->getAttribute('corrections') ?? []);
        $value = static fn (mixed $v): ?string => $v === null || $v === '' ? null : ($v instanceof \DateTimeInterface ? $v->format('Y-m-d') : (string) $v);

        foreach ($after as $column => $new) {
            $old = $before[$column] ?? null;

            if ($value($old) === $value($new)) {
                continue;
            }

            $first = array_key_exists($column, $marks) ? $marks[$column]['list'] : $value($old);

            if ($first === $value($new)) {
                unset($marks[$column]);

                continue;
            }

            $marks[$column] = ['list' => $first, 'at' => now()->toIso8601String(), 'by' => $adminId];
        }

        ksort($marks);

        return $marks === [] ? null : $marks;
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

    /** Why this vehicle's details cannot be corrected; null where they can — every car but a removed one (D-546). */
    public static function refusal(Vehicle $vehicle): ?string
    {
        return $vehicle->trashed() ? 'Dieses Fahrzeug ist entfernt. Seine Angaben bleiben, wie sie sind.' : null;
    }

    /** Why this vehicle cannot be removed; null where it can. */
    public static function removal(Vehicle $vehicle): ?string
    {
        if ($vehicle->trashed()) {
            return 'Dieses Fahrzeug ist schon entfernt.';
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

        return 'Dieses Fahrzeug steht '.implode(' und ', $parts).'. Es lässt sich deshalb nicht entfernen.';
    }

    /**
     * What a correction of a car something rests on is asked with (D-546): its answers move, its orders do not.
     *
     * @param  array{documents: list<array{id: int, label: string, href: string}>, orders: int}  $lock
     */
    public static function impactLine(array $lock): string
    {
        $parts = [];

        if ($lock['documents'] !== []) {
            $names = array_column($lock['documents'], 'label');
            $parts[] = (count($names) === 1 ? 'im Gutachten ' : 'in den Gutachten ').self::listed($names);
        }

        if ($lock['orders'] > 0) {
            $parts[] = $lock['orders'] === 1 ? 'in einer Bestellung' : 'in '.$lock['orders'].' Bestellungen';
        }

        return 'Dieses Fahrzeug steht '.implode(' und ', $parts).'. Eine Korrektur ändert die Antworten im Shop – vor dem Speichern siehst du, wie viele, und gibst einen kurzen Grund an.'
            .($lock['orders'] > 0 ? ' Bestellungen behalten die Angaben vom Kauf.' : '');
    }

    /**
     * The details as the correction form shows them: text, the build window as `MM.JJJJ`.
     *
     * @return array<string, string>
     */
    public static function form(Vehicle $vehicle): array
    {
        // The period as the car records it (D-516): `MM.JJJJ`, or the year alone where the month is not known.
        $part = static fn (mixed $year, mixed $month): string => $year === null ? '' : ($month === null ? (string) $year : sprintf('%02d.%04d', (int) $month, (int) $year));

        return [
            'make' => (string) $vehicle->make,
            'model' => (string) $vehicle->model,
            'variant' => (string) $vehicle->variant,
            'type_designation' => (string) $vehicle->getAttribute('type_designation'),
            'hsn' => (string) $vehicle->hsn,
            'tsn' => (string) $vehicle->tsn,
            'eg_number' => (string) $vehicle->getAttribute('eg_nummer_raw'),
            'power_kw' => $vehicle->getAttribute('power_kw') === null ? '' : (string) $vehicle->getAttribute('power_kw'),
            'build_from' => $part($vehicle->build_from_year, $vehicle->build_from_month),
            'build_to' => $part($vehicle->build_to_year, $vehicle->build_to_month),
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
        $row = DB::table('vehicles')->where('id', $id)->when($lock, static fn ($q) => $q->lockForUpdate())->first([...self::FIELDS, 'build_from_year', 'build_from_month', 'build_to_year', 'build_to_month', 'source_page']);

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
