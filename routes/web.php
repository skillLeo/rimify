<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\AbdeckungController;
use App\Http\Controllers\Admin\AdminLoginController;
use App\Http\Controllers\Admin\AdminPreferencesController;
use App\Http\Controllers\Admin\AdminProfileController;
use App\Http\Controllers\Admin\AnfragenController;
use App\Http\Controllers\Admin\AuflagenController;
use App\Http\Controllers\Admin\BenachrichtigungenController;
use App\Http\Controllers\Admin\BenutzerController;
use App\Http\Controllers\Admin\BestellungenController;
use App\Http\Controllers\Admin\BewertungenController;
use App\Http\Controllers\Admin\DemoDataController;
use App\Http\Controllers\Admin\EinladungController;
use App\Http\Controllers\Admin\EmailController;
use App\Http\Controllers\Admin\ErstattungController;
use App\Http\Controllers\Admin\FahrzeugeController;
use App\Http\Controllers\Admin\FahrzeugImportController;
use App\Http\Controllers\Admin\FelgenController as AdminFelgenController;
use App\Http\Controllers\Admin\FelgenSterneController;
use App\Http\Controllers\Admin\FragenController;
use App\Http\Controllers\Admin\GutachtenAngabenController;
use App\Http\Controllers\Admin\GutachtenAuflagenController;
use App\Http\Controllers\Admin\GutachtenController;
use App\Http\Controllers\Admin\GutachtenErfassungController;
use App\Http\Controllers\Admin\GutachtenFahrzeugController;
use App\Http\Controllers\Admin\GutachtenPdfsController;
use App\Http\Controllers\Admin\GutachtenSucheController;
use App\Http\Controllers\Admin\KatalogImportController;
use App\Http\Controllers\Admin\KonflikteController;
use App\Http\Controllers\Admin\MarkenController;
use App\Http\Controllers\Admin\MeistgekaufteFelgenController;
use App\Http\Controllers\Admin\NachfrageController;
use App\Http\Controllers\Admin\NachrichtenController;
use App\Http\Controllers\Admin\NavigationController;
use App\Http\Controllers\Admin\ProtokollController;
use App\Http\Controllers\Admin\RatgeberController as AdminRatgeberController;
use App\Http\Controllers\Admin\RdksPreiseController;
use App\Http\Controllers\Admin\RechnungsnummernController;
use App\Http\Controllers\Admin\ReifenController;
use App\Http\Controllers\Admin\ReifenModellController;
use App\Http\Controllers\Admin\ReviewController;
use App\Http\Controllers\Admin\RollenController;
use App\Http\Controllers\Admin\RueckbuchungenController;
use App\Http\Controllers\Admin\SavedViewsController;
use App\Http\Controllers\Admin\SeitenController;
use App\Http\Controllers\Admin\SpeicherController;
use App\Http\Controllers\Admin\SudoController;
use App\Http\Controllers\Admin\SystemController;
use App\Http\Controllers\Admin\TexteController;
use App\Http\Controllers\Admin\UebersichtController;
use App\Http\Controllers\Admin\UploadController;
use App\Http\Controllers\Admin\VerkaeuferVersandController;
use App\Http\Controllers\Admin\VersandartenController;
use App\Http\Controllers\Admin\VersandController;
use App\Http\Controllers\Admin\WasFehltController;
use App\Http\Controllers\Admin\WuchtgewichteController;
use App\Http\Controllers\Admin\ZahlungController;
use App\Http\Controllers\Admin\ZuruecksetzenController;
use App\Http\Controllers\Admin\ZweiFaktorController;
use App\Http\Controllers\Api\FitmentCountController;
use App\Http\Controllers\Api\FitmentNotifyController;
use App\Http\Controllers\Api\PlzController;
use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\VehicleTreeController;
use App\Http\Controllers\DesignController;
use App\Http\Controllers\Storefront\BeispielGutachtenController;
use App\Http\Controllers\Storefront\BenachrichtigungController;
use App\Http\Controllers\Storefront\BestellungController;
use App\Http\Controllers\Storefront\BestellungLinkController;
use App\Http\Controllers\Storefront\BewertungController;
use App\Http\Controllers\Storefront\CheckController;
use App\Http\Controllers\Storefront\FahrzeugAufbauController;
use App\Http\Controllers\Storefront\FahrzeugController;
use App\Http\Controllers\Storefront\FaqController;
use App\Http\Controllers\Storefront\FehlerVorschauController;
use App\Http\Controllers\Storefront\FelgenController;
use App\Http\Controllers\Storefront\FelgenrechnerController;
use App\Http\Controllers\Storefront\KasseController;
use App\Http\Controllers\Storefront\KasseZahlungController;
use App\Http\Controllers\Storefront\KomplettradController;
use App\Http\Controllers\Storefront\KontaktController;
use App\Http\Controllers\Storefront\KontoController;
use App\Http\Controllers\Storefront\PaymentWebhookController;
use App\Http\Controllers\Storefront\RatgeberController;
use App\Http\Controllers\Storefront\RechnungController;
use App\Http\Controllers\Storefront\RechtlichesController;
use App\Http\Controllers\Storefront\RobotsController;
use App\Http\Controllers\Storefront\SesWebhookController;
use App\Http\Controllers\Storefront\SitemapController;
use App\Http\Controllers\Storefront\StartseiteController;
use App\Http\Controllers\Storefront\TestzahlungController;
use App\Http\Controllers\Storefront\VergleichController;
use App\Http\Controllers\Storefront\VorschauController;
use App\Http\Controllers\Storefront\WarenkorbController;
use App\Http\Controllers\Storefront\WiderrufsformularController;
use App\Http\Middleware\EnsureAdminMay;
use App\Http\Middleware\EnsureResetPermitted;
use App\Http\Middleware\EnsureSudo;
use App\Http\Middleware\EnsureTwoFactorSetUp;
use App\Http\Requests\Admin\WheelStatusRequest;
use App\Models\MailSetting;
use App\Models\PaymentSetting;
use App\Models\ShippingMethod;
use App\Models\StorageSetting;
use App\Services\Reset\TestEnvironment;
use App\Support\Seller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
 * Paths are German because the audience is German and a URL is read (CONTRIBUTING.md §6). Route NAMES
 * are the stable identifier — the header state machine, the nav table and every test match on the
 * name, so a path can be changed without touching anything else.
 */

// ── Storefront ───────────────────────────────────────────────────────────────────────────────

// Crawlers welcome on the live shop only; every other copy turns them away (RobotsController).
Route::get('/robots.txt', RobotsController::class)->name('robots');

Route::get('/', [StartseiteController::class, 'index'])->name('startseite');
// The Blog (the client's #10, D-230): the index, and the articles at the address the guides have always had.
Route::get('/blog', [RatgeberController::class, 'index'])->name('blog.index');
Route::redirect('/ratgeber', '/blog', 301)->name('ratgeber.index');
Route::get('/ratgeber/{slug}', RatgeberController::class)->name('ratgeber.show');
// The public pages for search engines; robots.txt names it on the live shop only.
Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');
Route::get('/felgenrechner', [FelgenrechnerController::class, 'index'])->name('felgenrechner.index');

Route::get('/felgen-suchen', [FelgenController::class, 'suchen'])->name('felgen.suchen');
Route::get('/felgen', [FelgenController::class, 'index'])->name('felgen.index');
Route::get('/felgen/{model}', [FelgenController::class, 'show'])->name('felgen.show');
// An example document opens through the page that marks it (decision 6, D-239); any other document has none.
Route::get('/gutachten/{document}/beispiel', [BeispielGutachtenController::class, 'show'])->whereNumber('document')->name('gutachten.beispiel');
// Up to four wheels side by side; the keys travel in `?f=` so a comparison is a link.
Route::get('/vergleich', [VergleichController::class, 'index'])->name('vergleich.index');

// The Komplettrad, step by step (the Gutachten rework §9): Felge, Reifen, Extras, Warenkorb.
Route::get('/komplettraeder', [KomplettradController::class, 'show'])->name('komplettrad.show');

Route::get('/rimify-check', [CheckController::class, 'index'])->name('check.index');
Route::get('/rimify-check/ergebnis/{token}', [CheckController::class, 'ergebnis'])->name('check.ergebnis');
// „RIMIFY-Check drucken“: the answer for the chosen car and one wheel, frozen under a token (29.09.2026).
Route::post('/rimify-check/ergebnis', [CheckController::class, 'store'])->middleware('throttle:shop-check')->name('check.ergebnis.store');

/*
 * Choosing the vehicle. A POST because it writes state, and rate-limited because the key-number
 * lookup is the one unauthenticated endpoint that reads the vehicle table by arbitrary input.
 */
Route::middleware('throttle:shop-fahrzeug')->group(function (): void {
    Route::post('/fahrzeug', [FahrzeugController::class, 'store'])->name('fahrzeug.store');
    Route::post('/fahrzeug/schluesselnummern', [FahrzeugController::class, 'resolve'])
        ->name('fahrzeug.resolve');
    // Karosserieform and Antrieb from the owner, where the vehicle data has neither (the operator's last prompt §1.1).
    Route::post('/fahrzeug/{vehicle}/aufbau', [FahrzeugAufbauController::class, 'store'])->whereNumber('vehicle')->name('fahrzeug.aufbau.store');
    Route::delete('/fahrzeug/{vehicle}/aufbau', [FahrzeugAufbauController::class, 'destroy'])->whereNumber('vehicle')->name('fahrzeug.aufbau.destroy');
});

Route::delete('/fahrzeug', [FahrzeugController::class, 'destroy'])->name('fahrzeug.destroy');

Route::get('/warenkorb', [WarenkorbController::class, 'index'])->name('warenkorb.index');
Route::post('/warenkorb', [WarenkorbController::class, 'store'])->name('warenkorb.store');
Route::patch('/warenkorb/{line}', [WarenkorbController::class, 'update'])->name('warenkorb.update');
Route::delete('/warenkorb/{line}', [WarenkorbController::class, 'destroy'])->name('warenkorb.destroy');
// A Komplettrad line: its Wuchtgewichte colour, and the way back to Felgen only (docs/specs/komplettrad.md §4.10).
Route::patch('/warenkorb/{line}/gewichte', [WarenkorbController::class, 'weights'])->name('warenkorb.gewichte');
Route::delete('/warenkorb/{line}/reifen', [WarenkorbController::class, 'destroyTyre'])->name('warenkorb.reifen.destroy');
Route::get('/kasse', [KasseController::class, 'index'])->name('kasse.index');
// The RDKS answer (§5.3): the server stores it with the quote and re-renders the totals itself.
Route::patch('/kasse/rdks', [KasseController::class, 'rdks'])->middleware('throttle:shop-kasse-rdks')->name('kasse.rdks');
// The shipping method the customer chooses before the order button (D-449): priced and shown again by the server.
Route::patch('/kasse/versand', [KasseController::class, 'shipping'])->middleware('throttle:shop-kasse-versand')->name('kasse.versand');
// Refuses every order while nothing binding can happen (ACCURACY.md D4); it never writes a row.
Route::post('/kasse', [KasseController::class, 'store'])->middleware('throttle:shop-kasse')->name('kasse.store');
// „Zahlungspflichtig bestellen“ with Stripe: the basket decided again, the order written, its PaymentIntent (JSON).
Route::post('/kasse/zahlung', [KasseZahlungController::class, 'store'])->middleware('throttle:shop-kasse')->name('kasse.zahlung');
// The sandbox's payment page (App\Payments\SandboxGateway): by its signed link only, and only where
// the review is on (TestPaymentRequest). The POST carries the same signature in its query string.
Route::get('/kasse/testzahlung/{order}', [TestzahlungController::class, 'show'])->whereUuid('order')->middleware('signed')->name('kasse.testzahlung');
Route::post('/kasse/testzahlung/{order}', [TestzahlungController::class, 'store'])->whereUuid('order')->middleware(['signed', 'throttle:shop-testzahlung'])->name('kasse.testzahlung.store');
// The order by its public id (his admin item 18, D-354): a UUID in place of the number, the signature kept as before.
Route::get('/bestellung/{order}', [BestellungController::class, 'show'])->whereUuid('order')->name('bestellung.show');
// The way back from an expired order link (D-240): number and address, and a fresh link goes to that address.
Route::post('/bestellung/link', [BestellungLinkController::class, 'store'])->middleware('throttle:shop-bestelllink')->name('bestellung.link');
// Mein Konto (Block G §2): offered after a paid order with one click; guest checkout stays the default.
Route::post('/bestellung/{order}/konto', [KontoController::class, 'offer'])->whereUuid('order')->middleware('throttle:shop-konto')->name('bestellung.konto');
Route::middleware('guest:customer')->group(function (): void {
    Route::get('/konto/anmelden', [KontoController::class, 'create'])->name('konto.anmelden');
    Route::post('/konto/anmelden', [KontoController::class, 'login'])->middleware('throttle:shop-konto')->name('konto.login');
    Route::get('/konto/passwort-vergessen', [KontoController::class, 'forgot'])->name('konto.vergessen');
    Route::post('/konto/passwort-vergessen', [KontoController::class, 'sendLink'])->middleware('throttle:shop-konto')->name('konto.vergessen.senden');
});
Route::get('/konto/passwort/{account}', [KontoController::class, 'editPassword'])->whereNumber('account')->middleware('signed')->name('konto.passwort');
Route::post('/konto/passwort/{account}', [KontoController::class, 'updatePassword'])->whereNumber('account')->middleware(['signed', 'throttle:shop-konto'])->name('konto.passwort.setzen');
Route::middleware('auth:customer')->group(function (): void {
    Route::get('/konto', [KontoController::class, 'show'])->name('konto');
    Route::post('/konto/abmelden', [KontoController::class, 'logout'])->name('konto.abmelden');
    Route::delete('/konto', [KontoController::class, 'destroy'])->name('konto.loeschen');
});
// An invoice's PDF from the private disk, by its signed link only (Invoices::link).
Route::get('/rechnung/{number}', RechnungController::class)->where('number', '[A-Z-]+[0-9]+')->middleware(['signed', 'throttle:shop-api'])->name('rechnung.show');
// #19, D-103: the review invitation's page — signed, the link is the proof of purchase; the form goes back to it.
Route::get('/bewertung/{order}', [BewertungController::class, 'show'])->whereUuid('order')->middleware(['signed', 'throttle:shop-api'])->name('bewertung.show');
Route::post('/bewertung/{order}', [BewertungController::class, 'store'])->whereUuid('order')->middleware(['signed', 'throttle:shop-bewertung'])->name('bewertung.store');
// The confirmation page asks while the payment is being confirmed; it reads the order, it never pays it.
Route::get('/bestellung/{order}/status', [BestellungController::class, 'status'])->whereUuid('order')->middleware('throttle:shop-api')->name('bestellung.status');
// The payment provider's signed webhook (outside the CSRF check, bootstrap/app.php): stored raw, 200, work queued.
Route::post('/webhooks/{provider}', PaymentWebhookController::class)->whereIn('provider', ['stripe'])->name('webhooks.payment');
// Amazon SES's bounces and complaints, by SNS (outside the CSRF check): the signature and the configured topic are the
// authorization (SesNotificationRequest).
Route::post('/webhooks/ses', SesWebhookController::class)->middleware('throttle:shop-ses-meldungen')->name('webhooks.ses');

/*
 * The JSON endpoints the shell calls. They sit in the web group on purpose: the session and the
 * vehicle cookie are what most of them answer about, and a GET carries no CSRF token to check.
 */
Route::prefix('api/v1')->name('api.')->group(function (): void {
    // Asked as the customer types: its own counter, so a long query never costs them the vehicle picker.
    Route::get('/search', SearchController::class)->middleware('throttle:shop-suche')->name('search');
    // The vehicle selector's search, asked as the customer types: the same counter (D-531).
    Route::get('/vehicles/search', [VehicleTreeController::class, 'search'])->middleware('throttle:shop-suche')->name('vehicles.search');

    Route::middleware('throttle:shop-api')->group(function (): void {
        Route::get('/vehicles/models', [VehicleTreeController::class, 'models'])->name('vehicles.models');
        Route::get('/vehicles/variants', [VehicleTreeController::class, 'variants'])->name('vehicles.variants');
        Route::get('/fitment/count', FitmentCountController::class)->name('fitment.count');
        // The checkout's Ort for a PLZ (GeoNames, CC BY 4.0): places only, never a guess.
        Route::get('/plz/{plz}', PlzController::class)->where('plz', '[0-9]{5}')->name('plz');
        // Writes a row and sends a mail: a tighter limit than the read endpoints.
        Route::post('/fitment/notify', FitmentNotifyController::class)->middleware('throttle:shop-benachrichtigung')->name('fitment.notify');
    });
});

// The two links a subscription mail carries (F2); tokens, no session.
Route::get('/benachrichtigung/bestaetigen/{token}', [BenachrichtigungController::class, 'bestaetigen'])
    ->name('benachrichtigung.bestaetigen');
Route::get('/benachrichtigung/abmelden/{token}', [BenachrichtigungController::class, 'abmelden'])
    ->name('benachrichtigung.abmelden');

Route::get('/faq', FaqController::class)->name('faq');
Route::get('/kontakt', [KontaktController::class, 'index'])->name('kontakt');
// The contact form (#12, D-123): writes a row and sends two mails, so a visitor gets a handful a minute.
Route::post('/kontakt', [KontaktController::class, 'store'])->middleware('throttle:shop-kontakt')->name('kontakt.store');
// The statute's model form (Art. 246a § 1 Abs. 2 EGBGB), before the CMS pages' catch-all.
Route::get('/rechtliches/widerrufsformular', WiderrufsformularController::class)->name('rechtliches.widerrufsformular');
Route::get('/rechtliches/{slug?}', RechtlichesController::class)->name('rechtliches');

// A page's draft in the real shop, for the Inhalte editor and whoever it shares the link with. The
// signature is the permission (it expires); no login, never indexed, framable by our own origin only.
Route::get('/vorschau/seite/{page}', VorschauController::class)
    ->whereNumber('page')
    ->middleware(['signed', 'throttle:60,1,vorschau-seite'])
    ->name('vorschau.seite');

/*
 * The design specimen: every token and every component in every state, on one page. It exists so
 * a component is reviewed once, in isolation, before a page is built on it. Local and test
 * environments only — it is not part of the shop.
 */
if (app()->environment(['local', 'testing'])) {
    Route::get('/__design', DesignController::class)->name('design');
}

// An error page opened on purpose — the 500 above all, which otherwise takes a real failure to see. Test environments
// only (ErrorPagePolicy); in the live shop the address is the 404 every unknown one is (D-243).
Route::get('/__fehlerseite/{status}', FehlerVorschauController::class)->whereNumber('status')->name('fehler.vorschau');

// ── Admin ────────────────────────────────────────────────────────────────────────────────────
//
// Guests are redirected here by bootstrap/app.php, so the path is fixed by that setting too.

/*
 * Unmatched paths land here rather than in the router's own 404, so the request still passes
 * through the web middleware: the session, the device split and the shared Inertia props all
 * exist when the error page renders, and the 404 keeps the header, the basket and the vehicle.
 */
Route::fallback(static fn () => abort(404));

// The whole panel answers 404 where `rimify.admin.enabled` is false — the preview server while it
// is being built. Enforced by EnsureAdminPanelEnabled at the front of the web group, not here:
// as route middleware it was sorted after `Authenticate` and lost to the sign-in redirect.
Route::prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/anmelden', [AdminLoginController::class, 'create'])
        ->middleware('guest:admin')
        ->name('anmelden');

    // The attempt itself. Throttled inside the Form Request per address AND per IP, so one person
    // guessing at one account cannot lock every other admin out by using their address.
    Route::post('/anmelden', [AdminLoginController::class, 'store'])
        ->middleware('guest:admin')
        ->name('anmelden.store');

    // The second step (D-514): only after the password, which the session remembers for five minutes. Throttled in its
    // Form Request per account; this one only keeps a flood off the server.
    Route::post('/anmelden/code', [AdminLoginController::class, 'challenge'])
        ->middleware(['guest:admin', 'throttle:anmelden-code'])
        ->name('anmelden.code');

    // Accepting an invitation: the link in the e-mail. Not behind `auth:admin` — the person has no
    // account until they accept — and throttled, because the token is the only thing they present.
    Route::get('/einladung/{token}', [EinladungController::class, 'show'])
        ->middleware('guest:admin')
        ->where('token', '[A-Za-z0-9_-]{20,128}')
        ->name('einladung');
    Route::post('/einladung/{token}', [EinladungController::class, 'accept'])
        ->middleware(['guest:admin', 'throttle:6,1,einladung-annehmen'])
        ->where('token', '[A-Za-z0-9_-]{20,128}')
        ->name('einladung.annehmen');

    // EnsureTwoFactorSetUp: a Super-Admin without a second factor reaches only its setup and the way out (D-514).
    Route::middleware(['auth:admin', EnsureTwoFactorSetUp::class])->group(function (): void {
        Route::post('/abmelden', [AdminLoginController::class, 'destroy'])->name('abmelden');

        // Bestätigung in zwei Schritten (D-514): your own, like Profil — nothing here takes an id. Every page and change
        // asks for the password again (EnsureSudo), the first setup too: a session someone else holds must not set up a
        // second factor of its own and lock the owner out.
        Route::middleware(EnsureSudo::class)->group(function (): void {
            Route::get('/zwei-faktor/einrichten', [ZweiFaktorController::class, 'show'])->name('zwei-faktor.einrichten');
            Route::post('/zwei-faktor/einrichten', [ZweiFaktorController::class, 'store'])
                ->middleware('throttle:10,1,zwei-faktor-bestaetigen')
                ->name('zwei-faktor.bestaetigen');
            Route::get('/zwei-faktor/neu', [ZweiFaktorController::class, 'replace'])->name('zwei-faktor.neu');
            Route::post('/zwei-faktor/wiederherstellungscodes', [ZweiFaktorController::class, 'recoveryCodes'])
                ->middleware('throttle:6,1,zwei-faktor-codes')
                ->name('zwei-faktor.codes');
            Route::delete('/zwei-faktor', [ZweiFaktorController::class, 'destroy'])
                ->middleware('throttle:6,1,zwei-faktor-aus')
                ->name('zwei-faktor.aus');
        });

        // The signed-in person's own account and panel layout. Every admin may reach their own and
        // nobody else's: nothing here takes an id, so there is nothing to point at another row.
        Route::get('/profil', [AdminProfileController::class, 'show'])->name('profil');
        Route::put('/profil/passwort', [AdminProfileController::class, 'updatePassword'])
            ->middleware('throttle:6,1,profil-passwort')
            ->name('profil.passwort');
        Route::patch('/ansicht', [AdminPreferencesController::class, 'update'])->name('ansicht');

        // Every page names the permission it needs (EnsureAdminMay): the rail hides what a role may
        // not open, but a pasted URL must still be refused on the server (R-11). Übersicht is every
        // admin's and filters its own figures by permission.
        Route::get('/', UebersichtController::class)->name('uebersicht');
        Route::get('/uebersicht/export', [UebersichtController::class, 'export'])
            ->middleware(EnsureAdminMay::class.':reports,export')
            ->name('uebersicht.export');
        Route::get('/gutachten', [GutachtenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':approvals,view')
            ->name('gutachten.index');
        // Gutachten-Erfassung (the review release §4.3): the PDF and the document's facts, the
        // Verwendungsbereich rows, the preview, the Freigabe — each asked of ApprovalDocumentPolicy
        // through its Form Request. `/neu` and `/suche` are fixed segments, never a `{document}`.
        Route::get('/gutachten/neu', [GutachtenController::class, 'create'])->name('gutachten.create');
        Route::post('/gutachten', [GutachtenController::class, 'store'])->middleware('throttle:30,1,gutachten-store')->name('gutachten.store');
        Route::get('/gutachten/suche/fahrzeuge', [GutachtenSucheController::class, 'vehicles'])->middleware('throttle:120,1,gutachten-suche-fahrzeuge')->name('gutachten.suche.fahrzeuge');
        Route::get('/gutachten/suche/felgen', [GutachtenSucheController::class, 'wheels'])->middleware('throttle:120,1,gutachten-suche-felgen')->name('gutachten.suche.felgen');
        Route::get('/gutachten/{document}', [GutachtenController::class, 'show'])->whereNumber('document')->name('gutachten.show');
        // „Ansehen“ (Admin 2.1 Nr. 2, D-533): a Fassung in the five steps, to read, without a new one.
        Route::get('/gutachten/{document}/ansehen', [GutachtenController::class, 'view'])->whereNumber('document')->name('gutachten.ansehen');
        Route::get('/gutachten/{document}/pdf', [GutachtenErfassungController::class, 'pdf'])->whereNumber('document')->name('gutachten.pdf');
        // The five steps' saves (the Gutachten rework, Phase 2): each answers with the state the page redraws from.
        Route::put('/gutachten/{document}/erfassung/felge', [GutachtenErfassungController::class, 'wheel'])->whereNumber('document')->name('gutachten.erfassung.felge');
        // A code deleted from the whole paper: where it stands first, then everywhere at once (the client's request of 12.11.2026, G; D-461).
        Route::get('/gutachten/{document}/erfassung/codes/verwendung', [GutachtenErfassungController::class, 'codeUsage'])->whereNumber('document')->name('gutachten.erfassung.code.verwendung');
        Route::post('/gutachten/{document}/erfassung/codes/loeschen', [GutachtenErfassungController::class, 'deleteCode'])->whereNumber('document')->name('gutachten.erfassung.code.loeschen');
        Route::post('/gutachten/{document}/erfassung/kombinationen', [GutachtenErfassungController::class, 'addCombination'])->whereNumber('document')->name('gutachten.erfassung.kombination.add');
        Route::put('/gutachten/{document}/erfassung/kombinationen/{combination}', [GutachtenErfassungController::class, 'changeCombination'])->whereNumber(['document', 'combination'])->name('gutachten.erfassung.kombination.change');
        Route::delete('/gutachten/{document}/erfassung/kombinationen/{combination}', [GutachtenErfassungController::class, 'removeCombination'])->whereNumber(['document', 'combination'])->name('gutachten.erfassung.kombination.remove');
        Route::post('/gutachten/{document}/erfassung/zellen', [GutachtenErfassungController::class, 'addCell'])->whereNumber('document')->name('gutachten.erfassung.zelle.add');
        Route::delete('/gutachten/{document}/erfassung/fahrzeuge/{entry}/zelle', [GutachtenErfassungController::class, 'removeCell'])->whereNumber(['document', 'entry'])->name('gutachten.erfassung.zelle.remove');
        Route::post('/gutachten/{document}/erfassung/fahrzeuge', [GutachtenErfassungController::class, 'addCars'])->whereNumber('document')->name('gutachten.erfassung.fahrzeuge');
        Route::get('/gutachten/{document}/erfassung/fahrzeuge/{entry}', [GutachtenErfassungController::class, 'car'])->whereNumber(['document', 'entry'])->name('gutachten.erfassung.fahrzeug');
        Route::put('/gutachten/{document}/erfassung/fahrzeuge/{entry}', [GutachtenErfassungController::class, 'saveCar'])->whereNumber(['document', 'entry'])->name('gutachten.erfassung.fahrzeug.speichern');
        Route::delete('/gutachten/{document}/erfassung/fahrzeuge/{entry}', [GutachtenErfassungController::class, 'removeCar'])->whereNumber(['document', 'entry'])->name('gutachten.erfassung.fahrzeug.entfernen');
        Route::post('/gutachten/{document}/erfassung/fahrzeuge/{entry}/kopieren', [GutachtenErfassungController::class, 'copy'])->whereNumber(['document', 'entry'])->name('gutachten.erfassung.fahrzeug.kopieren');
        Route::post('/gutachten/{document}/erfassung/fahrzeuge/{entry}/geprueft', [GutachtenErfassungController::class, 'confirmCar'])->whereNumber(['document', 'entry'])->name('gutachten.erfassung.fahrzeug.geprueft');
        Route::put('/gutachten/{document}', [GutachtenController::class, 'update'])->whereNumber('document')->name('gutachten.update');
        Route::post('/gutachten/{document}/freigeben', [GutachtenController::class, 'release'])->whereNumber('document')->name('gutachten.freigeben');
        // „Sind alle Anlagen und alle Fahrzeuge erfasst?“ for a released document (D-227).
        Route::post('/gutachten/{document}/vollstaendigkeit', [GutachtenController::class, 'completeness'])->whereNumber('document')->name('gutachten.vollstaendigkeit');
        // The paper's PDFs (D-494): a further one, a label and date, hidden or shown, the order — on a released paper too.
        Route::post('/gutachten/{document}/pdfs', [GutachtenPdfsController::class, 'store'])->whereNumber('document')->middleware('throttle:30,1,gutachten-pdfs')->name('gutachten.pdfs.store');
        Route::put('/gutachten/{document}/pdfs/{file?}', [GutachtenPdfsController::class, 'update'])->whereNumber(['document', 'file'])->name('gutachten.pdfs.update');
        Route::post('/gutachten/{document}/pdfs/{file}/sichtbar', [GutachtenPdfsController::class, 'visible'])->whereNumber(['document', 'file'])->name('gutachten.pdfs.visible');
        Route::put('/gutachten/{document}/pdfs-reihenfolge', [GutachtenPdfsController::class, 'order'])->whereNumber('document')->name('gutachten.pdfs.order');
        // The way back into a released document: a draft revision holding all it holds (ADMIN-GEFUNDEN 510).
        Route::post('/gutachten/{document}/neue-fassung', [GutachtenController::class, 'revise'])->whereNumber('document')->name('gutachten.neue-fassung');
        // A car exactly as the document names it — no HSN or TSN, none made up (Block C, item 7).
        Route::post('/gutachten/{document}/fahrzeuge', [GutachtenFahrzeugController::class, 'store'])->whereNumber('document')->middleware('throttle:30,1,gutachten-fahrzeuge-store')->name('gutachten.fahrzeuge.store');
        // A Gutachten's own Auflagenverzeichnis (the corrections memo §1): its codes, written while it is a draft.
        Route::post('/gutachten/{document}/auflagen', [GutachtenAuflagenController::class, 'store'])->whereNumber('document')->name('gutachten.auflagen.store');
        Route::post('/gutachten/{document}/auflagen/stapel', [GutachtenAuflagenController::class, 'batch'])->whereNumber('document')->name('gutachten.auflagen.stapel');
        Route::put('/gutachten/{document}/auflagen/{condition}', [GutachtenAuflagenController::class, 'update'])->whereNumber(['document', 'condition'])->name('gutachten.auflage.update');
        // #23, D-104: how loud one Auflage is in the shop — on a released document too (ApprovalDocumentPolicy::setLevels).
        Route::put('/gutachten/{document}/auflagen/{condition}/farbe', [GutachtenAuflagenController::class, 'colour'])->whereNumber(['document', 'condition'])->name('gutachten.auflagen.farbe');
        Route::put('/gutachten/{document}/auflagen/{condition}/stufe', [GutachtenAuflagenController::class, 'level'])->whereNumber(['document', 'condition'])->name('gutachten.auflage.stufe');
        Route::delete('/gutachten/{document}/auflagen/{condition}', [GutachtenAuflagenController::class, 'destroy'])->whereNumber(['document', 'condition'])->name('gutachten.auflage.entfernen');
        // A load-index limit that differs from the table, confirmed as printed with a reason.
        // What it states beside its codes (the corrections memo §4): Befestigungsmittel, Pflichthinweise, Nacharbeit mit Maßen.
        Route::post('/gutachten/{document}/befestigungsmittel', [GutachtenAngabenController::class, 'store'])->whereNumber('document')->name('gutachten.befestigungsmittel.store');
        Route::delete('/gutachten/{document}/befestigungsmittel/{fastener}', [GutachtenAngabenController::class, 'destroyFastener'])->whereNumber(['document', 'fastener'])->name('gutachten.befestigungsmittel.entfernen');
        Route::post('/gutachten/{document}/hinweise', [GutachtenAngabenController::class, 'store'])->whereNumber('document')->name('gutachten.hinweis.store');
        Route::delete('/gutachten/{document}/hinweise/{notice}', [GutachtenAngabenController::class, 'destroyNotice'])->whereNumber(['document', 'notice'])->name('gutachten.hinweis.entfernen');
        Route::post('/gutachten/{document}/nacharbeit', [GutachtenAngabenController::class, 'store'])->whereNumber('document')->name('gutachten.nacharbeit.store');
        Route::delete('/gutachten/{document}/nacharbeit/{rework}', [GutachtenAngabenController::class, 'destroyRework'])->whereNumber(['document', 'rework'])->name('gutachten.nacharbeit.entfernen');

        // The review kit (the review release §3): the board, the point sent from the feedback button, the
        // list the team answers from and a point's screenshot — only where the review is on
        // (ReviewFeedbackPolicy, asked by ReviewRequest).
        Route::get('/review', [ReviewController::class, 'board'])->name('review.board');
        Route::get('/review/rueckmeldungen', [ReviewController::class, 'feedback'])->name('review.rueckmeldungen');
        Route::post('/review/rueckmeldungen', [ReviewController::class, 'store'])->middleware('throttle:30,1,review-store')->name('review.store');
        Route::patch('/review/rueckmeldungen/{feedback}', [ReviewController::class, 'update'])->whereNumber('feedback')->name('review.update');
        Route::get('/review/rueckmeldungen/{feedback}/bild', [ReviewController::class, 'image'])->whereNumber('feedback')->name('review.bild');

        // Gutachten › Auflagen: every document's own list, read-only; each is written on its Gutachten.
        Route::get('/auflagen', [AuflagenController::class, 'index'])->middleware(EnsureAdminMay::class.':approvals,view')->name('auflagen.index');

        // Gutachten › Konflikte: where documents disagree, the shop says UNKNOWN until a person decides here.
        Route::get('/konflikte', [KonflikteController::class, 'index'])->middleware(EnsureAdminMay::class.':approvals,view')->name('konflikte.index');
        Route::get('/konflikte/{conflict}', [KonflikteController::class, 'show'])->whereNumber('conflict')->middleware(EnsureAdminMay::class.':approvals,view')->name('konflikte.show');
        Route::post('/konflikte/entscheiden', [KonflikteController::class, 'decide'])->middleware('throttle:60,1,konflikte-entscheiden')->name('konflikte.entscheiden');

        // Fahrzeuge: the variants, the ones waiting for their legal data, and one vehicle's page —
        // never deleted here (R-04).
        Route::get('/fahrzeuge', [FahrzeugeController::class, 'index'])->middleware(EnsureAdminMay::class.':vehicles,view')->name('fahrzeuge.index');
        Route::get('/fahrzeuge/pruefung', [FahrzeugeController::class, 'review'])->middleware(EnsureAdminMay::class.':vehicles,view')->name('fahrzeuge.pruefung');
        Route::get('/fahrzeuge/{vehicle}', [FahrzeugeController::class, 'show'])->whereNumber('vehicle')->middleware(EnsureAdminMay::class.':vehicles,view')->name('fahrzeuge.show');
        Route::put('/fahrzeuge/{vehicle}', [FahrzeugeController::class, 'update'])->whereNumber('vehicle')->name('fahrzeuge.update');
        // „Angaben korrigieren“ (the admin audit's F-17): a car typed by hand, while nothing refers to it (VehicleCorrection).
        Route::put('/fahrzeuge/{vehicle}/angaben', [FahrzeugeController::class, 'correct'])->whereNumber('vehicle')->middleware('throttle:30,1,fahrzeuge-korrigieren')->name('fahrzeuge.korrigieren');
        // What a correction would change in the shop, before it is saved (D-546): asked, never written.
        Route::post('/fahrzeuge/{vehicle}/angaben/folgen', [FahrzeugeController::class, 'impact'])->whereNumber('vehicle')->middleware('throttle:30,1,fahrzeuge-folgen')->name('fahrzeuge.folgen');
        // „Fahrzeug entfernen“ (Admin 2.1, item 3; B3, D-537): a car a person added, while nothing rests on it — soft (R-04).
        Route::delete('/fahrzeuge/{vehicle}', [FahrzeugeController::class, 'destroy'])->whereNumber('vehicle')->middleware('throttle:30,1,fahrzeuge-entfernen')->name('fahrzeuge.entfernen');
        // Fahrzeuge › Neues Fahrzeug (his admin items 1 and 3, D-296): a car typed from its papers, checked by hand.
        Route::get('/fahrzeuge/neu', [FahrzeugeController::class, 'create'])->middleware(EnsureAdminMay::class.':vehicles,create')->name('fahrzeuge.create');
        Route::post('/fahrzeuge', [FahrzeugeController::class, 'store'])->middleware('throttle:30,1,fahrzeuge-anlegen')->name('fahrzeuge.store');
        // Fahrzeuge › Import (his admin item 2, D-297): a vehicle dataset in a Probelauf, then imported (VehicleImportPolicy).
        Route::get('/fahrzeuge/import', [FahrzeugImportController::class, 'index'])->middleware(EnsureAdminMay::class.':imports,view')->name('fahrzeugimport.index');
        Route::get('/fahrzeuge/import/beispiel.csv', [FahrzeugImportController::class, 'sample'])->middleware(EnsureAdminMay::class.':imports,view')->name('fahrzeugimport.beispiel');
        // A file of any size, in parts (D-462): announced, sent part after part, complete — then the server works on it.
        Route::post('/fahrzeuge/import/hochladen', [FahrzeugImportController::class, 'start'])->middleware('throttle:20,1,fahrzeugimport-hochladen')->name('fahrzeugimport.hochladen');
        Route::post('/fahrzeuge/import/{import}/teil', [FahrzeugImportController::class, 'part'])->whereNumber('import')->middleware('throttle:1200,1,fahrzeugimport-teil')->name('fahrzeugimport.teil');
        Route::post('/fahrzeuge/import/{import}/fertig', [FahrzeugImportController::class, 'finish'])->whereNumber('import')->middleware('throttle:20,1,fahrzeugimport-fertig')->name('fahrzeugimport.fertig');
        Route::get('/fahrzeuge/import/{import}', [FahrzeugImportController::class, 'show'])->whereNumber('import')->middleware(EnsureAdminMay::class.':imports,view')->name('fahrzeugimport.show');
        Route::get('/fahrzeuge/import/{import}/stand', [FahrzeugImportController::class, 'status'])->whereNumber('import')->middleware([EnsureAdminMay::class.':imports,view', 'throttle:120,1,fahrzeugimport-stand'])->name('fahrzeugimport.stand');
        Route::post('/fahrzeuge/import/{import}/zuordnung', [FahrzeugImportController::class, 'remap'])->whereNumber('import')->middleware('throttle:30,1,fahrzeugimport-zuordnung')->name('fahrzeugimport.zuordnung');
        // A corrected car the file says otherwise (D-546): keep the correction, or take the file's value.
        Route::post('/fahrzeuge/import/{import}/konflikt', [FahrzeugImportController::class, 'conflict'])->whereNumber('import')->middleware('throttle:120,1,fahrzeugimport-konflikt')->name('fahrzeugimport.konflikt');
        Route::post('/fahrzeuge/import/{import}/importieren', [FahrzeugImportController::class, 'apply'])->whereNumber('import')->middleware('throttle:10,1,fahrzeugimport-importieren')->name('fahrzeugimport.importieren');
        // Team: roles and their rights, the accounts that hold them, and the record of every change
        // (docs/admin/team-build-plan.md). Each write is refused on the server by its Form Request.
        Route::get('/rollen', [RollenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':roles,view')
            ->name('rollen.index');
        Route::post('/rollen', [RollenController::class, 'store'])->name('rollen.store');
        Route::patch('/rollen/{role}', [RollenController::class, 'update'])->whereNumber('role')->name('rollen.update');
        Route::post('/rollen/{role}/duplizieren', [RollenController::class, 'duplicate'])->whereNumber('role')->name('rollen.duplicate');
        Route::delete('/rollen/{role}', [RollenController::class, 'destroy'])->whereNumber('role')->name('rollen.destroy');
        // One cell of the matrix at a time: posting the whole grid would let two admins editing
        // different corners of it silently undo each other.
        Route::patch('/rollen/{role}/rechte', [RollenController::class, 'updatePermission'])
            ->whereNumber('role')
            ->name('rollen.rechte');
        // A whole role's rights at once — only from "von Rolle kopieren" and the module toggles,
        // after the page has shown the difference and the person has confirmed it.
        Route::put('/rollen/{role}/rechte', [RollenController::class, 'replacePermissions'])
            ->whereNumber('role')
            ->name('rollen.rechte.ersetzen');

        Route::get('/benutzer', [BenutzerController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':roles,view')
            ->name('benutzer.index');
        Route::post('/benutzer/einladungen', [BenutzerController::class, 'invite'])->middleware('throttle:20,1,benutzer-einladen')->name('benutzer.einladen');
        Route::post('/benutzer/einladungen/{invitation}/erneut', [BenutzerController::class, 'resend'])
            ->whereNumber('invitation')
            ->middleware('throttle:20,1,benutzer-einladung-erneut')
            ->name('benutzer.einladung.erneut');
        Route::delete('/benutzer/einladungen/{invitation}', [BenutzerController::class, 'revoke'])
            ->whereNumber('invitation')
            ->name('benutzer.einladung.widerrufen');
        Route::patch('/benutzer/{user}/rolle', [BenutzerController::class, 'changeRole'])->whereNumber('user')->name('benutzer.rolle');
        Route::post('/benutzer/{user}/sperren', [BenutzerController::class, 'suspend'])->whereNumber('user')->name('benutzer.sperren');
        Route::post('/benutzer/{user}/entsperren', [BenutzerController::class, 'reactivate'])->whereNumber('user')->name('benutzer.entsperren');
        Route::post('/benutzer/{user}/abmelden', [BenutzerController::class, 'revokeSessions'])->whereNumber('user')->name('benutzer.abmelden');

        Route::get('/protokoll', [ProtokollController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':audit_log,view')
            ->name('protokoll.index');
        Route::get('/protokoll/export', [ProtokollController::class, 'export'])
            ->middleware(EnsureAdminMay::class.':audit_log,export')
            ->name('protokoll.export');
        // Gutachten › Abdeckung: the coverage matrix and the variants behind each of its cells.
        Route::get('/abdeckung', [AbdeckungController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':approvals,view')
            ->name('abdeckung.index');
        // Übersicht › Nachfrage: cars asked for without an approved wheel, and the team's answer to
        // each. Marking is refused on the server without the Gutachten edit right (its Form Request).
        Route::get('/nachfrage', [NachfrageController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':approvals,view')
            ->name('nachfrage.index');
        Route::post('/nachfrage/markierung', [NachfrageController::class, 'mark'])->name('nachfrage.markieren');
        Route::delete('/nachfrage/markierung', [NachfrageController::class, 'unmark'])->name('nachfrage.entmarkieren');

        // Katalog › Felgen (the review release §4.2): the list, one model's form, its step into the
        // shop and the photographs of its finishes. Each write asks WheelModelPolicy through its Form
        // Request; `/neu` and `/sammelaktion` are fixed segments, never read as a `{model}`.
        Route::get('/felgen', [AdminFelgenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':catalogue,view')
            ->name('felgen.index');
        Route::get('/felgen/neu', [AdminFelgenController::class, 'create'])->name('felgen.create');
        Route::post('/felgen', [AdminFelgenController::class, 'store'])->name('felgen.store');
        Route::post('/felgen/sammelaktion', [AdminFelgenController::class, 'bulk'])->name('felgen.bulk');
        Route::get('/felgen/{model}', [AdminFelgenController::class, 'edit'])->whereNumber('model')->name('felgen.edit');
        Route::put('/felgen/{model}', [AdminFelgenController::class, 'update'])->whereNumber('model')->name('felgen.update');

        foreach (array_keys(WheelStatusRequest::STEPS) as $step) {
            Route::post('/felgen/{model}/'.$step, [AdminFelgenController::class, 'status'])->whereNumber('model')->name('felgen.'.$step);
        }

        // Stars typed for one rim, and the one sentence beside every rim's typed stars (#19, D-344, D-345):
        // WheelModelPolicy::rate through the Form Requests. `sterne-hinweis` is a fixed segment, never a `{model}`.
        Route::put('/felgen/sterne-hinweis', [FelgenSterneController::class, 'disclosure'])->name('felgen.sterne.hinweis');
        Route::put('/felgen/{model}/sterne', [FelgenSterneController::class, 'update'])->whereNumber('model')->name('felgen.sterne');
        Route::delete('/felgen/{model}/sterne', [FelgenSterneController::class, 'destroy'])->whereNumber('model')->name('felgen.sterne.entfernen');

        // A finish's photographs (COMPLIANCE row 23): one more after the others, one taken off, all in a
        // new order, one described anew. FinishImages composes the cover the shop reads from them.
        Route::post('/felgen/{model}/ausfuehrungen/{finish}/foto', [AdminFelgenController::class, 'image'])
            ->whereNumber(['model', 'finish'])
            ->middleware('throttle:30,1,felgen-foto')
            ->name('felgen.foto');
        Route::put('/felgen/{model}/ausfuehrungen/{finish}/fotos/reihenfolge', [AdminFelgenController::class, 'reorderImages'])
            ->whereNumber(['model', 'finish'])
            ->name('felgen.fotos.reihenfolge');
        Route::put('/felgen/{model}/ausfuehrungen/{finish}/fotos/{image}', [AdminFelgenController::class, 'relabelImage'])
            ->whereNumber(['model', 'finish', 'image'])
            ->name('felgen.foto.beschreibung');
        Route::delete('/felgen/{model}/ausfuehrungen/{finish}/fotos/{image}', [AdminFelgenController::class, 'removeImage'])
            ->whereNumber(['model', 'finish', 'image'])
            ->name('felgen.foto.entfernen');

        // Katalog › Reifen (his admin item 10, D-302): one tyre size per record, with its EU label — TyreVariantPolicy
        // through the Form Requests. `/neu` is a fixed segment, never read as a `{tyre}`.
        Route::get('/reifen', [ReifenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':catalogue,view')
            ->name('reifen.index');
        Route::get('/reifen/neu', [ReifenController::class, 'create'])->name('reifen.create');
        Route::post('/reifen', [ReifenController::class, 'store'])->name('reifen.store');
        // One tyre model: its photographs and facts, its sizes below it (the Gutachten rework §9) — TyreModelPolicy through the Form Requests.
        Route::get('/reifen/modell/{model}', [ReifenModellController::class, 'show'])->whereNumber('model')->name('reifen.modell');
        Route::put('/reifen/modell/{model}', [ReifenModellController::class, 'update'])->whereNumber('model')->name('reifen.modell.update');
        Route::post('/reifen/modell/{model}/foto', [ReifenModellController::class, 'image'])->whereNumber('model')->name('reifen.modell.foto');
        Route::put('/reifen/modell/{model}/fotos/reihenfolge', [ReifenModellController::class, 'reorderImages'])->whereNumber('model')->name('reifen.modell.fotos.reihenfolge');
        Route::put('/reifen/modell/{model}/fotos/{image}', [ReifenModellController::class, 'relabelImage'])->whereNumber(['model', 'image'])->name('reifen.modell.foto.beschreibung');
        Route::delete('/reifen/modell/{model}/fotos/{image}', [ReifenModellController::class, 'removeImage'])->whereNumber(['model', 'image'])->name('reifen.modell.foto.entfernen');
        Route::get('/reifen/{tyre}', [ReifenController::class, 'edit'])->whereNumber('tyre')->name('reifen.edit');
        Route::put('/reifen/{tyre}', [ReifenController::class, 'update'])->whereNumber('tyre')->name('reifen.update');
        Route::delete('/reifen/{tyre}', [ReifenController::class, 'destroy'])->whereNumber('tyre')->name('reifen.destroy');

        // Katalog › Marken: every brand, its place on the brand wall and its logo (BrandPolicy through the
        // Form Requests; the logo read from its bytes, an SVG reduced to drawing — BrandLogoStore).
        Route::get('/marken', [MarkenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':catalogue,view')
            ->name('marken.index');
        Route::post('/marken', [MarkenController::class, 'store'])->name('marken.store');
        Route::put('/marken/{brand}', [MarkenController::class, 'update'])->whereNumber('brand')->name('marken.update');
        // GPSR: the manufacturer and, outside the EU, the responsible person — printed on the product page.
        Route::put('/marken/{brand}/hersteller', [MarkenController::class, 'manufacturer'])->whereNumber('brand')->name('marken.hersteller');
        Route::delete('/marken/{brand}', [MarkenController::class, 'destroy'])->whereNumber('brand')->name('marken.destroy');
        Route::post('/marken/{brand}/logo', [MarkenController::class, 'logo'])->whereNumber('brand')->middleware('throttle:30,1,marken-logo')->name('marken.logo');
        Route::delete('/marken/{brand}/logo', [MarkenController::class, 'removeLogo'])->whereNumber('brand')->name('marken.logo.entfernen');

        // Katalog › Import: a supplier feed, mapped, checked in a Probelauf, then imported — and taken
        // back whole if it was wrong (CatalogueImportPolicy).
        Route::get('/katalog/import', [KatalogImportController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':imports,view')
            ->name('import.index');
        Route::get('/katalog/import/beispiel.csv', [KatalogImportController::class, 'sample'])
            ->middleware(EnsureAdminMay::class.':imports,view')
            ->name('import.beispiel');
        Route::post('/katalog/import/probelauf', [KatalogImportController::class, 'preview'])->middleware('throttle:20,1,import-probelauf')->name('import.probelauf');
        Route::get('/katalog/import/{import}', [KatalogImportController::class, 'show'])
            ->whereNumber('import')
            ->middleware(EnsureAdminMay::class.':imports,view')
            ->name('import.show');
        // The refused lines of a run, with why, as the file had them — to fix and upload again.
        Route::get('/katalog/import/{import}/abgelehnt.csv', [KatalogImportController::class, 'refused'])
            ->whereNumber('import')
            ->middleware(EnsureAdminMay::class.':imports,view')
            ->name('import.abgelehnt');
        Route::post('/katalog/import/{import}/zuordnung', [KatalogImportController::class, 'remap'])->whereNumber('import')->middleware('throttle:30,1,import-zuordnung')->name('import.zuordnung');
        Route::post('/katalog/import/{import}/importieren', [KatalogImportController::class, 'apply'])->whereNumber('import')->name('import.importieren');
        Route::post('/katalog/import/{import}/zuruecknehmen', [KatalogImportController::class, 'rollback'])->whereNumber('import')->name('import.zuruecknehmen');

        // Verkauf › Bestellungen (docs/admin/rest-build-plan.md, step 2): the filters ride in the URL;
        // the export needs the right to take customer data away as well as to read it.
        Route::get('/bestellungen', [BestellungenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':orders,view')
            ->name('bestellungen.index');
        Route::get('/bestellungen/{order}', [BestellungenController::class, 'show'])
            ->whereNumber('order')
            ->name('bestellungen.show');
        // Verkauf › Rückbuchungen: chargebacks from the webhook, answered with evidence through the provider's API.
        Route::get('/rueckbuchungen', [RueckbuchungenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':orders,view')
            ->name('rueckbuchungen.index');
        Route::post('/rueckbuchungen/{dispute}/nachweise', [RueckbuchungenController::class, 'evidence'])
            ->whereNumber('dispute')
            ->middleware('throttle:10,1,rueckbuchung-nachweise')
            ->name('rueckbuchungen.nachweise');
        // „Erstatten“: money leaves the account, so the password once more (sudo); through the provider's API only.
        Route::post('/bestellungen/{order}/erstattung', [ErstattungController::class, 'store'])
            ->whereNumber('order')
            ->middleware([EnsureSudo::class, 'throttle:10,1,erstattung'])
            ->name('bestellungen.erstattung');
        Route::get('/bestellungen/export', [BestellungenController::class, 'export'])
            ->middleware(EnsureAdminMay::class.':orders,export')
            ->name('bestellungen.export');
        // „Versendet“ and „Zugestellt“ (D-103): the order team's two steps after the money; delivery opens the review.
        Route::post('/bestellungen/{order}/versendet', [VersandController::class, 'ship'])
            ->whereNumber('order')
            ->middleware('throttle:30,1,bestellung-versand')
            ->name('bestellungen.versendet');
        Route::post('/bestellungen/{order}/zugestellt', [VersandController::class, 'deliver'])
            ->whereNumber('order')
            ->middleware('throttle:30,1,bestellung-versand')
            ->name('bestellungen.zugestellt');
        // Verkauf › Bewertungen (#19, D-103): the buyers' reviews — hidden with a reason, shown again, answered.
        // There is no route that writes one: a review comes only from a delivered order's own signed link.
        Route::get('/bewertungen', [BewertungenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':orders,view')
            ->name('bewertungen.index');
        Route::post('/bewertungen/{review}/ausblenden', [BewertungenController::class, 'hide'])
            ->whereNumber('review')
            ->middleware('throttle:60,1,bewertung-moderation')
            ->name('bewertungen.ausblenden');
        Route::post('/bewertungen/{review}/einblenden', [BewertungenController::class, 'show'])
            ->whereNumber('review')
            ->middleware('throttle:60,1,bewertung-moderation')
            ->name('bewertungen.einblenden');
        Route::put('/bewertungen/{review}/antwort', [BewertungenController::class, 'reply'])
            ->whereNumber('review')
            ->middleware('throttle:60,1,bewertung-moderation')
            ->name('bewertungen.antwort');
        // Verkauf › Nachrichten (#12, D-123): what came through the contact form. Answered by e-mail, marked as read here.
        Route::get('/nachrichten', [NachrichtenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':orders,view')
            ->name('nachrichten.index');
        Route::post('/nachrichten/{message}/gelesen', [NachrichtenController::class, 'markRead'])
            ->whereNumber('message')
            ->middleware('throttle:60,1,nachricht-gelesen')
            ->name('nachrichten.gelesen');
        // Where new messages are mailed (#12, D-347): ContactMessagePolicy::configure through ContactRecipientRequest.
        Route::put('/nachrichten/empfaenger', [NachrichtenController::class, 'recipient'])
            ->middleware('throttle:10,1,nachrichten-empfaenger')
            ->name('nachrichten.empfaenger');

        // Gespeicherte Ansichten (step 2.2), for every list in AdminLists: a list's filters under a
        // name, kept per person and optionally shared with a role. Each write asks SavedViewPolicy
        // through its Form Request; a deleted view can be restored („Rückgängig“).
        Route::post('/ansichten', [SavedViewsController::class, 'store'])->middleware('throttle:60,1,ansichten-store')->name('ansichten.store');
        // Sudo mode: the password once more before the screens that hold the shop's keys (EnsureSudo).
        Route::get('/bestaetigen', [SudoController::class, 'show'])->name('bestaetigen');
        Route::post('/bestaetigen', [SudoController::class, 'store'])->middleware('throttle:6,1,bestaetigen-store')->name('bestaetigen.store');

        // Einstellungen › Medien und Speicher: the Super-Admin alone (StorageSettingPolicy, checked before
        // the password is asked — nobody is asked only to be refused), then sudo mode.
        Route::prefix('/einstellungen/speicher')->middleware(['can:view,'.StorageSetting::class, EnsureSudo::class])->group(function (): void {
            Route::get('/', [SpeicherController::class, 'edit'])->name('speicher.edit');
            Route::put('/', [SpeicherController::class, 'update'])->middleware('throttle:10,1,speicher-update')->name('speicher.update');
            Route::post('/test', [SpeicherController::class, 'test'])->middleware('throttle:10,1,speicher-test')->name('speicher.test');
            Route::post('/buckets', [SpeicherController::class, 'buckets'])->middleware('throttle:10,1,speicher-buckets')->name('speicher.buckets');
        });

        // Einstellungen › Zahlung: the Stripe keys, as the bucket's — the Super-Admin alone, then sudo mode.
        Route::prefix('/einstellungen/zahlung')->middleware(['can:view,'.PaymentSetting::class, EnsureSudo::class])->group(function (): void {
            Route::get('/', [ZahlungController::class, 'edit'])->name('zahlung.edit');
            Route::put('/', [ZahlungController::class, 'update'])->middleware('throttle:10,1,zahlung-update')->name('zahlung.update');
            Route::post('/test', [ZahlungController::class, 'test'])->middleware('throttle:10,1,zahlung-test')->name('zahlung.test');
            // The real invoice numbers, opened once at the client's own (InvoiceSeries) — there is no route back.
            Route::post('/rechnungsnummern', [RechnungsnummernController::class, 'store'])->middleware('throttle:5,1,rechnungsnummern')->name('zahlung.rechnungsnummern');
        });

        // Einstellungen › E-Mail: the Amazon SES key, as the bucket's — the Super-Admin alone, then sudo mode.
        Route::prefix('/einstellungen/e-mail')->middleware(['can:view,'.MailSetting::class, EnsureSudo::class])->group(function (): void {
            Route::get('/', [EmailController::class, 'edit'])->name('e-mail.edit');
            Route::put('/', [EmailController::class, 'update'])->middleware('throttle:10,1,e-mail-update')->name('e-mail.update');
            Route::post('/test', [EmailController::class, 'test'])->middleware('throttle:10,1,e-mail-test')->name('e-mail.test');
            // „Test-E-Mail senden“ (D-450): one real message, the transport's answer as it came.
            Route::post('/test-mail', [EmailController::class, 'sendTest'])->middleware('throttle:10,1,e-mail-test-mail')->name('e-mail.test-mail');
            Route::delete('/sperren/{suppression}', [EmailController::class, 'release'])->whereNumber('suppression')->middleware('throttle:30,1,e-mail-release')->name('e-mail.release');
        });

        // Einstellungen › Versand (D-449): the shipping methods the checkout offers — the Super-Admin alone, then sudo mode, as the
        // shipping terms were before. A method is switched off, never deleted: an order keeps its own copy.
        Route::prefix('/einstellungen/versand')->middleware(['can:viewAny,'.ShippingMethod::class, EnsureSudo::class])->group(function (): void {
            Route::get('/', [VersandartenController::class, 'index'])->name('versandarten.index');
            Route::post('/', [VersandartenController::class, 'store'])->middleware('throttle:30,1,versandarten-store')->name('versandarten.store');
            Route::put('/reihenfolge', [VersandartenController::class, 'sort'])->middleware('throttle:30,1,versandarten-sort')->name('versandarten.sort');
            Route::put('/{method}', [VersandartenController::class, 'update'])->whereNumber('method')->middleware('throttle:30,1,versandarten-update')->name('versandarten.update');
            Route::delete('/{method}', [VersandartenController::class, 'destroy'])->whereNumber('method')->middleware('throttle:30,1,versandarten-destroy')->name('versandarten.destroy');
        });

        // Einstellungen › Verkäufer & Versand: the seller as the law names it and the shipping terms, read by the
        // Impressum, the invoice, the mail, the product page and the checkout — the Super-Admin alone, then sudo mode.
        Route::prefix('/einstellungen/verkaeufer-versand')->middleware(['can:view,'.Seller::class, EnsureSudo::class])->group(function (): void {
            Route::get('/', [VerkaeuferVersandController::class, 'edit'])->name('verkaeufer-versand.edit');
            Route::put('/', [VerkaeuferVersandController::class, 'update'])->middleware('throttle:10,1,verkaeufer-versand-update')->name('verkaeufer-versand.update');
        });

        // Large PDFs straight into the bucket (PdfUpload): the form, and the app's stand-in for the
        // bucket on a machine without one — signed, expiring like the bucket's own form.
        Route::post('/uploads/pdf', [UploadController::class, 'presign'])->middleware('throttle:30,1,uploads-pdf-presign')->name('uploads.pdf.presign');
        Route::post('/uploads/pdf/lokal/{name}', [UploadController::class, 'local'])->middleware(['signed', 'throttle:30,1,uploads-pdf-local'])->name('uploads.pdf.local');

        // The rail's demo strip: the demo set taken away, recorded (DemoDataPolicy, DemoPurge).
        Route::post('/demodaten/entfernen', [DemoDataController::class, 'destroy'])->middleware('throttle:6,1,demodaten-purge')->name('demodaten.purge');

        // A view deleted in another tab is still found, so the stale tab is told so in a sentence.
        Route::patch('/ansichten/{view}', [SavedViewsController::class, 'update'])->whereNumber('view')->withTrashed()->name('ansichten.update');
        Route::delete('/ansichten/{view}', [SavedViewsController::class, 'destroy'])->whereNumber('view')->withTrashed()->name('ansichten.destroy');
        Route::post('/ansichten/{view}/wiederherstellen', [SavedViewsController::class, 'restore'])
            ->whereNumber('view')
            ->withTrashed()
            ->name('ansichten.restore');

        // Verkauf › Anfragen — the „Sag mir Bescheid“ subscriptions. Customer e-mail addresses: the
        // Gutachten area's to read, nobody else's (the team that answers them with a document).
        Route::get('/anfragen', [AnfragenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':approvals,view')
            ->name('anfragen.index');

        // The team's own notifications: every admin's, about their own account only.
        Route::get('/benachrichtigungen', [BenachrichtigungenController::class, 'index'])->name('benachrichtigungen.index');
        Route::get('/benachrichtigungen/neueste', [BenachrichtigungenController::class, 'latest'])->name('benachrichtigungen.neueste');
        Route::post('/benachrichtigungen/gelesen', [BenachrichtigungenController::class, 'readAll'])->name('benachrichtigungen.alle-gelesen');
        Route::post('/benachrichtigungen/{notification}/gelesen', [BenachrichtigungenController::class, 'read'])
            ->whereUuid('notification')
            ->name('benachrichtigungen.gelesen');
        Route::put('/benachrichtigungen/einstellungen', [BenachrichtigungenController::class, 'preferences'])->name('benachrichtigungen.einstellungen');

        // System › Zustand, and the one line of it the rail polls — the line is every admin's, the
        // page with the checks behind it is the settings role's.
        Route::get('/system', [SystemController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':settings,view')
            ->name('system.index');
        Route::get('/system/puls', [SystemController::class, 'pulse'])->name('system.puls');
        // System › Was fehlt: rimify:go-live-check in the admin — read only, the settings right (GoLivePolicy).
        Route::get('/system/was-fehlt', [WasFehltController::class, 'show'])
            ->middleware(EnsureAdminMay::class.':settings,view')
            ->name('system.was-fehlt');

        // System › Testumgebung zurücksetzen (TestReset): registered only in a test environment — in production the
        // address does not exist, and rimify:preflight fails if it did; anywhere the reset is not available it answers
        // 404 at the front of the web group (EnsureResetAvailable). The Super-Admin alone — anyone else signed in gets
        // the same 404 (EnsureResetPermitted) — then sudo mode.
        if (TestEnvironment::environmentAllows()) {
            Route::prefix('/system/zuruecksetzen')->middleware([EnsureResetPermitted::class, EnsureSudo::class])->group(function (): void {
                Route::get('/', [ZuruecksetzenController::class, 'show'])->name('zuruecksetzen.show');
                Route::post('/', [ZuruecksetzenController::class, 'store'])->middleware('throttle:6,1,zuruecksetzen')->name('zuruecksetzen.store');
                Route::post('/rueckgaengig', [ZuruecksetzenController::class, 'undo'])->middleware('throttle:6,1,zuruecksetzen-rueckgaengig')->name('zuruecksetzen.undo');
            });
        }

        // Einstellungen › Zubehörpreise: the Komplettrad options (docs/specs/komplettrad.md §6.2),
        // two tabs under one rail item. Every write is authorised by a Policy on the server; the
        // page only hides what a role may not do (R-11). The old addresses lead to the new ones.
        Route::redirect('/zubehoerpreise', '/admin/zubehoerpreise/wuchtgewichte')->name('zubehoerpreise');
        // A bookmark keeps what it carried: the rest of its path and its query.
        foreach (['/wuchtgewichte' => '/admin/zubehoerpreise/wuchtgewichte', '/rdks-preise' => '/admin/zubehoerpreise/rdks'] as $old => $new) {
            Route::get($old.'/{rest?}', static function (Request $request, ?string $rest = null) use ($new): RedirectResponse {
                $query = $request->getQueryString();

                return redirect()->to($new.($rest !== null ? '/'.$rest : '').($query !== null ? '?'.$query : ''), 301);
            })->where('rest', '.*');
        }

        Route::prefix('/zubehoerpreise')->group(function (): void {
            Route::get('/wuchtgewichte', [WuchtgewichteController::class, 'index'])
                ->middleware(EnsureAdminMay::class.':catalogue,view')
                ->name('wuchtgewichte.index');
            Route::post('/wuchtgewichte', [WuchtgewichteController::class, 'store'])->name('wuchtgewichte.store');
            Route::patch('/wuchtgewichte/{colour}', [WuchtgewichteController::class, 'update'])->name('wuchtgewichte.update');
            Route::delete('/wuchtgewichte/{colour}', [WuchtgewichteController::class, 'destroy'])->name('wuchtgewichte.destroy');

            // Shop-wide money, edited beside the rows it applies to (§13). `/montage` and `/standard`
            // are fixed segments, so neither can ever be read as a `{colour}` or a `{price}`.
            Route::put('/wuchtgewichte/montage', [WuchtgewichteController::class, 'updateMountingFee'])->name('wuchtgewichte.montage');

            Route::get('/rdks', [RdksPreiseController::class, 'index'])
                ->middleware(EnsureAdminMay::class.':catalogue,view')
                ->name('rdks.index');
            Route::post('/rdks', [RdksPreiseController::class, 'store'])->name('rdks.store');
            Route::put('/rdks/standard', [RdksPreiseController::class, 'updateDefaultPrice'])->name('rdks.standard');
            Route::patch('/rdks/{price}', [RdksPreiseController::class, 'update'])->name('rdks.update');
            Route::delete('/rdks/{price}', [RdksPreiseController::class, 'destroy'])->name('rdks.destroy');
        });

        // Inhalte › Seiten (docs/admin/inhalte-build-plan.md): a draft visitors never see, the
        // publish check, and every published state kept. Each write is refused by its Policy.
        Route::get('/seiten', [SeitenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('seiten.index');
        Route::post('/seiten', [SeitenController::class, 'store'])->name('seiten.store');
        Route::get('/seiten/{page}', [SeitenController::class, 'show'])
            ->whereNumber('page')
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('seiten.show');
        Route::put('/seiten/{page}/entwurf', [SeitenController::class, 'saveDraft'])->whereNumber('page')->name('seiten.entwurf');
        Route::delete('/seiten/{page}/entwurf', [SeitenController::class, 'discardDraft'])->whereNumber('page')->name('seiten.entwurf.verwerfen');
        Route::post('/seiten/{page}/veroeffentlichen', [SeitenController::class, 'publish'])->whereNumber('page')->name('seiten.veroeffentlichen');
        Route::post('/seiten/{page}/zurueckziehen', [SeitenController::class, 'withdraw'])->whereNumber('page')->name('seiten.zurueckziehen');
        // A legal text's placeholder flag, and the Muster-Widerrufsformular's beside the Widerrufsbelehrung (D-319).
        Route::post('/seiten/{page}/platzhalter', [SeitenController::class, 'placeholder'])->whereNumber('page')->name('seiten.platzhalter');
        Route::post('/seiten/{page}/versionen/{revision}', [SeitenController::class, 'restore'])
            ->whereNumber(['page', 'revision'])
            ->name('seiten.wiederherstellen');
        Route::get('/seiten/{page}/versionen/{revision}/vergleich', [SeitenController::class, 'compare'])
            ->whereNumber(['page', 'revision'])
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('seiten.vergleich');
        // A picture for an article's building block (his admin item 11, D-306): into our storage, answered as JSON.
        Route::post('/seiten/{page}/bild', [SeitenController::class, 'image'])
            ->whereNumber('page')
            ->middleware('throttle:30,1,seiten-bild')
            ->name('seiten.bild');

        // Inhalte › Ratgeber (his admin item 12, D-351): the Blog's articles on a page of their own. The editor's writes stay
        // where every page's are (/seiten/{page}/…); an article's old address there leads here. Each write refused by its Policy.
        Route::get('/ratgeber', [AdminRatgeberController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('ratgeber.index');
        Route::post('/ratgeber', [AdminRatgeberController::class, 'store'])->name('ratgeber.store');
        Route::get('/ratgeber/{page}', [AdminRatgeberController::class, 'show'])
            ->whereNumber('page')
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('ratgeber.show');
        Route::post('/ratgeber/{page}/veroeffentlichen', [AdminRatgeberController::class, 'publish'])->whereNumber('page')->name('ratgeber.veroeffentlichen');
        Route::delete('/ratgeber/{page}', [AdminRatgeberController::class, 'destroy'])->whereNumber('page')->name('ratgeber.destroy');

        // Inhalte › Meistgekaufte Felgen (the client's #5, D-353): the picks that fill the homepage's shelf after sales.
        // Inhalte › Texte (D-528): the shop's standard texts; each write is refused by PagePolicy::editTexts.
        Route::get('/texte', [TexteController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('texte.index');
        Route::put('/texte/{key}', [TexteController::class, 'update'])->where('key', '[a-z0-9.-]+')->name('texte.update');
        Route::delete('/texte/{key}', [TexteController::class, 'restore'])->where('key', '[a-z0-9.-]+')->name('texte.restore');

        Route::get('/meistgekaufte-felgen', [MeistgekaufteFelgenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('meistgekaufte-felgen.index');
        Route::put('/meistgekaufte-felgen', [MeistgekaufteFelgenController::class, 'update'])->name('meistgekaufte-felgen.update');

        // Inhalte › FAQ: no draft — a visible entry changes on the shop when saved, so changing
        // one takes the right to publish (FaqEntryPolicy). `/reihenfolge` is a fixed segment.
        Route::get('/faq', [FragenController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('faq.index');
        Route::post('/faq', [FragenController::class, 'store'])->name('faq.store');
        Route::put('/faq/reihenfolge', [FragenController::class, 'reorder'])->name('faq.reihenfolge');
        Route::put('/faq/{entry}', [FragenController::class, 'update'])->whereNumber('entry')->name('faq.update');
        Route::delete('/faq/{entry}', [FragenController::class, 'destroy'])->whereNumber('entry')->name('faq.destroy');
        Route::patch('/faq/{entry}/sichtbarkeit', [FragenController::class, 'visibility'])->whereNumber('entry')->name('faq.sichtbarkeit');

        // Inhalte › Navigation: the shop's menus, live on every page, so every change also needs
        // the right to publish (NavItemPolicy). `/reihenfolge` is a fixed segment.
        Route::get('/navigation', [NavigationController::class, 'index'])
            ->middleware(EnsureAdminMay::class.':content,view')
            ->name('navigation.index');
        Route::post('/navigation', [NavigationController::class, 'store'])->name('navigation.store');
        Route::put('/navigation/reihenfolge', [NavigationController::class, 'reorder'])->name('navigation.reihenfolge');
        Route::put('/navigation/{item}', [NavigationController::class, 'update'])->whereNumber('item')->name('navigation.update');
        Route::delete('/navigation/{item}', [NavigationController::class, 'destroy'])->whereNumber('item')->name('navigation.destroy');
        Route::patch('/navigation/{item}/sichtbarkeit', [NavigationController::class, 'visibility'])->whereNumber('item')->name('navigation.sichtbarkeit');
    });
});
