<?php

declare(strict_types=1);

use App\Models\Vehicle;
use App\Services\Storefront\VehicleSearch;

/**
 * The vehicle selector's search (the client's list „Storefront 2.1“, #15, D-531): Hersteller, Modell, Form, Typ, Name,
 * HSN and TSN, ignoring case and spaces. „E36“ stands in the list's Typ and names — never in its model —, which is why
 * a search over make and model never found the car. Every value here is made up: the key numbers name no real car.
 */
function searchCar(string $make, string $model, ?string $type, string $name, string $hsn, string $tsn, ?string $form = 'Limousine'): Vehicle
{
    return Vehicle::factory()->create([
        'make' => $make, 'model' => $model, 'type_designation' => $type, 'variant' => $name,
        'body_form' => $form, 'body_form_raw' => $form, 'hsn' => $hsn, 'tsn' => $tsn,
    ]);
}

/**
 * @return list<string>
 */
function foundNames(string $query, string $extra = ''): array
{
    $cars = test()->getJson('/api/v1/vehicles/search?q='.rawurlencode($query).$extra)->assertOk()->json('cars');

    return collect($cars)->map(static fn (array $car): string => $car['make'].' '.$car['model'].' · '.$car['variant'])->sort()->values()->all();
}

beforeEach(function (): void {
    searchCar('BMW', '3er Reihe', '3/C (E36)', '316i', '9901', 'A01', 'Coupé');
    searchCar('BMW', '3er Reihe', '3/C (E36)', '318is', '9901', 'A02', 'Coupé');
    searchCar('BMW', '3er Reihe', '3/B (E36)', '316i', '9901', 'A03');
    searchCar('BMW', '3er Reihe', '3/L (E46)', '316i', '9901', 'A04');
    searchCar('BMW', 'Z3', 'R/C', 'Z3 1.8 Roadster (E36/7)', '9901', 'A05', 'Cabrio');
    searchCar('Mercedes', 'E-Klasse', '124', 'E 36 AMG', '9902', 'B01');
    searchCar('Volkswagen', 'Golf', null, 'Golf 1.4', '9903', 'C01', null);
});

it('finds „E36“ in the Typ and in the names — the 3er, the Z3 and the E 36 AMG, never the E46', function (): void {
    expect(foundNames('e36'))->toBe([
        'BMW 3er Reihe · 316i',
        'BMW 3er Reihe · 316i',
        'BMW 3er Reihe · 318is',
        'BMW Z3 · Z3 1.8 Roadster (E36/7)',
        'Mercedes E-Klasse · E 36 AMG',
    ]);
});

it('ignores case and spaces: „E 36“ and „E36“ find what „e36“ finds', function (string $query): void {
    expect(foundNames($query))->toBe(foundNames('e36'));
})->with(['E 36', 'E36', ' e36 ']);

it('takes every word on its own: „3er e36“ and „316i e36“', function (): void {
    expect(foundNames('3er e36'))->toBe(['BMW 3er Reihe · 316i', 'BMW 3er Reihe · 316i', 'BMW 3er Reihe · 318is'])
        ->and(foundNames('316i e36'))->toBe(['BMW 3er Reihe · 316i', 'BMW 3er Reihe · 316i'])
        ->and(foundNames('316I E46'))->toBe(['BMW 3er Reihe · 316i']);
});

it('finds a car by its key numbers, as they are read off the papers', function (string $query): void {
    expect(foundNames($query))->toBe(['Mercedes E-Klasse · E 36 AMG']);
})->with(['9902 b01', '9902B01', '9902/B01', 'b01']);

it('finds by Hersteller, Modell and Form too', function (): void {
    expect(foundNames('golf'))->toBe(['Volkswagen Golf · Golf 1.4'])
        ->and(foundNames('mercedes'))->toBe(['Mercedes E-Klasse · E 36 AMG'])
        ->and(foundNames('coupé 316'))->toBe(['BMW 3er Reihe · 316i']);
});

it('searches inside the make or the model once one is chosen', function (): void {
    expect(foundNames('e36', '&marke=Mercedes'))->toBe(['Mercedes E-Klasse · E 36 AMG'])
        ->and(foundNames('e36', '&marke=BMW&modell=Z3'))->toBe(['BMW Z3 · Z3 1.8 Roadster (E36/7)'])
        // A model without its make is no place in the tree: the whole list is searched.
        ->and(foundNames('e36', '&modell=Z3'))->toHaveCount(5);
});

it('draws a hit as the tree draws the car, with the make and the model it stands under', function (): void {
    $car = $this->getJson('/api/v1/vehicles/search?q=318is')->assertOk()->json('cars.0');

    expect($car)->toHaveKeys(['id', 'variant', 'typeDesignation', 'hsn', 'tsn', 'buildWindow', 'powerKw', 'form', 'needsReview', 'make', 'model'])
        ->and($car['typeDesignation'])->toBe('3/C (E36)')
        ->and($car['form'])->toBe('Coupé');
});

it('above a page of hits, says where they stand instead — Marke, Modell, Form, Typ, with a count', function (): void {
    Vehicle::factory()->count(VehicleSearch::CARS)->create([
        'make' => 'BMW', 'model' => '3er Reihe', 'type_designation' => '3/C (E36)', 'variant' => '320i',
        'body_form' => 'Coupé', 'body_form_raw' => 'Coupé', 'hsn' => '9904', 'tsn' => 'D01',
    ]);

    $answer = $this->getJson('/api/v1/vehicles/search?q=e36')->assertOk()->json();

    expect($answer['total'])->toBe(VehicleSearch::CARS + 5)
        ->and($answer['cars'])->toBe([])
        ->and($answer['moreGroups'])->toBeFalse()
        ->and($answer['groups'])->toBe([
            ['make' => 'BMW', 'model' => '3er Reihe', 'form' => 'Coupé', 'type' => '3/C (E36)', 'count' => VehicleSearch::CARS + 2],
            ['make' => 'BMW', 'model' => '3er Reihe', 'form' => 'Limousine', 'type' => '3/B (E36)', 'count' => 1],
            ['make' => 'BMW', 'model' => 'Z3', 'form' => 'Cabrio', 'type' => 'R/C', 'count' => 1],
            ['make' => 'Mercedes', 'model' => 'E-Klasse', 'form' => 'Limousine', 'type' => '124', 'count' => 1],
        ]);
});

it('never finds a removed car, nor anything for one letter', function (): void {
    Vehicle::query()->where('variant', '318is')->firstOrFail()->delete();

    expect(foundNames('318is'))->toBe([])
        ->and(foundNames('e'))->toBe([])
        ->and(foundNames('3 '))->toBe([]);
});

it('reads a % or an _ as the character, never as a wildcard', function (): void {
    expect(foundNames('%%'))->toBe([])
        ->and(foundNames('3_c'))->toBe([])
        ->and(foundNames('e%6'))->toBe([]);
});

it('asks for something typed', function (): void {
    $this->getJson('/api/v1/vehicles/search')->assertUnprocessable()->assertJsonValidationErrors('q');
    $this->getJson('/api/v1/vehicles/search?q='.str_repeat('a', 65))->assertUnprocessable();
});
