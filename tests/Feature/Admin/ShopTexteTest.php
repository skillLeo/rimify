<?php

declare(strict_types=1);

use App\Enums\CatalogueStatus;
use App\Models\AdminUser;
use App\Models\AuditLog;
use App\Models\Setting;
use App\Models\WheelModel;
use App\Services\Content\ShopTexts;
use Database\Seeders\AccessSeeder;
use Database\Seeders\CommerceSeeder;
use Database\Seeders\ContentSeeder;
use Database\Seeders\KomplettradOptionsSeeder;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Tests\Support\Storefront\KomplettradFixture;

/*
 * Inhalte › Texte (the client's lists: Storefront 2.1 items 12 and 17; D-528): the RIMIFY-Check's four answers, each a title naming
 * the car and one sentence. Untouched, the shop says what it said before; a change is live at once and leaves one Protokoll entry;
 * a wording the box cannot say — without the car, with a placeholder it does not know — is refused; and only a role that may edit
 * and publish writes.
 */
beforeEach(function (): void {
    $this->seed([CommerceSeeder::class, AccessSeeder::class, ContentSeeder::class, KomplettradOptionsSeeder::class]);
});

function textsAdmin(string $role = 'super-admin'): AdminUser
{
    return AdminUser::query()->where('email', $role.'@rimify.test')->firstOrFail();
}

it('lists the RIMIFY-Check’s nine texts with their defaults, to a reader of Inhalte, and to nobody else', function (): void {
    test()->actingAs(textsAdmin(), 'admin')->get('/admin/texte')->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
        ->component('Admin/Texte/Index')
        ->where('groups.0.page', 'RIMIFY-Check')
        ->has('groups.0.texts', 9)
        ->where('groups.0.texts.0.key', 'check.freigegeben.titel')
        ->where('groups.0.texts.0.default', 'Freigegeben für {fahrzeug}')
        ->where('groups.0.texts.0.own', null)
        ->where('can.update', true));

    test()->actingAs(textsAdmin('support-agent'), 'admin')->get('/admin/texte')->assertForbidden();
});

it('says what it said before while nobody changed a word', function (): void {
    expect(app(ShopTexts::class)->group('check.'))->toBe([
        'freigegeben.titel' => 'Freigegeben für {fahrzeug}',
        'freigegeben.satz' => '',
        'auflagen.titel' => 'Mit Auflagen freigegeben für {fahrzeug}',
        'auflagen.satz' => '',
        'offen.titel' => 'Noch nicht bestätigt für {fahrzeug}',
        'offen.satz' => '',
        'nicht.titel' => 'Nicht freigegeben für {fahrzeug}',
        'nicht.satz' => '',
        'reifen.hinweis' => 'Für einige Reifengrößen gelten Auflagen – siehe unten.',
    ]);
});

it('saves a wording live, with one Protokoll entry naming the old and the new, and puts the default back on „Standard wiederherstellen“', function (): void {
    $admin = textsAdmin();

    test()->actingAs($admin, 'admin')->from('/admin/texte')
        ->put('/admin/texte/check.freigegeben.satz', ['value' => '  Die Felge darf an deinen {fahrzeug}.  '])
        ->assertRedirect('/admin/texte')->assertSessionHasNoErrors();

    expect(app(ShopTexts::class)->get('check.freigegeben.satz'))->toBe('Die Felge darf an deinen {fahrzeug}.');

    $entry = AuditLog::query()->where('description', 'shop_text.updated')->latest('id')->firstOrFail();

    // By its pairs: MySQL hands a JSON object back in an order of its own (keys by length), MariaDB as written.
    expect($entry->properties->all())->toEqual(['key' => 'check.freigegeben.satz', 'old' => '', 'new' => 'Die Felge darf an deinen {fahrzeug}.'])
        ->and($entry->causer_id)->toBe($admin->id);

    test()->actingAs($admin, 'admin')->from('/admin/texte')->delete('/admin/texte/check.freigegeben.satz')->assertRedirect('/admin/texte');

    expect(app(ShopTexts::class)->get('check.freigegeben.satz'))->toBe('')
        ->and(Setting::query()->whereKey('text.check.freigegeben.satz')->exists())->toBeFalse()
        ->and(AuditLog::query()->where('description', 'shop_text.restored')->count())->toBe(1);

    // Saving the wording that already stands writes nothing to the Protokoll.
    test()->actingAs($admin, 'admin')->put('/admin/texte/check.freigegeben.satz', ['value' => '']);

    expect(AuditLog::query()->where('description', 'like', 'shop_text.%')->count())->toBe(2);
});

it('refuses a title without the car, a placeholder the shop does not know, a line break and a text too long', function (string $key, string $value, string $said): void {
    test()->actingAs(textsAdmin(), 'admin')->from('/admin/texte')
        ->put('/admin/texte/'.$key, ['value' => $value])
        ->assertRedirect('/admin/texte')->assertSessionHasErrors(['value' => $said]);

    expect(Setting::query()->whereKey('text.'.$key)->exists())->toBeFalse();
})->with([
    'no car' => ['check.freigegeben.titel', 'Freigegeben', 'Der Titel muss {fahrzeug} enthalten: der RIMIFY-Check nennt immer das Fahrzeug, für das er gilt.'],
    'unknown placeholder' => ['check.nicht.titel', 'Nicht für {auto} – {fahrzeug}', 'Erlaubt ist nur {fahrzeug} – „{auto}“ kennt der Shop nicht.'],
    'line break' => ['check.auflagen.satz', "Zwei\nZeilen", 'Bitte in einer Zeile, ohne Zeilenumbruch.'],
    'too long' => ['check.offen.satz', str_repeat('a', ShopTexts::SENTENCE_MAX + 1), 'Höchstens '.ShopTexts::SENTENCE_MAX.' Zeichen.'],
]);

it('refuses every write to a role that may not publish, and knows no other key (R-11)', function (): void {
    $role = (int) DB::table('roles')->where('name', 'content-editor')->value('id');
    DB::table('role_permissions')->where('role_id', $role)->where('module', 'content')->where('action', 'publish')->update(['allowed' => false]);
    $editor = textsAdmin('content-editor');

    test()->actingAs($editor, 'admin')->put('/admin/texte/check.freigegeben.titel', ['value' => 'Passt an {fahrzeug}'])->assertForbidden();
    test()->actingAs($editor, 'admin')->delete('/admin/texte/check.freigegeben.titel')->assertForbidden();
    test()->actingAs(textsAdmin(), 'admin')->put('/admin/texte/check.unbekannt.titel', ['value' => 'x'])->assertNotFound();

    expect(Setting::query()->where('key', 'like', 'text.%')->count())->toBe(0);
});

it('gives the product page the admin’s words for the box, and the rim’s own colour and Abnahme with its answer', function (): void {
    $fx = KomplettradFixture::permitted();
    WheelModel::query()->whereKey($fx->config->wheel_model_id)->update(['is_demo' => false, 'status' => CatalogueStatus::Published->value]);
    app(ShopTexts::class)->save('check.freigegeben.titel', 'Passt an deinen {fahrzeug}');

    $page = test()->withCookies($fx->cookies())->get('/felgen/'.$fx->config->wheelModel?->slug)->assertOk()->viewData('page');
    $config = collect($page['props']['configs'])->firstWhere('id', $fx->config->id);

    expect($page['props']['checkTexts']['freigegeben.titel'])->toBe('Passt an deinen {fahrzeug}')
        ->and($page['props']['checkTexts']['nicht.titel'])->toBe('Nicht freigegeben für {fahrzeug}')
        ->and($config['verdict'])->toHaveKeys(['wheelHint', 'wheelEntry'])
        ->and($config['verdict']['wheelEntry'])->toBeBool();
});
