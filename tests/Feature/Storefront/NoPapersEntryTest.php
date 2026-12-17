<?php

declare(strict_types=1);

use App\Domain\Storefront\PapersBook;
use Database\Seeders\AccessSeeder;
use Database\Seeders\CommerceSeeder;
use Database\Seeders\KomplettradOptionsSeeder;
use Illuminate\Support\Facades\DB;
use Tests\Support\Storefront\KomplettradFixture;

/*
 * D-524 (Storefront 2.1 items 1 and 8, the client's lists after the meeting of 09.12.2026): the shop asks the customer for
 * no figure from the Zulassungsbescheinigung — no „Werte aus der Zulassungsbescheinigung eintragen“, no dialog, no endpoint,
 * and a figure an old cookie still holds is used nowhere. This fails if any of it comes back: in the customer code, or in
 * what the shop sends for a car whose tyres wait for exactly those figures.
 */
const PAPERS_ENTRY_WORDS = [
    'Werte aus der Zulassungsbescheinigung eintragen',
    'Werte eintragen',
    'Werte aus deiner Zulassungsbescheinigung',
    'Werte übernehmen',
    'Werte löschen',
    'Wo stehen die Werte?',
    'Steht in deinen Papieren ein anderer Wert?',
    'Reifen aus den Feldern 15.1 und 15.2 eintragen',
];

beforeEach(function (): void {
    $this->seed([CommerceSeeder::class, AccessSeeder::class, KomplettradOptionsSeeder::class]);
});

/** @return list<string> the customer code: the shop's pages and components, and the PHP that speaks to the customer */
function customerSources(): array
{
    $root = dirname(__DIR__, 3);
    $files = [];

    foreach (['resources/js', 'app/Domain', 'app/Services/Storefront', 'app/Http/Controllers/Storefront', 'resources/views'] as $dir) {
        $walk = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root.'/'.$dir, FilesystemIterator::SKIP_DOTS));

        foreach ($walk as $file) {
            $path = str_replace($root.'/', '', (string) $file);

            // The admin's own screens and the tests are not what a customer reads.
            if (preg_match('#/Admin/|\.test\.ts$|\.spec\.ts$#', $path) === 1 || preg_match('/\.(vue|ts|php)$/', $path) !== 1) {
                continue;
            }

            $files[] = $path;
        }
    }

    return $files;
}

it('has none of the papers entry in the customer code', function (): void {
    $root = dirname(__DIR__, 3);
    $found = [];

    foreach (customerSources() as $path) {
        $content = (string) file_get_contents($root.'/'.$path);

        foreach (PAPERS_ENTRY_WORDS as $words) {
            if (str_contains($content, $words)) {
                $found[] = "{$path}: {$words}";
            }
        }
    }

    expect(count(customerSources()))->toBeGreaterThan(100)
        ->and($found)->toBe([])
        ->and(is_file($root.'/resources/js/Components/Product/PapersForm.vue'))->toBeFalse();
});

it('sends none of it for a car whose tyres wait for the figures of its papers, whatever an old cookie holds', function (): void {
    $fx = KomplettradFixture::permitted();
    // The car as one typed from a Gutachten: none of the figures of its papers — and a document that limits by axle load
    // (D-289), exactly where the dialog used to open.
    $fx->vehicle->forceFill(['axle_load_front_kg' => null, 'axle_load_rear_kg' => null, 'max_speed_kmh' => null, 'needs_review' => true])->save();
    DB::table('approval_documents')->where('id', $fx->document->id)->update(['counted_axle_limit_kg' => 1160, 'counted_axle_limit_page' => 3, 'tyre_index_source' => null]);
    $slug = $fx->config->wheelModel->slug;
    $old = "{$fx->vehicle->id}.800.800.250.140.p91W.p95Y";

    foreach (['/felgen', "/felgen/{$slug}", "/rimify-check?felge={$slug}&groesse={$fx->config->id}"] as $url) {
        foreach ([null, $old] as $cookie) {
            $request = $this->withCookies($fx->cookies());
            $page = ($cookie === null ? $request : $request->withUnencryptedCookie(PapersBook::COOKIE, $cookie))->get($url)->assertOk();
            $props = json_encode($page->viewData('page')['props'], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);

            foreach (PAPERS_ENTRY_WORDS as $words) {
                expect($props)->not->toContain($words);
            }

            // The tyres still wait: the old cookie's figures answer nothing.
            if ($url === "/felgen/{$slug}") {
                $verdict = collect($page->viewData('page')['props']['configs'])->firstWhere('id', $fx->config->id)['verdict'];

                expect($verdict['sellable'])->toBeFalse()
                    ->and($verdict['tyre']['owed'] ?? [])->not->toBe([]);
            }
        }
    }
});

it('has no endpoint for the figures any more, and writes no cookie for them', function (): void {
    $fx = KomplettradFixture::permitted();

    // Nothing answers the old address with a write: refused as a route that does not exist (404) or not for this method (405).
    foreach (['post', 'delete'] as $method) {
        $response = $this->{$method}("/fahrzeug/{$fx->vehicle->id}/papiere", ['axle_front_kg' => 1100, 'axle_rear_kg' => 1100, 'top_speed_kmh' => 250]);

        expect($response->getStatusCode())->toBeIn([404, 405])
            ->and(collect($response->headers->getCookies())->map->getName()->all())->not->toContain(PapersBook::COOKIE);
    }
});
