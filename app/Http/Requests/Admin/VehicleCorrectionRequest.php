<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Domain\Fitment\Support\BuildPeriod;
use App\Enums\VehicleSource;
use App\Models\AdminUser;
use App\Models\ApprovalDocument;
use App\Models\Vehicle;
use App\Services\Admin\Approvals\DocumentConditions;
use App\Services\Admin\Vehicles\VehicleCorrection;
use App\Support\VehicleName;
use Carbon\CarbonImmutable;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
 * Correcting a vehicle (the admin audit's F-17; B3, D-537; every car since D-546). A car of the vehicle list — or a
 * development car — is corrected in the papers' fields too, but as the list records it: a build period may name a year
 * without its month (D-516), and the power may stay empty where the list has none. A short `reason` goes with every
 * correction; the controller asks for it where a released Gutachten or an order rests on the car.
 *
 * Correcting a vehicle a person added (the admin audit's F-17; B3, D-537). A car typed by hand: the same fields, rules and
 * sentences as typing it (ManualVehicleRequest), and the twin it may not become is any other car with its HSN, TSN and
 * variant, never itself. A car typed from a Gutachten: what the document names — maker, trade name, variant, Fahrzeugtyp,
 * the EG number as printed, body style, drive — and the page; never key numbers, which no Gutachten prints.
 * Authorised as a change to the vehicle (VehiclePolicy::update); whether this vehicle may still be corrected is the
 * controller's question, asked again under a lock (VehicleCorrection::refusal).
 */
class VehicleCorrectionRequest extends ManualVehicleRequest
{
    public function authorize(): bool
    {
        $user = $this->user('admin');
        $vehicle = $this->route('vehicle');

        return $user instanceof AdminUser && $vehicle instanceof Vehicle && $user->can('update', $vehicle);
    }

    /** Whether the car was typed from a Gutachten: its form is the document's, not the papers'. */
    public function fromDocument(): bool
    {
        $vehicle = $this->route('vehicle');

        return $vehicle instanceof Vehicle && $vehicle->getAttribute('source') === VehicleSource::Gutachten->value;
    }

    /** Whether the car comes from the vehicle list (or the development data): its period as the list records it. */
    public function fromList(): bool
    {
        $vehicle = $this->route('vehicle');

        return $vehicle instanceof Vehicle && VehicleCorrection::fromList($vehicle);
    }

    /** `06.2014` or `2014`: a year alone is a month the list does not know (D-516). */
    public const YEAR_OR_MONTH = '/^(?:(0?[1-9]|1[0-2])[.,\/])?(\d{4})$/';

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        $reason = ['reason' => ['nullable', 'string', 'max:500']];

        if ($this->fromList()) {
            return [
                ...parent::rules(),
                'power_kw' => ['nullable', 'integer', 'min:10', 'max:1000'],
                'build_from' => ['required', 'string', 'regex:'.self::YEAR_OR_MONTH],
                'build_to' => ['nullable', 'string', 'regex:'.self::YEAR_OR_MONTH],
                ...$reason,
            ];
        }

        if (! $this->fromDocument()) {
            return [...parent::rules(), ...$reason];
        }

        $vehicle = $this->route('vehicle');
        $pages = $vehicle instanceof Vehicle ? ApprovalDocument::query()->whereKey($vehicle->getAttribute('source_document_id'))->value('page_count') : null;

        return [
            'make' => ['required', 'string', 'max:60'],
            'model' => ['required', 'string', 'max:80'],
            'variant' => ['nullable', 'string', 'max:80'],
            'type_designation' => ['required', 'string', 'max:32'],
            'eg_number' => ['required', 'string', 'max:64'],
            'body_form' => ['nullable', 'string', Rule::in(DocumentConditions::BODY_FORMS)],
            'drive_axle' => ['nullable', 'string', Rule::in(array_values(array_diff(DocumentConditions::DRIVES, ['Allradlenkung'])))],
            'source_page' => ['required', 'integer', 'min:1', ...($pages === null ? [] : ['max:'.(int) $pages])],
            ...$reason,
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        $reason = ['reason.max' => 'Der Grund ist zu lang – höchstens 500 Zeichen.'];

        if ($this->fromList()) {
            return [
                ...parent::messages(),
                'build_from.required' => 'Trag ein, ab wann das Fahrzeug gebaut wird: Monat und Jahr, etwa 06.2014, oder nur das Jahr.',
                'build_from.regex' => 'Bitte Monat und Jahr, etwa 06.2014, oder nur das Jahr, etwa 2014.',
                'build_to.regex' => 'Bitte Monat und Jahr, etwa 03.2019, nur das Jahr – oder leer, wenn es noch gebaut wird.',
                ...$reason,
            ];
        }

        if (! $this->fromDocument()) {
            return [...parent::messages(), ...$reason];
        }

        return [
            'make.required' => 'Trag den Hersteller ein, so wie das Gutachten ihn nennt.',
            'model.required' => 'Trag die Handelsbezeichnung ein, so wie das Gutachten sie nennt.',
            'type_designation.required' => 'Trag den Fahrzeugtyp ein, etwa „3C“.',
            'eg_number.required' => 'Trag die EG-Typgenehmigungsnummer ein, mit der Erweiterung.',
            'body_form.in' => 'Wähl eine Karosserie aus der Liste oder „Nennt das Gutachten nicht“.',
            'drive_axle.in' => 'Wähl einen Antrieb aus der Liste oder „Nennt das Gutachten nicht“.',
            'source_page.required' => 'Auf welcher Seite des Gutachtens steht das Fahrzeug?',
            'source_page.min' => 'Die Seite beginnt bei 1.',
            'source_page.max' => 'Das Gutachten hat nur :max Seiten.',
            '*.max' => 'Das ist zu lang.',
            '*.integer' => 'Bitte eine ganze Zahl.',
            ...$reason,
        ];
    }

    public function withValidator(Validator $validator): void
    {
        if ($this->fromList()) {
            $validator->after(function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                $period = $this->period();
                $last = CarbonImmutable::now()->year + 2;

                foreach (['build_from' => $period->fromYear, 'build_to' => $period->toYear] as $field => $year) {
                    if ($year !== null && ($year < self::FIRST_YEAR || $year > $last)) {
                        $validator->errors()->add($field, 'Bitte ein Jahr zwischen '.self::FIRST_YEAR.' und '.$last.'.');

                        return;
                    }
                }

                $from = $period->possibleFrom();
                $to = $period->possibleTo();

                if ($from !== null && $to !== null && $to < $from) {
                    $validator->errors()->add('build_to', 'Das Bauende liegt vor dem Baubeginn.');

                    return;
                }

                $twin = $this->twin();

                if ($twin !== null) {
                    $validator->errors()->add('variant', 'Ein Fahrzeug mit dieser HSN, TSN und Variante gibt es schon: '.VehicleName::from($twin).'. Ist es ein anderes Fahrzeug, gib eine eigene Variante an.');
                }
            });

            return;
        }

        if (! $this->fromDocument()) {
            parent::withValidator($validator);
        }
    }

    /** The build period as typed: a year alone leaves its month unknown (D-516); an empty end is still built (R-02). */
    public function period(): BuildPeriod
    {
        $part = function (string $key): array {
            $value = trim((string) ($this->input($key) ?? ''));

            return preg_match(self::YEAR_OR_MONTH, $value, $m) === 1 ? [(int) $m[2], $m[1] === '' ? null : (int) $m[1]] : [null, null];
        };
        [$fromYear, $fromMonth] = $part('build_from');
        [$toYear, $toMonth] = $part('build_to');

        return new BuildPeriod($fromYear, $fromMonth, $toYear, $toMonth);
    }

    /**
     * A car of the vehicle list as the form says it, in the vehicle's columns: the papers' fields and the period as its parts,
     * with the dates every comparison reads — the part of the window that is certain (D-516).
     *
     * @return array<string, mixed>
     */
    public function listCar(): array
    {
        $car = $this->car();
        $period = $this->period();

        return [
            ...array_intersect_key($car, array_flip(['make', 'model', 'variant', 'type_designation', 'hsn', 'tsn', 'eg_nummer_raw', 'body_form', 'drive_axle'])),
            'power_kw' => $this->validated('power_kw') === null ? null : (int) $this->validated('power_kw'),
            'build_from' => $period->certainFrom()?->format('Y-m-d'),
            'build_to' => $period->certainTo()?->format('Y-m-d'),
            'build_from_year' => $period->fromYear,
            'build_from_month' => $period->fromMonth,
            'build_to_year' => $period->toYear,
            'build_to_month' => $period->toMonth,
        ];
    }

    public function reason(): ?string
    {
        $reason = trim((string) ($this->validated('reason') ?? ''));

        return $reason === '' ? null : $reason;
    }

    /**
     * A car typed from a Gutachten as the form says it, in the vehicle's columns (the papers' form is car()).
     *
     * @return array{make: string, model: string, variant: string, type_designation: string|null, eg_nummer_raw: string|null, body_form: string|null, drive_axle: string|null, source_page: int}
     */
    public function documentCar(): array
    {
        $text = fn (string $key): ?string => ($value = trim((string) ($this->validated($key) ?? ''))) === '' ? null : $value;

        return [
            'make' => (string) $text('make'),
            'model' => (string) $text('model'),
            'variant' => (string) $text('variant'),
            'type_designation' => $text('type_designation'),
            'eg_nummer_raw' => $text('eg_number'),
            'body_form' => $text('body_form'),
            'drive_axle' => $text('drive_axle'),
            'source_page' => (int) $this->validated('source_page'),
        ];
    }

    /**
     * Another car with this HSN, TSN and variant — a removed one included (R-04), this one never. A correction that keeps the
     * car's own key makes no twin: the list may hold two cars under one key, each with its own number (D-517).
     */
    public function twin(): ?Vehicle
    {
        $vehicle = $this->route('vehicle');

        if ($vehicle instanceof Vehicle
            && (string) $vehicle->hsn === str_pad((string) $this->validated('hsn'), 4, '0', STR_PAD_LEFT)
            && mb_strtoupper((string) $vehicle->tsn) === mb_strtoupper((string) $this->validated('tsn'))
            && trim((string) $vehicle->variant) === trim((string) $this->validated('variant'))) {
            return null;
        }

        return Vehicle::withTrashed()
            ->where('hsn', str_pad((string) $this->validated('hsn'), 4, '0', STR_PAD_LEFT))
            ->where('tsn', mb_strtoupper((string) $this->validated('tsn')))
            ->where('variant', trim((string) $this->validated('variant')))
            ->when($vehicle instanceof Vehicle, static fn ($q) => $q->whereKeyNot($vehicle instanceof Vehicle ? $vehicle->id : 0))
            ->first();
    }
}
