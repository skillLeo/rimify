<?php

declare(strict_types=1);

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

/**
 * The vehicle selector's search (D-531): what was typed, and — once a make or a model is chosen — the part of the tree
 * it searches in. Nothing here writes; the shop's own data is read.
 */
class VehicleSearchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'q' => ['required', 'string', 'max:64'],
            'marke' => ['sometimes', 'nullable', 'string', 'max:64'],
            'modell' => ['sometimes', 'nullable', 'string', 'max:64'],
        ];
    }

    public function term(): string
    {
        return (string) $this->validated('q');
    }

    public function make(): ?string
    {
        $make = trim((string) $this->validated('marke', ''));

        return $make === '' ? null : $make;
    }

    public function model(): ?string
    {
        $model = trim((string) $this->validated('modell', ''));

        // A model is only a place in the tree under its make.
        return $model === '' || $this->make() === null ? null : $model;
    }
}
