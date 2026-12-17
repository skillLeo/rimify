<?php

declare(strict_types=1);

use App\Models\AdminUser;
use App\Models\AuditLog;
use App\Models\Setting;
use App\Services\Content\ShopTexts;
use Database\Seeders\AccessSeeder;
use Database\Seeders\CommerceSeeder;
use Database\Seeders\ContentSeeder;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia;

/*
 * Every page's standard texts (the client's list Storefront 2.1, item 17; B4, D-538): the fixed headings, sentences, buttons and
 * hints of the shop, worded in Inhalte › Texte like the home page's. The defaults are one file per page, read by the page and by
 * the admin alike; a page carries only what an admin changed, so an untouched shop prints exactly what it printed before (the
 * pages' snapshot tests prove the markup); a save reaches the next page at once. What stays as it is — what a Gutachten allows,
 * the verdicts, the legal wording — stands under its page with its reason, and is still found where it was found.
 */

/** @return array<string, string> every page text's default, by key, as the pages read them */
function pageTextDefaults(): array
{
    $defaults = [];

    foreach (glob(resource_path('texts/shop/*.json')) ?: [] as $file) {
        /** @var array<string, string> $texts */
        $texts = json_decode((string) file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);

        foreach ($texts as $key => $default) {
            // A key lives in its own page's file: the page imports only that one.
            expect(ShopTexts::groupOf($key))->toBe(basename($file, '.json'));
            $defaults[$key] = $default;
        }
    }

    return $defaults;
}

/** @return list<string> the shop's code: every page and component, no test */
function shopSources(): array
{
    $files = [];
    $walk = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(resource_path('js'), FilesystemIterator::SKIP_DOTS));

    foreach ($walk as $file) {
        $path = (string) $file;

        if (preg_match('/\.(vue|ts)$/', $path) === 1 && preg_match('/\.(test|spec)\.ts$|__snapshots__/', $path) !== 1) {
            $files[] = $path;
        }
    }

    sort($files);

    return $files;
}

function textsWriter(): AdminUser
{
    return AdminUser::query()->where('email', 'super-admin@rimify.test')->firstOrFail();
}

it('knows every text the pages print: each under its page, with its kind, room for its default and the placeholders it carries', function (): void {
    $defaults = pageTextDefaults();
    /** @var array{pages: array<string, string>, texts: array<string, array<string, mixed>>} $meta */
    $meta = json_decode((string) file_get_contents(resource_path('texts/shop.meta.json')), true, 512, JSON_THROW_ON_ERROR);
    $catalogue = ShopTexts::catalogue();

    expect(count($defaults))->toBeGreaterThan(500)
        // No text without its details, and no details for a text no page has.
        ->and(array_keys($meta['texts']))->toEqualCanonicalizing(array_keys($defaults))
        ->and(count($catalogue))->toBe(count(ShopTexts::CATALOGUE) + count($defaults))
        // The RIMIFY-Check's answers stand first, as before.
        ->and(array_key_first($catalogue))->toBe('check.freigegeben.titel');

    foreach ($defaults as $key => $default) {
        $def = $catalogue[$key];
        preg_match_all('/\{[a-z0-9]+\}/', $default, $found);

        expect(trim($default))->not->toBe('', $key)
            ->and($def['page'])->toBe(ShopTexts::PAGES[ShopTexts::groupOf($key)][0], $key)
            ->and($def['label'])->not->toBe('', $key)
            ->and(mb_strlen($default))->toBeLessThanOrEqual($def['max'], $key)
            ->and($def['placeholders'])->toEqualCanonicalizing(array_values(array_unique($found[0])), $key)
            // A default passes the rules it sets for the admin's wording.
            ->and(ShopTexts::problem($key, $default))->toBeNull($key);
    }
});

it('has every key a page asks for in the files that page reads, and no key that no page asks for', function (): void {
    $defaults = pageTextDefaults();
    $asked = [];

    foreach (shopSources() as $file) {
        $code = (string) file_get_contents($file);

        if (preg_match_all('/\btx\(/', $code) === 0) {
            continue;
        }

        $relative = substr($file, strlen(resource_path('js')) + 1);
        preg_match_all('#import \w+ from \'[./]*texts/shop/([a-z0-9-]+)\.json\'#', $code, $imports);
        preg_match_all('/\btx\(\s*\'([a-z0-9.-]+)\'/', $code, $calls);

        // Every key is written out where it is used: one a search through the code finds.
        expect(preg_match_all('/\btx\(/', $code))->toBe(count($calls[1]), $relative.' asks for a text by a key it builds');

        foreach ($calls[1] as $key) {
            expect(in_array(ShopTexts::groupOf($key), $imports[1], true))->toBeTrue($relative.' asks for '.$key.' without reading its page’s file')
                ->and(array_key_exists($key, $defaults))->toBeTrue($relative.' asks for '.$key.', which no file holds');
            $asked[$key] = true;
        }
    }

    expect(array_values(array_diff(array_keys($defaults), array_keys($asked))))->toBe([]);
});

it('still finds every locked text in the file it names, under a page the admin shows, each with its reason', function (): void {
    $names = array_map(static fn (array $about): string => $about[0], ShopTexts::PAGES);
    $count = 0;

    foreach (ShopTexts::locked() as $page => $items) {
        expect($names)->toContain($page);

        foreach ($items as $item) {
            $code = html_entity_decode((string) file_get_contents(resource_path('js/'.$item['file'])), ENT_QUOTES | ENT_HTML5);

            if ($item['whole'] ?? false) {
                // A component that stays as it is with all its texts: none of them became a key.
                expect(preg_match('/\btx\(/', $code))->toBe(0, $item['file'])
                    ->and(trim($item['reason']))->not->toBe('');
                $count++;

                continue;
            }

            // The values stand as placeholders in the list and as expressions in the code; the spaces as the template has them.
            $pattern = implode('.+?', array_map(
                static fn (string $piece): string => (string) preg_replace('/\s+/', '\s+', preg_quote(trim($piece), '/')),
                preg_split('/\{[a-z0-9]+\}/', $item['text']) ?: [],
            ));

            expect(preg_match('/'.$pattern.'/su', $code))->toBe(1, $item['file'].': „'.$item['text'].'“')
                ->and(trim($item['reason']))->not->toBe('');
            $count++;
        }
    }

    expect($count)->toBeGreaterThan(50);
});

it('gives a shop page none of the wordings while nobody changed a word, and the admin’s words from the next page on', function (): void {
    $this->seed([CommerceSeeder::class, AccessSeeder::class, ContentSeeder::class]);

    test()->get('/kontakt')->assertOk()->assertInertia(fn (AssertableInertia $page) => $page->where('shopTexts', []));
    // The precondition: the shop read the wordings once and keeps them.
    expect(Cache::has(ShopTexts::CACHE))->toBeTrue();

    test()->actingAs(textsWriter(), 'admin')->from('/admin/texte')
        ->put('/admin/texte/kontakt.betreff', ['value' => 'Worum geht es?'])
        ->assertRedirect('/admin/texte')->assertSessionHasNoErrors();
    // The RIMIFY-Check's own wordings travel with the product page's box, not with every page.
    test()->actingAs(textsWriter(), 'admin')->put('/admin/texte/check.freigegeben.satz', ['value' => 'Passt an deinen {fahrzeug}.'])
        ->assertSessionHasNoErrors();

    test()->get('/kontakt')->assertInertia(fn (AssertableInertia $page) => $page->where('shopTexts', ['kontakt.betreff' => 'Worum geht es?']));

    test()->actingAs(textsWriter(), 'admin')->delete('/admin/texte/kontakt.betreff')->assertSessionHasNoErrors();

    test()->get('/kontakt')->assertInertia(fn (AssertableInertia $page) => $page->where('shopTexts', []));
    expect(AuditLog::query()->where('description', 'shop_text.updated')->count())->toBe(2)
        ->and(AuditLog::query()->where('description', 'shop_text.restored')->count())->toBe(1);
});

it('saves the text of a page whose name carries a hyphen, and shows it as the admin’s own', function (): void {
    $this->seed([AccessSeeder::class]);

    test()->actingAs(textsWriter(), 'admin')->from('/admin/texte')
        ->put('/admin/texte/check-seite.alles-zur-felge-auf-der', ['value' => 'Zur Produktseite'])
        ->assertRedirect('/admin/texte')->assertSessionHasNoErrors();

    expect(Setting::query()->whereKey('text.check-seite.alles-zur-felge-auf-der')->value('value'))->toBe('Zur Produktseite');

    $page = test()->actingAs(textsWriter(), 'admin')->get('/admin/texte');
    $groups = collect($page->inertiaProps('groups'));
    $text = collect($groups->firstWhere('key', 'check-seite')['texts'])->firstWhere('key', 'check-seite.alles-zur-felge-auf-der');

    // The admin's own pages carry no shop texts: they print none.
    $page->assertInertia(fn (AssertableInertia $page) => $page->missing('shopTexts'));

    expect($text['own'])->toBe('Zur Produktseite')
        ->and($text['default'])->toBe('Alles zur Felge auf der Produktseite');
});

it('refuses a page text without the values it carries, a value the shop does not know, and a text too long', function (string $key, string $value, string $said): void {
    $this->seed([AccessSeeder::class]);

    test()->actingAs(textsWriter(), 'admin')->from('/admin/texte')
        ->put('/admin/texte/'.$key, ['value' => $value])
        ->assertRedirect('/admin/texte')->assertSessionHasErrors(['value' => $said]);

    expect(Setting::query()->whereKey('text.'.$key)->exists())->toBeFalse();
})->with([
    'a value left out' => ['vergleich.anzahl-von-hoechstzahl', '{anzahl} Felgen', 'Der Text muss {hoechstzahl} enthalten – dort setzt der Shop den Wert ein.'],
    'a value unknown' => ['vergleich.anzahl-von-hoechstzahl', '{anzahl} von {max}', 'Erlaubt sind nur {anzahl} und {hoechstzahl} – „{max}“ kennt der Shop nicht.'],
    'a text without values' => ['kontakt.betreff', 'Betreff {thema}', 'Dieser Text kennt keine Platzhalter in geschweiften Klammern.'],
    'too long' => ['kontakt.betreff', str_repeat('a', 41), 'Höchstens 40 Zeichen.'],
]);

it('lists the pages in the order a customer walks them, each with its texts, where to look and what stays as it is', function (): void {
    $this->seed([AccessSeeder::class]);

    $groups = collect(test()->actingAs(textsWriter(), 'admin')->get('/admin/texte')->assertOk()->inertiaProps('groups'));
    $locked = array_sum(array_map(count(...), ShopTexts::locked()));

    expect($groups->pluck('key')->all())->toBe(array_values(array_intersect(array_keys(ShopTexts::PAGES), $groups->pluck('key')->all())))
        ->and($groups->pluck('key')->take(3)->all())->toBe(['check', 'kopf', 'startseite'])
        ->and($groups->sum(fn (array $group): int => count($group['texts'])))->toBe(count(ShopTexts::catalogue()))
        ->and($groups->sum(fn (array $group): int => count($group['locked'])))->toBe($locked)
        ->and($groups->firstWhere('key', 'warenkorb')['view'])->toBe('/warenkorb')
        // An order's page needs its number: no address to open.
        ->and($groups->firstWhere('key', 'bestellung')['view'])->toBeNull()
        // The order button's words are the law's.
        ->and(collect($groups->firstWhere('key', 'kasse')['locked'])->pluck('reason')->implode(' '))->toContain('§ 312j')
        // The RIMIFY-Check box's own texts stay with it, named in words under the product page.
        ->and(collect($groups->firstWhere('key', 'produkt')['locked'])->where('whole', true)->pluck('text')->implode(' '))->toContain('RIMIFY-Check-Box');
});
