<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enums\VehicleSource;
use App\Models\AdminUser;
use App\Models\ApprovalDocument;
use App\Models\Vehicle;
use App\Services\Admin\Approvals\DocumentConditions;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/**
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

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        if (! $this->fromDocument()) {
            return parent::rules();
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
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        if (! $this->fromDocument()) {
            return parent::messages();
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
        ];
    }

    public function withValidator(Validator $validator): void
    {
        if (! $this->fromDocument()) {
            parent::withValidator($validator);
        }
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

    /** Another car with this HSN, TSN and variant — a removed one included (R-04), this one never. */
    public function twin(): ?Vehicle
    {
        $vehicle = $this->route('vehicle');

        return Vehicle::withTrashed()
            ->where('hsn', str_pad((string) $this->validated('hsn'), 4, '0', STR_PAD_LEFT))
            ->where('tsn', mb_strtoupper((string) $this->validated('tsn')))
            ->where('variant', trim((string) $this->validated('variant')))
            ->when($vehicle instanceof Vehicle, static fn ($q) => $q->whereKeyNot($vehicle instanceof Vehicle ? $vehicle->id : 0))
            ->first();
    }
}
