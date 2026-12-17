<?php

declare(strict_types=1);

use App\Services\Storefront\MegaMenu;
use Database\Seeders\AccessSeeder;
use Database\Seeders\CommerceSeeder;
use Database\Seeders\ContentSeeder;

/*
 * Storefront 2.1 item 2 (D-525): the Felgen menu opens onto brands, sizes and the cheapest models — no column „Nach
 * Fahrzeug“ and no list of car makes behind it, on the desktop and the phone alike; the car is chosen in „Fahrzeug wählen“.
 */
it('shares the Felgen menu without a list of car makes', function (): void {
    $this->seed([CommerceSeeder::class, AccessSeeder::class, ContentSeeder::class]);
    MegaMenu::forget();

    $mega = $this->get('/felgen')->assertOk()->viewData('page')['props']['mega'];

    expect(array_keys($mega))->toBe(['brands', 'sizes', 'popular'])
        ->and(json_encode($mega, JSON_THROW_ON_ERROR))->not->toContain('felgen-suchen?marke=');
});
