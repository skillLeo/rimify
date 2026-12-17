<?php

declare(strict_types=1);

namespace App\Services\Admin;

use App\Domain\Fitment\Verdict\ConditionLevel;
use App\Enums\OrderStatus;
use App\Enums\PermissionAction;
use App\Enums\PermissionModule;
use App\Models\AuditLog;
use App\Models\TyreVariant;
use App\Services\Admin\Approvals\CountFigures;
use App\Services\Admin\Approvals\DocumentConditions;
use App\Services\Admin\Approvals\DocumentRelease;
use App\Services\Admin\Orders\OrderList;
use App\Services\Content\NavigationSchema;
use App\Services\Content\ShopTexts;
use App\Services\Demo\DemoTables;
use App\Services\Reset\ResetLevel;
use App\Services\Reset\TestEnvironment;
use App\Support\GermanFormat;
use App\Support\MakeName;
use App\Support\Shipping;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Turns one audit entry into what a person reads in the Protokoll: a full German sentence, the area
 * of the panel it belongs to, and the values before and after (docs/admin/team-build-plan.md).
 *
 * An entry stores an event name and its properties — codes, ids, cents. None of that is shown: the
 * sentence is written the way R-15 writes a condition, as a sentence, never as `role_permission.
 * updated`. Money goes through GermanFormat, a right through the same German words the Rollen &
 * Rechte grid uses, a switch as erlaubt/nicht erlaubt or aktiv/inaktiv.
 *
 * Two things this never does. It never prints a secret: any property whose key names a password,
 * token or secret is dropped before anything is read, even though no writer is meant to store one.
 * And it never guesses: an event it does not know gets a sentence that says so, and a value that was
 * not recorded reads "nicht erfasst", not an invented "before".
 *
 * @phpstan-type Change array{label: string, before: string, after: string}
 * @phpstan-type Description array{sentence: string, area: string, changes: list<Change>}
 */
final class AuditDescriber
{
    /** The Protokoll's areas, as the filter offers them: key in the query string => German label. */
    public const AREAS = [
        'verkauf' => 'Verkauf',
        'team' => 'Team',
        'katalog' => 'Katalog',
        'gutachten' => 'Gutachten',
        'fahrzeuge' => 'Fahrzeuge',
        'inhalte' => 'Inhalte',
        'konto' => 'Konto',
        'zugriff' => 'Zugriff',
        'protokoll' => 'Protokoll',
        'sonstiges' => 'Sonstiges',
    ];

    /** Where every event this panel writes belongs. An event not listed here is `sonstiges`. */
    private const EVENTS = [
        'role.created' => 'team',
        'role.updated' => 'team',
        'role.duplicated' => 'team',
        'role.deleted' => 'team',
        'role_permission.updated' => 'team',
        'role_permissions.replaced' => 'team',
        'admin.invited' => 'team',
        'admin.invitation_resent' => 'team',
        'admin.invitation_revoked' => 'team',
        'admin.invitation_accepted' => 'team',
        'admin.role_changed' => 'team',
        'admin.suspended' => 'team',
        'admin.reactivated' => 'team',
        'admin.sessions_revoked' => 'team',
        'admin.password_reset' => 'team',
        'admin.password_changed' => 'konto',
        'admin.two_factor_enabled' => 'konto',
        'admin.two_factor_replaced' => 'konto',
        'admin.two_factor_disabled' => 'konto',
        'admin.two_factor_recovery_renewed' => 'konto',
        'admin.two_factor_recovery_used' => 'konto',
        'admin.two_factor_reset' => 'team',
        'permission.denied' => 'zugriff',
        'weight_colour.created' => 'katalog',
        'weight_colour.updated' => 'katalog',
        'weight_colour.deleted' => 'katalog',
        'mounting_fee.updated' => 'katalog',
        'tpms_price.created' => 'katalog',
        'tpms_price.updated' => 'katalog',
        'tpms_price.deleted' => 'katalog',
        'tpms_default_price.updated' => 'katalog',
        'audit_log.exported' => 'protokoll',
        'orders.exported' => 'verkauf',
        'order.shipped' => 'verkauf',
        'order.delivered' => 'verkauf',
        'order.test_stock_returned' => 'verkauf',
        // Written by the shop, the webhook and Einstellungen since before the Protokoll had words for them (the admin
        // audit's F-35): a refund, a payment, an invoice or a key change read „noch nicht in Worten“.
        'order.status_changed' => 'verkauf',
        'order.confirmation_sent' => 'verkauf',
        'order.confirmation_not_mailed' => 'verkauf',
        'order.confirmation_failed' => 'verkauf',
        'order.shipping_mail_sent' => 'verkauf',
        'order.shipping_mail_failed' => 'verkauf',
        'order.refunded' => 'verkauf',
        'order.refund_refused' => 'verkauf',
        'order.refund_paper_failed' => 'verkauf',
        'invoice.failed' => 'verkauf',
        'stripe_invoice.issued' => 'verkauf',
        'stripe_invoice.failed' => 'verkauf',
        'stripe_invoice.gave_up' => 'verkauf',
        'invoice_export.failed' => 'verkauf',
        'invoice.series_opened' => 'verkauf',
        'dispute.evidence_submitted' => 'verkauf',
        'settings.seller_shipping_updated' => 'verkauf',
        'shipping_method.created' => 'verkauf',
        'shipping_method.updated' => 'verkauf',
        'shipping_method.sorted' => 'verkauf',
        'shipping_method.deleted' => 'verkauf',
        'payments.settings_updated' => 'zugriff',
        'payments.connection_tested' => 'zugriff',
        'brand.manufacturer_updated' => 'katalog',
        'reviews.invited' => 'verkauf',
        'review.hidden' => 'verkauf',
        'review.shown' => 'verkauf',
        'review.replied' => 'verkauf',
        'review.reply_removed' => 'verkauf',
        'demo.purged' => 'protokoll',
        'demo.purge_refused' => 'protokoll',
        'demo.example_pdfs' => 'gutachten',
        'system.reset' => 'protokoll',
        'system.reset_undone' => 'protokoll',
        'system.reset_failed' => 'protokoll',
        'system.reset_refused' => 'protokoll',
        'system.reset_recovered' => 'protokoll',
        'system.reset_backup_removed' => 'protokoll',
        'storage.settings_updated' => 'zugriff',
        'mail.settings_updated' => 'zugriff',
        'mail.sns_subscribed' => 'zugriff',
        'mail.suppressed' => 'verkauf',
        'mail.suppression_released' => 'verkauf',
        'mail.test_sent' => 'zugriff',
        'demand.marked' => 'gutachten',
        'demand.unmarked' => 'gutachten',
        'page.created' => 'inhalte',
        'shop_text.updated' => 'inhalte',
        'shop_text.restored' => 'inhalte',
        'page.draft_saved' => 'inhalte',
        'page.image_uploaded' => 'inhalte',
        'page.draft_discarded' => 'inhalte',
        'page.published' => 'inhalte',
        'page.withdrawn' => 'inhalte',
        'page.deleted' => 'inhalte',
        'home.shelf_picked' => 'inhalte',
        'page.placeholder_switched' => 'inhalte',
        'page.revision_restored' => 'inhalte',
        'faq.created' => 'inhalte',
        'faq.updated' => 'inhalte',
        'faq.deleted' => 'inhalte',
        'faq.reordered' => 'inhalte',
        'nav.created' => 'inhalte',
        'nav.updated' => 'inhalte',
        'nav.deleted' => 'inhalte',
        'nav.reordered' => 'inhalte',
        'wheel.created' => 'katalog',
        'wheel.updated' => 'katalog',
        'wheel.published' => 'katalog',
        'wheel.unpublished' => 'katalog',
        'wheel.archived' => 'katalog',
        'wheel.restored' => 'katalog',
        'wheel.image_uploaded' => 'katalog',
        'wheel.image_removed' => 'katalog',
        'wheel.images_reordered' => 'katalog',
        'wheel.image_relabelled' => 'katalog',
        'wheel.rating_stated' => 'katalog',
        'wheel.rating_removed' => 'katalog',
        'reviews.disclosure_changed' => 'katalog',
        'contact.recipient_changed' => 'verkauf',
        'tyre.created' => 'katalog',
        'tyre.updated' => 'katalog',
        'tyre.deleted' => 'katalog',
        'tyre.model_updated' => 'katalog',
        'tyre.image_uploaded' => 'katalog',
        'tyre.image_removed' => 'katalog',
        'tyre.images_reordered' => 'katalog',
        'tyre.image_relabelled' => 'katalog',
        'brand.created' => 'katalog',
        'brand.restored' => 'katalog',
        'brand.updated' => 'katalog',
        'brand.logo_changed' => 'katalog',
        'brand.logo_removed' => 'katalog',
        'brand.deleted' => 'katalog',
        'catalogue.imported' => 'katalog',
        'catalogue.import_rolled_back' => 'katalog',
        'approval.created' => 'gutachten',
        'approval.updated' => 'gutachten',
        'approval.rows_added' => 'gutachten',
        'approval.row_updated' => 'gutachten',
        'approval.row_deleted' => 'gutachten',
        'approval.released' => 'gutachten',
        'approval.taken_back' => 'gutachten',
        'approval.completeness_answered' => 'gutachten',
        'approval.file_added' => 'gutachten',
        'approval.file_described' => 'gutachten',
        'approval.file_hidden' => 'gutachten',
        'approval.file_shown' => 'gutachten',
        'approval.files_reordered' => 'gutachten',
        'approval.counted' => 'gutachten',
        'approval.count_changed' => 'gutachten',
        'approval.revision_started' => 'gutachten',
        'approval.entry_overridden' => 'gutachten',
        'approval.condition_added' => 'gutachten',
        'approval.condition_changed' => 'gutachten',
        'approval.condition_removed' => 'gutachten',
        'approval.code_deleted' => 'gutachten',
        'approval.condition_level_set' => 'gutachten',
        'conflict.decided' => 'gutachten',
        'approval.fastener_added' => 'gutachten',
        'approval.fastener_removed' => 'gutachten',
        'approval.notice_added' => 'gutachten',
        'approval.notice_removed' => 'gutachten',
        'approval.rework_added' => 'gutachten',
        'approval.rework_removed' => 'gutachten',
        'approval.derating_saved' => 'gutachten',
        'approval.derating_removed' => 'gutachten',
        'approval.combinations_saved' => 'gutachten',
        'approval.combinations_removed' => 'gutachten',
        'approval.combination_applied' => 'gutachten',
        'approval.printed_wheels' => 'gutachten',
        'approval.condition_colour_set' => 'gutachten',
        'approval.combination_added' => 'gutachten',
        'approval.combination_changed' => 'gutachten',
        'approval.combination_removed' => 'gutachten',
        'approval.cell_added' => 'gutachten',
        'approval.cell_removed' => 'gutachten',
        'approval.index_source_answered' => 'gutachten',
        'approval.cars_added' => 'gutachten',
        'approval.car_removed' => 'gutachten',
        'approval.car_entered' => 'gutachten',
        'approval.lines_copied' => 'gutachten',
        'approval.colour_added' => 'gutachten',
        'approval.combination_codes_corrected' => 'gutachten',
        'approval.combination_codes_to_sets' => 'gutachten',
        'approval.vehicle_codes_per_car' => 'gutachten',
        'approval.limit_confirmed' => 'gutachten',
        'condition.created' => 'gutachten',
        'condition.updated' => 'gutachten',
        'condition.deleted' => 'gutachten',
        'vehicle.legal_data_updated' => 'fahrzeuge',
        'vehicle.created_from_document' => 'fahrzeuge',
        'vehicle.confirmed_by_hand' => 'fahrzeuge',
        'vehicle.merged_from_dataset' => 'fahrzeuge',
        'vehicle.merge_applied' => 'fahrzeuge',
        'vehicle.created_manually' => 'fahrzeuge',
        'vehicle.import_applied' => 'fahrzeuge',
        'vehicle.corrected' => 'fahrzeuge',
        'vehicle.removed' => 'fahrzeuge',
        'vehicle.test_data_removed' => 'fahrzeuge',
        'vehicle.test_data_purged' => 'fahrzeuge',
        'vehicle.import_rows_purged' => 'fahrzeuge',
        'schema.host_indexes_removed' => 'protokoll',
    ];

    /**
     * The fields a before → after may name, in the order they are listed, with how each value reads.
     * A key not listed here (ids, slugs, timestamps, the currency) is never shown: it is either
     * derived from a field that is, or a code.
     */
    private const FIELDS = [
        'label' => ['Bezeichnung', 'text'],
        'name_de' => ['Bezeichnung', 'text'],
        'make_label_de' => ['Marke', 'text'],
        'description' => ['Beschreibung', 'text'],
        'swatch_hex' => ['Farbwert', 'text'],
        'surcharge_cents' => ['Aufpreis je Rad', 'money'],
        'price_cents' => ['Preis je Sensor', 'money'],
        'is_default' => ['Standardfarbe', 'yesno'],
        'active' => ['Status', 'active'],
        'sort_order' => ['Reihenfolge', 'int'],
    ];

    /** A property whose key matches this is removed before anything else happens. */
    private const SECRET = '/pass(?:word|wort)?|token|secret|hash|remember|totp|recovery|api[_-]?key/i';

    /** Where a denied request was headed, by the first two parts of its route name. */
    private const PAGES = [
        'admin.wuchtgewichte' => 'Zubehörpreise › Wuchtgewichte',
        'admin.rdks' => 'Zubehörpreise › RDKS-Sensoren',
        'admin.rollen' => 'Rollen & Rechte',
        'admin.benutzer' => 'Benutzer',
        'admin.protokoll' => 'Protokoll',
        'admin.gutachten' => 'Gutachten',
        'admin.anfragen' => 'Anfragen',
        'admin.bestellungen' => 'Bestellungen',
        'admin.system' => 'Systemzustand',
        'admin.abdeckung' => 'Abdeckung',
        'admin.nachfrage' => 'Nachfrage',
        'admin.benachrichtigungen' => 'Benachrichtigungen',
        'admin.profil' => 'Profil',
        'admin.seiten' => 'Seiten',
        'admin.faq' => 'FAQ',
        'admin.navigation' => 'Navigation',
        'admin.felgen' => 'Felgen',
        'admin.import' => 'Katalog-Import',
        'admin.auflagen' => 'Auflagen-Katalog',
        'admin.fahrzeuge' => 'Fahrzeuge',
    ];

    /** What a denied request tried to do, as the infinitive that completes „Der Versuch, …". */
    private const ABILITIES = [
        'viewAny' => 'etwas anzusehen',
        'view' => 'etwas anzusehen',
        'create' => 'etwas anzulegen',
        'update' => 'etwas zu ändern',
        'delete' => 'etwas zu löschen',
        'restore' => 'etwas wiederherzustellen',
        'forceDelete' => 'etwas endgültig zu löschen',
        'publish' => 'etwas zu veröffentlichen',
        'export' => 'etwas zu exportieren',
    ];

    private const NOTHING = '–';

    private const NOT_RECORDED = 'nicht erfasst';

    /** Einstellungen › Verkäufer & Versand's fields by the words the page gives them. */
    private const SELLER_SHIPPING_FIELDS = [
        'seller.name' => 'Name des Unternehmens',
        'seller.legal_form' => 'Rechtsform',
        'seller.street' => 'Straße und Hausnummer',
        'seller.zip' => 'PLZ',
        'seller.city' => 'Ort',
        'seller.managing_director' => 'Geschäftsführung',
        'seller.register_court' => 'Registergericht',
        'seller.register_number' => 'Registernummer',
        'seller.vat_id' => 'USt-IdNr.',
        'seller.tax_number' => 'Steuernummer',
        'seller.email' => 'E-Mail-Adresse',
        'seller.phone' => 'Telefon',
        'seller.not_applicable' => 'Häkchen bei „Entfällt“',
        'seller.placeholder' => 'Verkäufer als Platzhalter',
        'shipping.zones' => 'Versandkosten',
        'shipping.delivery_min_days' => 'Lieferzeit von',
        'shipping.delivery_max_days' => 'Lieferzeit bis',
        'shipping.placeholder' => 'Versand als Platzhalter',
    ];

    /** What „Entfällt“ was set for, by the Impressum's words (Seller::MAY_NOT_APPLY). */
    private const NOT_APPLICABLE = ['managing_director' => 'Geschäftsführung', 'register' => 'Registereintrag', 'vat_id' => 'USt-IdNr.', 'phone' => 'Telefon'];

    /** A car's papers' details, by the words „Neues Fahrzeug“ gives them (the admin audit's F-17). */
    private const VEHICLE_FIELDS = [
        'make' => 'Hersteller', 'model' => 'Handelsbezeichnung', 'variant' => 'Variante', 'type_designation' => 'Fahrzeugtyp',
        'hsn' => 'HSN', 'tsn' => 'TSN', 'eg_nummer_raw' => 'EG-Typgenehmigungsnummer', 'power_kw' => 'Leistung in kW',
        'build_from' => 'Gebaut ab', 'build_to' => 'Gebaut bis', 'body_form' => 'Karosserie', 'drive_axle' => 'Antrieb',
        // A car typed from a Gutachten: the page it stands on (B3, D-537).
        'source_page' => 'Seite im Gutachten',
    ];

    /** @var array<int, string|null> */
    private array $roleLabels = [];

    /** @var array<int, string|null> */
    private array $colourNames = [];

    /** @var array<string, string> */
    private array $makeLabels = [];

    /**
     * @return Description
     */
    public function describe(AuditLog $entry): array
    {
        $event = (string) $entry->description;
        $properties = self::withoutSecrets($entry->properties?->toArray() ?? []);

        [$sentence, $changes] = $this->explain($event, $properties, $entry);

        return [
            'sentence' => $sentence,
            'area' => self::areaLabel($event),
            'changes' => $changes,
        ];
    }

    /** The German label of the area an event belongs to. */
    public static function areaLabel(string $event): string
    {
        return self::AREAS[self::EVENTS[$event] ?? 'sonstiges'];
    }

    /**
     * The events that make up one area, for the filter. `sonstiges` has none of its own — it is
     * everything *not* in knownEvents() — so the caller asks for that with a NOT IN.
     *
     * @return list<string>
     */
    public static function eventsIn(string $area): array
    {
        return array_keys(array_filter(self::EVENTS, static fn (string $a): bool => $a === $area));
    }

    /** How many recovery codes are left, as the sentence ends (D-514). */
    private static function recoveryLeft(int $left): string
    {
        return match ($left) {
            0 => 'es ist keiner mehr übrig',
            1 => 'einer ist noch übrig',
            default => $left.' sind noch übrig',
        };
    }

    /** @return list<string> */
    public static function knownEvents(): array
    {
        return array_keys(self::EVENTS);
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private function explain(string $event, array $p, AuditLog $entry): array
    {
        return match ($event) {
            'role.created' => [
                self::text($p, 'copied_from_label') === null
                    ? 'Die Rolle '.self::q(self::text($p, 'label') ?? 'ohne Namen').' wurde angelegt.'
                    : 'Die Rolle '.self::q(self::text($p, 'label') ?? 'ohne Namen').' wurde als Kopie von '
                        .self::q((string) self::text($p, 'copied_from_label')).' angelegt.',
                [],
            ],
            'role.updated' => $this->roleUpdated($p),
            'role.duplicated' => [
                'Die Rolle '.self::q(self::text($p, 'copied_from_label') ?? 'ohne Namen').' wurde dupliziert; die Kopie heißt '
                    .self::q(self::text($p, 'label') ?? 'ohne Namen').'.',
                [],
            ],
            'role.deleted' => ['Die Rolle '.self::q(self::text($p, 'label') ?? 'ohne Namen').' wurde gelöscht.', []],
            'role_permission.updated' => $this->permissionUpdated($p),
            'role_permissions.replaced' => $this->permissionsReplaced($p),
            'admin.invited' => [
                self::text($p, 'role_label') === null
                    ? 'Die Einladung an '.self::address($p).' wurde verschickt.'
                    : 'Die Einladung an '.self::address($p).' mit der Rolle '.self::q((string) self::text($p, 'role_label')).' wurde verschickt.',
                [],
            ],
            'admin.invitation_resent' => ['Die Einladung an '.self::address($p).' wurde noch einmal verschickt.', []],
            'admin.invitation_revoked' => ['Die Einladung an '.self::address($p).' wurde widerrufen.', []],
            'admin.invitation_accepted' => [
                self::text($p, 'role_label') === null
                    ? 'Die Einladung an '.self::address($p).' wurde angenommen.'
                    : 'Die Einladung an '.self::address($p).' wurde angenommen; das Konto hat die Rolle '
                        .self::q((string) self::text($p, 'role_label')).'.',
                [],
            ],
            'admin.role_changed' => [
                'Das Konto '.self::address($p).' hat jetzt die Rolle '.self::q(self::text($p, 'new_role_label') ?? 'ohne Namen').'.',
                [self::change('Rolle', self::text($p, 'old_role_label') ?? self::NOTHING, self::text($p, 'new_role_label') ?? self::NOTHING)],
            ],
            'admin.suspended' => ['Das Konto '.self::address($p).' wurde gesperrt.', []],
            'admin.reactivated' => ['Das Konto '.self::address($p).' wurde wieder entsperrt.', []],
            'admin.sessions_revoked' => ['Das Konto '.self::address($p).' wurde auf allen Geräten abgemeldet.', []],
            // Set from the operator's side (rimify:admin-passwort, D-141), never what it was or became.
            'admin.password_reset' => [
                'Für das Konto '.self::address($p).' wurde ein neues Passwort gesetzt; es wurde auf allen Geräten abgemeldet.'
                    .(self::text($p, 'reason') === null ? '' : ' Grund: '.self::text($p, 'reason')),
                [],
            ],
            'admin.password_changed' => ['Das eigene Passwort wurde geändert.', []],
            // Bestätigung in zwei Schritten (D-514): that it happened — never a key or a code.
            'admin.two_factor_enabled' => ['Die Bestätigung in zwei Schritten wurde eingerichtet.', []],
            'admin.two_factor_replaced' => ['Die Bestätigung in zwei Schritten wurde auf ein neues Gerät übertragen.', []],
            'admin.two_factor_disabled' => ['Die Bestätigung in zwei Schritten wurde ausgeschaltet.', []],
            'admin.two_factor_recovery_renewed' => ['Für die Bestätigung in zwei Schritten wurden neue Wiederherstellungscodes erzeugt.', []],
            'admin.two_factor_recovery_used' => [
                'Die Anmeldung wurde mit einem Wiederherstellungscode bestätigt'.(is_int($p['left'] ?? null) ? '; '.self::recoveryLeft((int) $p['left']).'.' : '.'),
                [],
            ],
            'admin.two_factor_reset' => [
                'Für das Konto '.self::address($p).' wurde die Bestätigung in zwei Schritten entfernt; es wurde auf allen Geräten abgemeldet.'
                    .(self::text($p, 'reason') === null ? '' : ' Grund: '.self::text($p, 'reason')),
                [],
            ],
            'permission.denied' => [self::denied($p), []],
            'weight_colour.created' => [
                'Die Wuchtgewichte-Farbe '.self::q($this->colourName($p, $entry)).' wurde angelegt.',
                self::created($p),
            ],
            'weight_colour.updated' => [
                'Die Wuchtgewichte-Farbe '.self::q($this->colourName($p, $entry)).' wurde geändert.',
                self::diff(self::map($p, 'old'), self::map($p, 'attributes')),
            ],
            'weight_colour.deleted' => ['Die Wuchtgewichte-Farbe '.self::q($this->colourName($p, $entry)).' wurde gelöscht.', []],
            'mounting_fee.updated' => [
                'Der Preis für Montage und Auswuchten wurde geändert.',
                [self::change('Montage und Auswuchten je Rad', self::money($p['old_cents'] ?? null), self::money($p['cents'] ?? null))],
            ],
            'tpms_price.created' => [
                'Der RDKS-Sensorpreis für '.$this->makeLabel($p).' wurde angelegt.',
                self::created($p),
            ],
            'tpms_price.updated' => [
                'Der RDKS-Sensorpreis für '.$this->makeLabel($p).' wurde geändert.',
                self::diff(self::map($p, 'old'), self::map($p, 'attributes') + self::map($p, 'new')),
            ],
            'tpms_price.deleted' => ['Der RDKS-Sensorpreis für '.$this->makeLabel($p).' wurde gelöscht.', []],
            'tpms_default_price.updated' => [
                'Der Standardpreis für RDKS-Sensoren wurde geändert.',
                [self::change('Standardpreis je Sensor', self::money($p['old_cents'] ?? null), self::money($p['cents'] ?? null))],
            ],
            'audit_log.exported' => [self::exported($p), []],
            'demo.purged' => self::demoPurged($p),
            // The acceptance set's documents given their own, marked copies of their PDFs (decision 6, D-268).
            'demo.example_pdfs' => self::examplePdfs($p),
            // The strip's „Demodaten entfernen“ refused as a whole: recorded, so a press that changed nothing is still seen.
            'demo.purge_refused' => [
                'Das Entfernen der Demodaten wurde abgelehnt; es hat sich nichts geändert.'.(self::list($p, 'reasons') === [] ? '' : ' Grund: '.self::list($p, 'reasons')[0]),
                [],
            ],
            'system.reset' => self::reset($p),
            'system.reset_undone' => [
                'Das Zurücksetzen der Testumgebung ('.self::resetLevel($p).') wurde rückgängig gemacht. '
                    .(self::text($p, 'level') === ResetLevel::Demo->value
                        ? 'Die Demodaten sind wieder da, auch das Demo-Team und seine Protokolleinträge. Die übrigen Benutzer und Protokolleinträge sind geblieben.'
                        : 'Der Stand davor ist wieder da; Benutzer, Rollen, Einstellungen und das Protokoll sind geblieben.'),
                [],
            ],
            'system.reset_failed' => [self::resetFailed($p), []],
            // The append-only check refused a reset or an undo before anything changed (ResetProbe, R-12.3).
            'system.reset_refused' => [
                self::resetAction($p).' wurde abgelehnt, bevor sich etwas änderte. '.self::checks($p, 'failures', 'Prüfung '.(self::text($p, 'when') ?? 'vorher')),
                [],
            ],
            'system.reset_recovered' => [self::resetAction($p).' wurde unterbrochen. Die Datenbank wurde aus der Sicherung wiederhergestellt.', []],
            // The undo window closing is never silent (the reset brief of 05.10.2026, §3.3).
            'system.reset_backup_removed' => [self::backupRemoved($p), []],
            'storage.settings_updated' => self::storageUpdated($p),
            'mail.settings_updated' => self::mailUpdated($p),
            'mail.sns_subscribed' => ['Amazon SES meldet unzustellbare Adressen und Beschwerden ab jetzt an den Shop (Thema '.self::q(self::text($p, 'topic') ?? 'ohne Namen').').', []],
            'mail.suppressed' => [(($p['reason'] ?? null) === 'complaint'
                ? 'Amazon SES meldet eine Beschwerde von '.self::q(self::text($p, 'email') ?? 'unbekannt').' ('.(self::text($p, 'detail') ?? 'ohne Angabe').'): Der Shop schickt dieser Adresse nichts mehr.'
                : 'Amazon SES meldet '.self::q(self::text($p, 'email') ?? 'unbekannt').' als dauerhaft unzustellbar ('.(self::text($p, 'detail') ?? 'ohne Angabe').'): Der Shop schickt dieser Adresse nichts mehr.'), []],
            'mail.suppression_released' => ['Die Sperre für '.self::q(self::text($p, 'email') ?? 'unbekannt').' wurde aufgehoben: Der Shop schickt dieser Adresse wieder Mails.', []],
            'mail.test_sent' => [($p['ok'] ?? false) === true
                ? 'Eine Test-E-Mail an '.self::q(self::text($p, 'to') ?? 'unbekannt').' wurde verschickt.'
                : 'Eine Test-E-Mail an '.self::q(self::text($p, 'to') ?? 'unbekannt').' wurde nicht verschickt: '.(self::text($p, 'error') ?? 'ohne Angabe eines Grundes'), []],
            'orders.exported' => [self::ordersExported($p), []],
            'order.shipped' => [
                'Die Bestellung '.self::q(self::text($p, 'order') ?? 'ohne Nummer').' wurde als versendet markiert'
                    .(self::text($p, 'tracking') === null ? '.' : ', Sendungsnummer '.self::q((string) self::text($p, 'tracking')).'.'),
                [],
            ],
            'order.delivered' => ['Die Bestellung '.self::q(self::text($p, 'order') ?? 'ohne Nummer').' wurde als zugestellt markiert. Einige Tage danach lädt der Shop zur Bewertung ein.', []],
            // A test payment sells nothing: the smoke's order, or a check's, gives its goods back (D-146).
            'order.test_stock_returned' => [
                'Die Testbestellung '.self::q(self::text($p, 'order') ?? 'ohne Nummer').' war nur mit der Testzahlung bezahlt; die bestellte Ware ('.(int) ($p['quantity'] ?? 0).' Stück) ist wieder auf Lager.'
                    .(self::text($p, 'reason') === null ? '' : ' Grund: '.self::text($p, 'reason')),
                [],
            ],
            // An entry ages: what the status was then, never „jetzt“.
            'order.status_changed' => [
                'Der Status der Bestellung '.self::order($p).' wechselte von '.self::q(self::status(self::text($p, 'from'))).' zu '.self::q(self::status(self::text($p, 'to'))).'.',
                [],
            ],
            'order.confirmation_sent' => [
                'Die Bestellbestätigung zur Bestellung '.self::order($p).' wurde verschickt'
                    .(self::text($p, 'invoice') === null ? '.' : ', mit der Rechnung '.self::q((string) self::text($p, 'invoice')).'.'),
                [],
            ],
            'order.confirmation_failed' => ['Die Bestellbestätigung zur Bestellung '.self::order($p).' konnte nicht verschickt werden.'.self::error($p), []],
            'order.confirmation_not_mailed' => [
                'Die Bestellbestätigung zur Bestellung '.self::order($p).' wurde nicht verschickt: Der Shop verschickt noch keine E-Mails (Einstellungen › E-Mail).',
                [],
            ],
            'order.shipping_mail_sent' => [
                'Die Versandmail zur Bestellung '.self::order($p).' wurde verschickt'
                    .(self::text($p, 'tracking') === null ? ', ohne Sendungsnummer.' : ', mit der Sendungsnummer '.self::q((string) self::text($p, 'tracking')).'.'),
                [],
            ],
            'order.shipping_mail_failed' => ['Die Versandmail zur Bestellung '.self::order($p).' konnte nicht verschickt werden.'.self::error($p), []],
            'order.refunded' => [self::refunded($p), []],
            'order.refund_refused' => ['Eine Erstattung von '.self::money($p['amount_cents'] ?? null).' zur Bestellung '.self::order($p).' wurde abgelehnt; erstattet wurde nichts.'.self::error($p), []],
            'order.refund_paper_failed' => ['Zur Erstattung der Bestellung '.self::order($p).' ließ sich die Gutschrift nicht erstellen oder die Mail nicht verschicken. Die Erstattung selbst ist gebucht.'.self::error($p), []],
            'invoice.failed' => ['Zur Bestellung '.self::order($p).' konnte die Rechnung nicht ausgestellt werden; die Bestellung bleibt bezahlt.'.self::error($p), []],
            // Stripe issues the invoice (his admin item 17, D-361).
            'stripe_invoice.issued' => ['Für die Bestellung '.self::order($p).' hat Stripe die Rechnung '.self::q(self::text($p, 'number') ?? '–').' ausgestellt und als bezahlt markiert ('.self::money($p['total_cents'] ?? null).').', []],
            'stripe_invoice.failed' => ['Für die Bestellung '.self::order($p).' konnte Stripe die Rechnung noch nicht ausstellen. Der Shop versucht es in wenigen Minuten erneut; die Bestellung bleibt bezahlt.'.self::error($p), []],
            'stripe_invoice.gave_up' => ['Für die Bestellung '.self::order($p).' hat Stripe auch nach fünf weiteren Versuchen keine Rechnung ausgestellt. Sieh im Stripe-Dashboard nach; die Bestellung bleibt bezahlt.'.self::error($p), []],
            'invoice_export.failed' => ['Die Stripe-Rechnung '.self::q(self::text($p, 'number') ?? (self::text($p, 'invoice') ?? '–')).' vom '.(self::text($p, 'date') ?? '–').' konnte nach drei Versuchen nicht nach S3 kopiert werden.'.self::error($p), []],
            'invoice.series_opened' => [
                'Die echten Rechnungsnummern wurden eröffnet: Die erste Rechnung trägt die Nummer '.self::q(self::text($p, 'invoice_first') ?? '–')
                    .', die erste Gutschrift '.self::q(self::text($p, 'credit_note_first') ?? '–').'.',
                [],
            ],
            'dispute.evidence_submitted' => [self::evidenceSubmitted($p), []],
            'settings.seller_shipping_updated' => self::sellerShippingUpdated($p),
            'shipping_method.created' => ['Die Versandart '.self::q((string) ($p['method'] ?? '')).' wurde angelegt.', self::shippingChanges([], self::map($p, 'values'))],
            'shipping_method.updated' => self::shippingMethodUpdated($p),
            'shipping_method.sorted' => ['Die Reihenfolge der Versandarten wurde geändert: '.implode(', ', array_map('strval', array_values(self::map($p, 'order')))).'.', []],
            'shipping_method.deleted' => [
                'Die Versandart '.self::q((string) ($p['method'] ?? '')).' wurde gelöscht'
                    .(isset(self::map($p, 'values')['price_cents']) ? ' ('.self::money(self::map($p, 'values')['price_cents']).', '.(string) (self::map($p, 'values')['delivery'] ?? '–').')' : '')
                    .'. Bestellungen behalten, womit sie verschickt werden.',
                [],
            ],
            'payments.settings_updated' => self::paymentsUpdated($p),
            'payments.connection_tested' => [
                ($p['ok'] ?? false) === true
                    ? 'Die Verbindung zu Stripe wurde geprüft und steht'.(self::text($p, 'account') === null ? '.' : ' (Konto '.self::q((string) self::text($p, 'account')).').')
                    : 'Die Verbindung zu Stripe wurde geprüft: Stripe hat sie abgelehnt.'.self::error($p),
                [],
            ],
            'brand.manufacturer_updated' => [
                'Die Herstellerangaben der Marke '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurden gespeichert'
                    .(($p['complete'] ?? false) === true ? '; sie sind vollständig.' : '; es fehlen noch Angaben.'),
                [],
            ],
            'reviews.invited' => [self::count((int) ($p['count'] ?? 0), 'Einladung zur Bewertung wurde', 'Einladungen zur Bewertung wurden').' verschickt.', []],
            'review.hidden' => ['Eine Bewertung zur Bestellung '.self::q(self::text($p, 'order') ?? 'ohne Nummer').' wurde ausgeblendet: '.self::q(self::text($p, 'reason') ?? 'ohne Grund').'.', []],
            'review.shown' => ['Eine Bewertung zur Bestellung '.self::q(self::text($p, 'order') ?? 'ohne Nummer').' wurde wieder eingeblendet.', []],
            'review.replied' => ['Auf eine Bewertung zur Bestellung '.self::q(self::text($p, 'order') ?? 'ohne Nummer').' wurde geantwortet.', []],
            'review.reply_removed' => ['Die Antwort auf eine Bewertung zur Bestellung '.self::q(self::text($p, 'order') ?? 'ohne Nummer').' wurde entfernt.', []],
            'demand.marked' => [self::demandMarked($p), []],
            'demand.unmarked' => ['Die Markierung der Nachfrage-Lücke '.self::q(self::text($p, 'gap') ?? 'ohne Namen').' wurde aufgehoben. Sie ist wieder offen.', []],
            'page.created' => ['Der Blog-Artikel '.self::page($p).' wurde angelegt. Er ist noch nicht veröffentlicht.', []],
            // Inhalte › Texte (D-528, D-538): one standard text, its page and kind, the old and the new wording.
            'shop_text.updated', 'shop_text.restored' => self::shopText($p, $event === 'shop_text.restored'),
            'page.draft_saved' => ['Für die Seite '.self::page($p).' wurde ein Entwurf gespeichert.', []],
            'page.image_uploaded' => ['Für den Blog-Artikel '.self::page($p).' wurde ein Bild hochgeladen ('.self::q(self::text($p, 'file') ?? 'ohne Namen').'). Im Shop erscheint es erst, wenn ein Entwurf mit diesem Bild veröffentlicht wird.', []],
            'page.draft_discarded' => ['Der Entwurf der Seite '.self::page($p).' wurde verworfen.', []],
            'page.published' => self::pagePublished($p),
            'page.withdrawn' => ['Der Blog-Artikel '.self::page($p).' wurde zurückgezogen und ist nicht mehr im Shop zu sehen.', []],
            // His #5 (D-353): the picks that fill the homepage's shelf after what sold.
            'home.shelf_picked' => ['Die Auswahl für „Meistgekaufte Felgen“ auf der Startseite wurde geändert: '.self::picks($p['after'] ?? null).' (vorher: '.self::picks($p['before'] ?? null).').', []],
            // His admin item 12 (D-351): the article leaves the list and the shop; its published versions stay.
            'page.deleted' => ['Der Blog-Artikel '.self::page($p).' wurde gelöscht'.(($p['was_published'] ?? false) === true ? ' und ist nicht mehr im Shop zu sehen' : '').'. Seine veröffentlichten Fassungen bleiben gespeichert.', []],
            'page.placeholder_switched' => [self::placeholderSwitched($p), []],
            'page.revision_restored' => [self::revisionRestored($p), []],
            'faq.created' => [
                'Die Frage '.self::q(self::text($p, 'question') ?? 'ohne Text').' wurde angelegt'
                    .(($p['published'] ?? false) === true ? ' und ist im Shop zu sehen.' : '; sie ist noch ausgeblendet.'),
                [],
            ],
            'faq.updated' => self::faqUpdated($p),
            'faq.deleted' => ['Die Frage '.self::q(self::text($p, 'question') ?? 'ohne Text').' wurde gelöscht.', []],
            'faq.reordered' => ['Die Reihenfolge der FAQ wurde geändert.', []],
            'nav.created' => ['Im Menü '.self::menu($p).' wurde der Eintrag '.self::q(self::text($p, 'label') ?? 'ohne Namen').' angelegt.', []],
            'nav.updated' => [
                'Im Menü '.self::menu($p).' wurde der Eintrag '.self::q(self::text($p, 'label') ?? 'ohne Namen').' geändert.',
                self::navChanges($p),
            ],
            'nav.deleted' => ['Aus dem Menü '.self::menu($p).' wurde der Eintrag '.self::q(self::text($p, 'label') ?? 'ohne Namen').' gelöscht.', []],
            'nav.reordered' => ['Die Reihenfolge im Menü '.self::menu($p).' wurde geändert.', []],
            'wheel.created' => ['Die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde als Entwurf angelegt.', []],
            'wheel.updated' => ['Die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde geändert.', []],
            'wheel.published' => ['Die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde veröffentlicht und ist im Shop.', []],
            'wheel.unpublished' => ['Die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde zurückgezogen und ist nicht mehr im Shop.', []],
            'wheel.archived' => ['Die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde archiviert.', []],
            'wheel.restored' => ['Die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde aus dem Archiv geholt; sie ist wieder ein Entwurf.', []],
            'wheel.image_uploaded' => ['Für die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' in '.self::q(self::text($p, 'finish') ?? 'ohne Namen').' wurde ein Foto hochgeladen.', []],
            'wheel.image_removed' => ['Das Foto der Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' in '.self::q(self::text($p, 'finish') ?? 'ohne Namen').' wurde entfernt.', []],
            'wheel.images_reordered' => ['Die Fotos der Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' in '.self::q(self::text($p, 'finish') ?? 'ohne Namen').' wurden neu geordnet.', []],
            'wheel.image_relabelled' => ['Der Alternativtext eines Fotos der Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' in '.self::q(self::text($p, 'finish') ?? 'ohne Namen').' wurde geändert.', []],
            'wheel.rating_stated' => [
                'Für die Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen').' stehen jetzt Sterne von Hand im Shop: '.(self::text($p, 'label') ?? 'ohne Angabe').'.',
                self::text($p, 'before') === null || self::text($p, 'before') === self::text($p, 'label') ? [] : [self::change('Sterne', (string) self::text($p, 'before'), self::text($p, 'label') ?? '–')],
            ],
            'wheel.rating_removed' => [
                'Die Sterne von Hand der Felge '.self::q(self::text($p, 'name') ?? 'ohne Namen')
                    .(self::text($p, 'label') === null ? '' : ' – '.self::text($p, 'label').' –').' wurden entfernt. Der Shop zeigt sie nicht mehr.',
                [],
            ],
            'contact.recipient_changed' => [
                'Neue Nachrichten aus dem Kontaktformular gehen jetzt an '.(self::text($p, 'after') ?? 'keine Adresse').'.',
                [self::change('Empfänger', self::text($p, 'before') ?? '–', self::text($p, 'after') ?? '–')],
            ],
            'reviews.disclosure_changed' => [
                self::text($p, 'after') === null
                    ? 'Der Hinweis neben den Sternen von Hand wurde geleert. Der Shop zeigt keine Sterne von Hand mehr.'
                    : 'Der Hinweis neben den Sternen von Hand wurde geändert.',
                [self::change('Hinweis', self::text($p, 'before') === null ? '–' : self::q((string) self::text($p, 'before')), self::text($p, 'after') === null ? '–' : self::q((string) self::text($p, 'after')))],
            ],
            'tyre.created' => ['Der Reifen '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde angelegt'.self::tyreOffered($p), []],
            'tyre.updated' => ['Der Reifen '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde geändert'.self::tyreChanged($p).self::tyreOffered($p), []],
            'tyre.deleted' => ['Der Reifen '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde entfernt.', []],
            'tyre.model_updated' => ['Das Reifenmodell '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde für alle seine Größen geändert.', []],
            'tyre.image_uploaded' => ['Für das Reifenmodell '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde ein Foto gespeichert.', []],
            'tyre.image_removed' => ['Ein Foto des Reifenmodells '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde entfernt.', []],
            'tyre.images_reordered' => ['Die Fotos des Reifenmodells '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurden neu geordnet.', []],
            'tyre.image_relabelled' => ['Die Beschreibung eines Fotos des Reifenmodells '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde geändert.', []],
            'brand.created' => ['Die Marke '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde angelegt.', []],
            'brand.restored' => ['Die entfernte Marke '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde wieder angelegt'.(($p['with_logo'] ?? false) === true ? ', mit ihrem früheren Logo.' : '.'), []],
            'brand.updated' => ['Die Marke '.self::q(self::text(self::map($p, 'new'), 'name') ?? 'ohne Namen').' wurde geändert.', self::brandChanges($p)],
            'brand.logo_changed' => ['Das Logo der Marke '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde gespeichert.', []],
            'brand.logo_removed' => ['Das Logo der Marke '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde entfernt.', []],
            'brand.deleted' => ['Die Marke '.self::q(self::text($p, 'name') ?? 'ohne Namen').' wurde entfernt.', []],
            'catalogue.imported' => [self::imported($p, 'Die Datei '.self::q(self::text($p, 'file') ?? 'ohne Namen').' wurde in den Katalog importiert'), []],
            'catalogue.import_rolled_back' => ['Der Import der Datei '.self::q(self::text($p, 'file') ?? 'ohne Namen').' wurde zurückgenommen.', []],
            'approval.created' => ['Das Dokument '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde als Entwurf angelegt.', []],
            'approval.updated' => [
                'Die Angaben zum Dokument '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurden geändert'.(($p['pdf'] ?? false) === true ? '; das PDF wurde ersetzt.' : '.'),
                [],
            ],
            'approval.rows_added' => [self::rowsAdded($p), []],
            'approval.row_updated' => ['Eine Zeile im Verwendungsbereich von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde geändert.', []],
            'approval.row_deleted' => ['Eine Zeile wurde aus dem Verwendungsbereich von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' entfernt.', []],
            'approval.released' => [self::released($p), []],
            'approval.taken_back' => [self::takenBack($p), []],
            // D-227: what a person asserted about the entry, in the words the admin shows beside the document.
            'approval.completeness_answered' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde festgehalten: '.match ($p['completeness'] ?? null) {
                'complete' => 'alle Anlagen und alle Fahrzeuge sind erfasst.',
                'partial' => 'teilweise erfasst'.(self::text($p, 'missing') === null ? '.' : ' – es fehlen: '.self::text($p, 'missing').'.'),
                'unknown' => 'nicht bekannt, ob alles erfasst ist.',
                default => 'eine Antwort, die es nicht gibt.',
            }, []],
            // The paper's PDFs (D-494): said by their label, as the customer reads it.
            'approval.file_added' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde das PDF '.self::q(self::text($p, 'label') ?? 'ohne Bezeichnung').' hinzugefügt.', []],
            'approval.file_described' => ['Ein PDF zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' heißt jetzt '.self::q(self::text($p, 'label') ?? 'ohne Bezeichnung').(self::text($p, 'before') === null || self::text($p, 'before') === self::text($p, 'label') ? '.' : ' (vorher '.self::q((string) self::text($p, 'before')).').'), []],
            'approval.file_hidden' => ['Das PDF '.self::q(self::text($p, 'label') ?? 'ohne Bezeichnung').' zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde im Shop ausgeblendet. Es bleibt gespeichert.', []],
            'approval.file_shown' => ['Das PDF '.self::q(self::text($p, 'label') ?? 'ohne Bezeichnung').' zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' ist im Shop wieder zu sehen.', []],
            'approval.files_reordered' => ['Die Reihenfolge der PDFs zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde geändert.', []],
            // ADMIN-GEFUNDEN 511: the count read off the PDF, and whether any row stood when it was taken.
            'approval.counted' => [self::counted($p), []],
            'approval.count_changed' => ['Die Zählung zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde geändert'.self::whenCounted($p).'.', self::countChanges($p)],
            // ADMIN-GEFUNDEN 510: the way back into a released document.
            'approval.revision_started' => [
                'Zu '.self::q(self::text($p, 'from') ?? self::text($p, 'document') ?? 'ohne Nummer').' wurde Fassung '.(self::text($p, 'revision') ?? '–').' als Entwurf angelegt, mit '
                    .(is_int($p['rows'] ?? null) ? ($p['rows'] === 1 ? 'einer Zeile' : $p['rows'].' Zeilen') : 'ihren Zeilen').'.',
                [],
            ],
            'approval.entry_overridden' => [
                match ($p['override'] ?? null) {
                    'required' => 'In einer Zeile von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde die Eintragung abweichend von den Codes auf „erforderlich“ gesetzt: '.self::q(self::text($p, 'reason') ?? 'ohne Grund').'.',
                    'not_required' => 'In einer Zeile von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde die Eintragung abweichend von den Codes auf „nicht erforderlich“ gesetzt: '.self::q(self::text($p, 'reason') ?? 'ohne Grund').'.',
                    default => 'In einer Zeile von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' folgt die Eintragung wieder den Codes.',
                },
                [],
            ],
            'approval.condition_added' => ['Im Auflagenverzeichnis von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde der Code '.self::q(self::text($p, 'code') ?? '–').' angelegt.', []],
            'approval.condition_changed' => ['Im Auflagenverzeichnis von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde der Code '.self::q(self::text($p, 'code') ?? '–').' geändert.', []],
            'approval.condition_removed' => ['Aus dem Auflagenverzeichnis von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde der Code '.self::q(self::text($p, 'code') ?? '–').' entfernt.', []],
            // Deleted everywhere (D-461): where it stood, as the person was shown before confirming.
            'approval.code_deleted' => ['Aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde der Code '.self::q(self::text($p, 'code') ?? '–').' überall gelöscht. '.DocumentConditions::usageSentence(self::text($p, 'code') ?? '–', ['combinations' => (int) ($p['combinations'] ?? 0), 'cars' => (int) ($p['cars'] ?? 0), 'rows' => (int) ($p['rows'] ?? 0), 'reworks' => (int) ($p['reworks'] ?? 0)]), []],
            // The level, not a look the shop would give it: a level moves only an answer's label (D-247, ADMIN-GEFUNDEN 512).
            'approval.condition_level_set' => [
                'In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' hat der Code '.self::q(self::text($p, 'code') ?? '–').' jetzt die Stufe '
                    .self::q(ConditionLevel::tryFrom((string) self::text($p, 'level'))?->labelDe() ?? self::NOT_RECORDED).'.',
                [self::change(
                    'Stufe',
                    ConditionLevel::tryFrom((string) self::text($p, 'old'))?->labelDe() ?? self::NOT_RECORDED,
                    ConditionLevel::tryFrom((string) self::text($p, 'level'))?->labelDe() ?? self::NOT_RECORDED,
                )],
            ],
            'approval.fastener_added' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde das Befestigungsmittel '.self::q(self::text($p, 'what') ?? '–').' eingetragen.', []],
            'approval.fastener_removed' => ['Aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde das Befestigungsmittel '.self::q(self::text($p, 'what') ?? '–').' entfernt.', []],
            'approval.notice_added' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde der Pflichthinweis '.self::q(self::text($p, 'what') ?? '–').' eingetragen.', []],
            'approval.notice_removed' => ['Aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde der Pflichthinweis '.self::q(self::text($p, 'what') ?? '–').' entfernt.', []],
            'approval.rework_added' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde das Maß der Nacharbeit '.self::q(self::text($p, 'what') ?? '–').' eingetragen.', []],
            'approval.rework_removed' => ['Aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde das Maß der Nacharbeit '.self::q(self::text($p, 'what') ?? '–').' entfernt.', []],
            'approval.derating_saved' => ['Für '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde die Tabelle zur Tragfähigkeit bei hoher Geschwindigkeit gespeichert ('.self::count((int) (self::text($p, 'rows') ?? 0), 'Zeile', 'Zeilen').').', []],
            'approval.limit_confirmed' => ['In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde die Achslast bei '.self::q(self::text($p, 'code') ?? '–').' so bestätigt, wie das Gutachten sie druckt: '.self::q(self::text($p, 'reason') ?? '–').'.', []],
            'approval.derating_removed' => ['Aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde die Tabelle zur Tragfähigkeit bei hoher Geschwindigkeit entfernt.', []],
            // Per EG type-approval number since his admin item 19 (D-358); an entry written before names none.
            'approval.combinations_saved' => ['Für '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurden die Bereifungskombinationen'.self::ofEntry($p).' gespeichert ('.self::count((int) (self::text($p, 'combinations') ?? 0), 'Kombination', 'Kombinationen').').', []],
            'approval.combinations_removed' => ['Aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurden die Bereifungskombinationen'.self::ofEntry($p).' entfernt.', []],
            'approval.combination_applied' => [
                'In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde die Kombination Nr. '.(self::text($p, 'number') ?? '–')
                    .' der EG-Typgenehmigungsnummer '.self::q(self::text($p, 'from') ?? '–').' für weitere EG-Nummern übernommen: '
                    .self::count((int) (self::text($p, 'added') ?? 0), 'neu eingetragen', 'neu eingetragen').', '
                    .self::count(max(0, (is_array($p['targets'] ?? null) ? count($p['targets']) : 0) - (int) (self::text($p, 'added') ?? 0)), 'hatte sie schon', 'hatten sie schon').'.',
                [],
            ],
            'conflict.decided' => [
                'Der Konflikt zu '.self::q(trim((self::text($p, 'vehicle') ?? 'einem Fahrzeug').' · '.(self::text($p, 'wheel') ?? 'einer Felge'))).' wurde entschieden: '
                    .(($p['mode'] ?? null) === 'only'
                        ? 'Nur '.self::q(self::text($p, 'document') ?? 'ein Gutachten').' gilt.'
                        : 'Beide Gutachten gelten jeweils für sich.')
                    .' Grund: '.self::q(self::text($p, 'reason') ?? 'ohne Grund').'.',
                [],
            ],
            'condition.created' => ['Die Auflage '.self::q(self::text($p, 'text') ?? 'ohne Text').' wurde angelegt.', []],
            'condition.updated' => [
                'Die Auflage '.self::q(self::text($p, 'code') ?? 'ohne Schlüssel').' wurde geändert.',
                [self::change('Wortlaut', self::text($p, 'old_text') ?? self::NOTHING, self::text($p, 'text') ?? self::NOTHING)],
            ],
            'condition.deleted' => ['Die Auflage '.self::q(self::text($p, 'text') ?? 'ohne Text').' wurde gelöscht.', []],
            'vehicle.merged_from_dataset' => [
                'Das Fahrzeug '.self::q(self::text($p, 'vehicle') ?? 'ohne Namen').' wurde aus dem Fahrzeugdatensatz ergänzt; nur leere Felder wurden gefüllt.',
                [],
            ],
            'vehicle.merge_applied' => [
                'Ein Fahrzeugdatensatz wurde zusammengeführt: '.self::count((int) (self::text($p, 'changed') ?? 0), 'Fahrzeug', 'Fahrzeuge').' ergänzt, '
                    .GermanFormat::integer((int) (self::text($p, 'ambiguous') ?? 0)).' unklar, '.GermanFormat::integer((int) (self::text($p, 'new') ?? 0)).' neu.',
                [],
            ],
            'approval.index_source_answered' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde eingetragen, wie das Gutachten Lastindex und Geschwindigkeitssymbol angibt.', []],
            'approval.condition_colour_set' => ['In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' erscheint Code '.self::q(self::text($p, 'code') ?? '–').' im Shop jetzt anders.', [self::change('Farbe', self::text($p, 'old') ?? self::NOTHING, self::text($p, 'colour') ?? self::NOTHING)]],
            'approval.printed_wheels' => ['Für '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurden die Raddaten aus dem Gutachten eingetragen.', []],
            'approval.combination_added' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' kam die Felgenkombination '.self::q(self::text($p, 'combination') ?? '–').' hinzu.', []],
            'approval.combination_changed' => ['In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde eine Felgenkombination geändert.', [self::change('Felgenkombination', self::text($p, 'from') ?? self::NOTHING, self::text($p, 'combination') ?? self::NOTHING)]],
            'approval.combination_removed' => ['Aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde die Felgenkombination '.self::q(self::text($p, 'combination') ?? '–').' entfernt.', []],
            'approval.cell_added' => ['Das Fahrzeug '.self::q(self::text($p, 'car') ?? 'ohne Namen').' steht in '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wieder bei der Felgenkombination '.self::q(self::text($p, 'combination') ?? '–').'.', []],
            'approval.cell_removed' => ['Das Fahrzeug '.self::q(self::text($p, 'car') ?? 'ohne Namen').' wurde in '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' aus der Felgenkombination '.self::q(self::text($p, 'combination') ?? '–').' genommen.', []],
            'approval.cars_added' => ['Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' hinzugefügt: '.self::count((int) (self::text($p, 'cars') ?? 0), 'Fahrzeug', 'Fahrzeuge').'.', []],
            'approval.car_removed' => ['Das Fahrzeug '.self::q(self::text($p, 'car') ?? 'ohne Namen').' wurde aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' entfernt.', []],
            'approval.car_entered' => ['In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurden die Reifen von '.self::q(self::text($p, 'car') ?? 'ohne Namen').' eingetragen oder geändert.', []],
            'approval.lines_copied' => [
                'In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurden die Reifen von '.self::q(self::text($p, 'from') ?? 'ohne Namen').' auf '.self::count((int) (self::text($p, 'cars') ?? 0), 'Fahrzeug', 'Fahrzeuge')
                    .' kopiert: '.self::count((int) (self::text($p, 'lines') ?? 0), 'Zeile', 'Zeilen').(($p['replace'] ?? false) === true ? ', was dort stand, wurde ersetzt.' : ', was dort stand, blieb.'),
                [],
            ],
            'approval.combination_codes_corrected' => [
                'In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' gilt '.implode(', ', array_map(self::q(...), self::list($p, 'codes'))).' jetzt nur noch für die Reifenkombination, bei der der Code eingetragen ist: '
                    .self::count((int) (self::text($p, 'sizes') ?? 0), 'Reifengröße', 'Reifengrößen').' einer anderen Kombination tragen ihn nicht mehr.',
                [],
            ],
            'approval.combination_codes_to_sets' => [
                'In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' stehen '.implode(', ', array_map(self::q(...), self::list($p, 'codes')))
                    .' jetzt an der Reifenkombination, neben der sie eingetragen sind – für beide Achsen und für keine andere Kombination: '
                    .self::count((int) (self::text($p, 'combinations') ?? 0), 'Kombination', 'Kombinationen').', vorher an '
                    .self::count((int) (self::text($p, 'sizes') ?? 0), 'Reifengröße', 'Reifengrößen').'.',
                [],
            ],
            'approval.vehicle_codes_per_car' => [
                'In '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' gelten die allgemeinen Codes '.implode(', ', array_map(self::q(...), self::list($p, 'codes')))
                    .' jetzt für jede Felgenkombination ihres Fahrzeugs: an '.self::count((int) (self::text($p, 'rows') ?? 0), 'Zeile', 'Zeilen').' ergänzt.',
                [],
            ],
            'approval.colour_added' => ['Für eine neue Farbe von '.self::q(self::text($p, 'size') ?? '–').' kam in '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' dazu: '.self::count((int) (self::text($p, 'rows') ?? 0), 'Zeile', 'Zeilen').'.', []],
            'vehicle.confirmed_by_hand' => ['Die Daten von '.self::q(self::text($p, 'vehicle') ?? 'ohne Namen').' wurden im Gutachten '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' von Hand als geprüft bestätigt.', []],
            'vehicle.created_from_document' => [
                'Das Fahrzeug '.self::q(self::text($p, 'vehicle') ?? 'ohne Namen').' wurde aus '.self::q(self::text($p, 'document') ?? 'ohne Nummer')
                    .(self::text($p, 'page') === null ? '' : ', Seite '.self::text($p, 'page')).' angelegt, '
                    // D-521: a number in another form, stored as the person chose; nothing joins on it by itself.
                    .(($p['eu_form'] ?? true) === false
                        ? 'mit der Nummer '.self::q(self::text($p, 'eg') ?? '–').' (nicht im EU-Format, wird nie von selbst zusammengeführt)'
                        : 'mit der EG-Typgenehmigungsnummer '.self::q(self::text($p, 'eg') ?? '–')).'; ohne HSN und TSN.',
                [],
            ],
            'vehicle.legal_data_updated' => [
                'Die Achslasten und die Höchstgeschwindigkeit von '.self::q(self::text($p, 'vehicle') ?? 'ohne Namen').' wurden eingetragen'
                    .(($p['complete'] ?? false) === true ? '; das Fahrzeug ist vollständig.' : '; es fehlen noch Angaben.'),
                [],
            ],
            'vehicle.created_manually' => [
                'Das Fahrzeug '.self::q(self::text($p, 'vehicle') ?? 'ohne Namen').' wurde von Hand aus den Fahrzeugpapieren angelegt, mit der EG-Typgenehmigungsnummer '
                    .self::q(self::text($p, 'eg') ?? '–').(($p['complete'] ?? false) === true ? '; es ist vollständig.' : '; es fehlen noch Angaben.'),
                [],
            ],
            'vehicle.import_applied' => [self::vehicleImport($p), []],
            'vehicle.corrected' => self::vehicleCorrected($p),
            // B3, D-537: a car a person added, taken out softly (R-04) while nothing rested on it.
            'vehicle.removed' => [
                'Das Fahrzeug '.self::q(self::text($p, 'vehicle') ?? 'ohne Namen').' wurde entfernt: Es steht nicht mehr in der Fahrzeugauswahl und in der Fahrzeugliste; '
                    .(self::text($p, 'source') === 'gutachten' ? 'es war aus einem Gutachten angelegt.' : 'es war von Hand angelegt.'),
                [],
            ],
            // D-462, D-476, D-477: the cars and rows of test imports, written on the preview by hand — and the indexes the
            // host adds on its own, removed by every release.
            'vehicle.test_data_removed' => [
                self::count(self::number($p, 'count'), 'Testfahrzeug', 'Testfahrzeuge').' '.self::q(self::text($p, 'make') ?? 'ohne Namen')
                    .self::runs($p).' wurden aus der Fahrzeugauswahl genommen; sie lassen sich wiederherstellen.',
                [],
            ],
            'vehicle.test_data_purged' => [
                self::count(self::number($p, 'count'), 'Testfahrzeug', 'Testfahrzeuge').' '.self::q(self::text($p, 'make') ?? 'ohne Namen')
                    .self::runs($p).' wurden endgültig gelöscht'.self::backup($p).'.',
                [],
            ],
            'vehicle.import_rows_purged' => [
                'Die '.self::count(self::number($p, 'count'), 'Zeile', 'Zeilen').self::runs($p).' wurden gelöscht'.self::backup($p).'; die Importe selbst bleiben stehen.',
                [],
            ],
            'schema.host_indexes_removed' => [self::hostIndexes($p), []],
            default => [
                'Hier wurde etwas geändert, das das Protokoll noch nicht in Worten beschreiben kann.',
                self::diff(self::map($p, 'old'), self::map($p, 'attributes') + self::map($p, 'new')),
            ],
        };
    }

    /**
     * A vehicle dataset imported (D-297): the file, and each count that is not nought — what came in new, what its own
     * source updated, what it completed, and what it refused.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function vehicleImport(array $p): string
    {
        $summary = self::map($p, 'summary');
        $n = static fn (string $key): int => is_numeric($summary[$key] ?? null) ? (int) $summary[$key] : 0;
        $parts = array_filter([
            $n('create') > 0 ? self::count($n('create'), 'Fahrzeug neu', 'Fahrzeuge neu') : null,
            $n('update') > 0 ? GermanFormat::integer($n('update')).' geändert' : null,
            $n('merge') > 0 ? GermanFormat::integer($n('merge')).' ergänzt' : null,
            $n('refused') > 0 ? GermanFormat::integer($n('refused')).' abgelehnt' : null,
        ]);

        return 'Der Fahrzeugdatensatz '.self::q(self::text($p, 'file') ?? 'ohne Namen').' wurde importiert'
            .($parts === [] ? '.' : ': '.implode(', ', $parts).'.');
    }

    /** @param  array<array-key, mixed>  $p */
    private static function number(array $p, string $key): int
    {
        return is_numeric($p[$key] ?? null) ? (int) $p[$key] : 0;
    }

    /** „ aus dem Import 1“, „ aus den Importen 1, 2 und 3“ — or nothing where no run is named. */
    /** @param  array<array-key, mixed>  $p */
    private static function runs(array $p): string
    {
        $runs = array_values(array_map(static fn (mixed $r): string => (string) $r, array_filter(self::map($p, 'runs'), 'is_numeric')));

        if ($runs === []) {
            return '';
        }

        $last = (string) array_pop($runs);

        return $runs === [] ? ' aus dem Import '.$last : ' aus den Importen '.implode(', ', $runs).' und '.$last;
    }

    /** @param  array<array-key, mixed>  $p */
    private static function backup(array $p): string
    {
        $file = self::text($p, 'backup');

        return $file === null ? '' : ', nachdem die Datenbank in '.self::q($file).' gesichert war';
    }

    /**
     * „Ein Index, den der Host selbst angelegt hatte, wurde entfernt: bei den Fahrzeugen, über 2 Spalten.“ — the tables in
     * words, never their names (a code); which columns stays in the entry's data and in the log.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function hostIndexes(array $p): string
    {
        $tables = ['vehicles' => 'bei den Fahrzeugen', 'vehicle_import_rows' => 'bei den Zeilen der Fahrzeugimporte'];
        $named = [];

        foreach (self::map($p, 'indexes') as $index) {
            if (is_array($index) && is_string($index['table'] ?? null)) {
                $columns = count(array_filter((array) ($index['columns'] ?? []), 'is_string'));
                $named[] = ($tables[$index['table']] ?? 'in einer weiteren Tabelle').($columns === 0 ? '' : ', über '.self::count($columns, 'Spalte', 'Spalten'));
            }
        }

        $n = self::number($p, 'count') ?: count($named);

        return ($n === 1 ? 'Ein Index, den der Host selbst angelegt hatte, wurde entfernt' : GermanFormat::integer($n).' Indizes, die der Host selbst angelegt hatte, wurden entfernt')
            .($named === [] ? '.' : ': '.implode('; ', $named).'.');
    }

    /** @param  array<array-key, mixed>  $p */
    private static function rowsAdded(array $p): string
    {
        $rows = is_numeric($p['rows'] ?? null) ? (int) $p['rows'] : 0;

        return 'Im Verwendungsbereich von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' '
            .($rows === 1 ? 'wurde eine Zeile' : 'wurden '.GermanFormat::integer($rows).' Zeilen').' angelegt.';
    }

    /** @param  array<array-key, mixed>  $p */
    private static function released(array $p): string
    {
        $rows = is_numeric($p['rows'] ?? null) ? (int) $p['rows'] : 0;
        $conflicts = is_numeric($p['conflicts'] ?? null) ? (int) $p['conflicts'] : 0;
        $sentence = 'Das Dokument '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde freigegeben: '
            .match ($rows) {
                // A base without rows of its own (DocumentRelease): its facts reach the shop through its Nachträge.
                0 => 'Der Shop übernimmt seine Angaben für seine Nachträge.',
                1 => 'eine Zeile ist jetzt im Shop.',
                default => GermanFormat::integer($rows).' Zeilen sind jetzt im Shop.',
            };

        if ($conflicts > 0) {
            $sentence .= ' '.($conflicts === 1 ? 'Ein Widerspruch zu anderen Gutachten wurde' : GermanFormat::integer($conflicts).' Widersprüche zu anderen Gutachten wurden').' erkannt.';
        }

        // ReleaseOnInstruction: who decided, in the operator's own words — not a click in the browser.
        $instruction = self::text($p, DocumentRelease::ON_INSTRUCTION);

        if ($instruction !== null) {
            $sentence .= ' Nicht im Browser geklickt: freigegeben auf schriftliche Anweisung des Betreibers für die Testumgebung ('
                .(self::text($p, 'environment') ?? 'staging').'), über die Kommandozeile. Anweisung: '.self::q($instruction).'.';
        }

        return $sentence;
    }

    /** @param  array<array-key, mixed>  $p */
    private static function takenBack(array $p): string
    {
        $rows = is_numeric($p['rows'] ?? null) ? (int) $p['rows'] : 0;
        $sentence = 'Die Freigabe von '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde zurückgenommen: '
            .match ($rows) {
                0 => 'Es war keine Zeile im Shop.',
                1 => 'Eine Zeile ist wieder Entwurf und nicht mehr im Shop.',
                default => GermanFormat::integer($rows).' Zeilen sind wieder Entwurf und nicht mehr im Shop.',
            }
        .' Grund: '.self::q(rtrim(self::text($p, 'reason') ?? 'ohne Grund', '.')).'.';

        $instruction = self::text($p, DocumentRelease::ON_INSTRUCTION);

        if ($instruction !== null) {
            $sentence .= ' Nicht im Browser geklickt: zurückgenommen auf schriftliche Anweisung des Betreibers für die Testumgebung ('
                .(self::text($p, 'environment') ?? 'staging').'), über die Kommandozeile. Anweisung: '.self::q($instruction).'.';
        }

        return $sentence;
    }

    /**
     * „… wurde in den Katalog importiert: 12 neue Größen, 30 geänderte Größen, 2 abgelehnt."
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function imported(array $p, string $start): string
    {
        $summary = self::map($p, 'summary');
        $n = static fn (string $key): int => is_numeric($summary[$key] ?? null) ? (int) $summary[$key] : 0;
        $parts = [];

        if ($n('create') > 0) {
            $parts[] = GermanFormat::integer($n('create')).($n('create') === 1 ? ' neue Größe' : ' neue Größen');
        }

        if ($n('update') > 0) {
            $parts[] = GermanFormat::integer($n('update')).($n('update') === 1 ? ' geänderte Größe' : ' geänderte Größen');
        }

        if ($n('refused') > 0) {
            $parts[] = GermanFormat::integer($n('refused')).' abgelehnt';
        }

        return $start.($parts === [] ? '.' : ': '.implode(', ', $parts).'.');
    }

    /**
     * „2 Gutachten des Abnahme-Satzes haben jetzt je eine eigene, als Beispiel gekennzeichnete Kopie …" — and per document
     * the fingerprint it had and the one it has (decision 6, D-268).
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function examplePdfs(array $p): array
    {
        $changes = [];

        foreach (self::map($p, 'documents') as $document) {
            if (is_array($document) && is_string($document['document'] ?? null)) {
                $changes[] = self::change((string) $document['document'], 'PDF-Datei '.self::text($document, 'from'), 'Beispielkopie '.self::text($document, 'to'));
            }
        }

        $count = count($changes);

        return [
            $count === 1
                ? 'Ein Gutachten des Abnahme-Satzes hat jetzt eine eigene, als Beispiel gekennzeichnete Kopie seiner PDF-Datei; die alte Kopie ist entfernt.'
                : GermanFormat::decimal($count, 0).' Gutachten des Abnahme-Satzes haben jetzt je eine eigene, als Beispiel gekennzeichnete Kopie ihrer PDF-Datei; die alten Kopien sind entfernt.',
            $changes,
        ];
    }

    /**
     * „Die Demodaten wurden entfernt: 1.234 Datensätze, eingespielt bis zum 27.09.2026." — and per
     * table how many there were and that none are left (R-12: every purge says what it took).
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function demoPurged(array $p): array
    {
        $total = is_numeric($p['total'] ?? null) ? (int) $p['total'] : 0;
        $anchor = self::day(self::text($p, 'anchor'));
        $sentence = 'Die Demodaten wurden entfernt: '.($total === 1 ? 'ein Datensatz' : GermanFormat::decimal($total, 0).' Datensätze')
            .($anchor === null ? '.' : ", eingespielt bis zum {$anchor}.");
        $changes = [];

        foreach (self::map($p, 'tables') as $table => $count) {
            if (is_string($table) && is_numeric($count)) {
                $changes[] = self::change(DemoTables::LABELS[$table] ?? $table, GermanFormat::decimal((int) $count, 0), '0');
            }
        }

        return [$sentence, $changes];
    }

    /**
     * „Die Testumgebung wurde zurückgesetzt (Shopdaten): 12 Felgen, 3 Gutachten … entfernt.“ — with each count as a
     * row that went to zero, and what stayed.
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function reset(array $p): array
    {
        $changes = [];
        $what = [];

        foreach (self::map($p, 'counts') as $item) {
            if (is_array($item) && is_string($item['label'] ?? null) && is_numeric($item['count'] ?? null)) {
                $changes[] = self::change($item['label'], GermanFormat::integer((int) $item['count']), '0');
                $what[] = GermanFormat::integer((int) $item['count'])."\u{00A0}".$item['label'];
            }
        }

        // „Demodaten“ takes the demo team and its entries (R-12's exemption); every other level keeps them all.
        $sentence = 'Die Testumgebung wurde zurückgesetzt („'.self::resetLevel($p).'“). '
            .($what === [] ? 'Es war nichts zu entfernen.' : 'Entfernt: '.implode(', ', $what).'.')
            .(self::text($p, 'level') === ResetLevel::Demo->value
                ? ' Die übrigen Benutzer und Protokolleinträge sind geblieben.'
                : ' Benutzer, Rollen, Einstellungen und das Protokoll sind geblieben.');

        return [$sentence, $changes];
    }

    /** @param  array<array-key, mixed>  $p */
    private static function resetLevel(array $p): string
    {
        return ResetLevel::tryFrom((string) self::text($p, 'level'))?->label() ?? 'Stufe nicht erfasst';
    }

    /**
     * What was refused, failed or cut off: a reset or the undo of one. Entries written before they carried `op` name
     * an undo in their id („…-undo“) or in when the check ran.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function resetAction(array $p): string
    {
        $op = self::text($p, 'op');
        $undo = $op === 'undo' || ($op === null && (str_contains((string) self::text($p, 'id'), '-undo')
            || str_contains((string) self::text($p, 'when'), 'Rückgängigmachen')));

        return $undo ? 'Das Rückgängigmachen eines Zurücksetzens der Testumgebung' : 'Ein Zurücksetzen der Testumgebung';
    }

    /**
     * A reset that failed, and in what state it left the database: put back and checked, put back and still not
     * protected (the shop stays in maintenance), or not put back yet — with each check that did not hold, by name.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function resetFailed(array $p): string
    {
        $state = match (self::text($p, 'put_back')) {
            'failed' => 'Die Sicherung ließ sich nicht sofort zurückspielen; der Shop bleibt im Wartungsmodus, bis sie zurückgespielt ist und die Prüfung keinen Fehler mehr findet.',
            'unchecked' => 'Die Sicherung ist zurückgespielt, aber auch danach schlägt die Prüfung fehl; der Shop bleibt im Wartungsmodus. '.self::checks($p, 'put_back_failures', 'Nach dem Zurückspielen'),
            default => self::text($p, 'level') === ResetLevel::Demo->value
                ? 'Die Demodaten sind entfernt. Zurückholen lassen sie sich mit „Letztes Zurücksetzen rückgängig machen“ – innerhalb von '.TestEnvironment::KEEP_DAYS.' Tagen und erst, wenn die Prüfung keinen Fehler mehr findet.'
                : 'Die Datenbank wurde aus der Sicherung wiederhergestellt und ist genauso wie vorher.',
        };

        return trim(self::resetAction($p).' ist fehlgeschlagen. '.$state
            .(self::map($p, 'failures') === [] ? '' : ' '.self::checks($p, 'failures', 'Fehlgeschlagen'))
            .(self::text($p, 'reason') === null || self::map($p, 'failures') !== [] ? '' : ' Grund: '.self::text($p, 'reason')));
    }

    /**
     * „Fehlgeschlagen: Eine Änderung an einem Protokolleintrag wurde nicht abgelehnt (erwartet: SQLSTATE 45000) – die Anweisung ging
     * durch.“ — each check that did not hold (ResetProbe), with what the database answered.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function checks(array $p, string $key, string $lead): string
    {
        $items = [];

        foreach (self::map($p, $key) as $failure) {
            if (is_array($failure) && is_string($failure['text'] ?? null)) {
                $items[] = $failure['text'].(is_string($failure['detail'] ?? null) && $failure['detail'] !== '' ? ' – '.$failure['detail'] : '');
            }
        }

        return $items === [] ? '' : $lead.': '.implode('; ', $items).'.';
    }

    /**
     * „Die Sicherung des Zurücksetzens vom 04.10.2026, 19:59 Uhr („Shopdaten“, 5,8 MB) wurde nach sieben Tagen
     * gelöscht. Dieses Zurücksetzen lässt sich nicht mehr rückgängig machen.“
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function backupRemoved(array $p): string
    {
        $at = self::text($p, 'at');
        $when = $at === null ? '' : ' vom '.GermanFormat::dateTime(CarbonImmutable::parse($at));
        $size = is_numeric($p['bytes'] ?? null) ? GermanFormat::decimal(((int) $p['bytes']) / 1_048_576, 1)."\u{00A0}MB" : null;

        if (self::text($p, 'op') === 'undo') {
            return 'Die Sicherung vor dem Rückgängigmachen'.$when.($size === null ? '' : ' ('.$size.')').' wurde nach '.TestEnvironment::KEEP_DAYS.' Tagen gelöscht.';
        }

        return 'Die Sicherung des Zurücksetzens'.$when.' („'.self::resetLevel($p).'“'.($size === null ? '' : ', '.$size).') wurde nach '.TestEnvironment::KEEP_DAYS.' Tagen gelöscht. Dieses Zurücksetzen lässt sich nicht mehr rückgängig machen.';
    }

    /**
     * „Die Speicher-Einstellungen wurden geändert: Bucket, Geheimer Schlüssel. Sie gelten ab jetzt.“ —
     * the keys only as their last four characters, before and after (never a key).
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function storageUpdated(array $p): array
    {
        $fields = array_values(array_filter(is_array($p['changed'] ?? null) ? $p['changed'] : [], 'is_string'));
        $sentence = 'Die Speicher-Einstellungen wurden '.($fields === [] ? 'gespeichert' : 'geändert: '.implode(', ', $fields)).'.'
            .(($p['active'] ?? false) === true ? ' Sie gelten ab jetzt.' : ' Die Verbindung klappte damit nicht; es gelten weiter die bisherigen.');
        $changes = [];

        foreach (['key_last4' => 'Zugriffsschlüssel', 'signing_key_last4' => 'Geheimer Schlüssel'] as $key => $label) {
            $pair = self::map($p, $key);
            $old = is_string($pair['old'] ?? null) ? '…'.$pair['old'] : self::NOTHING;
            $new = is_string($pair['new'] ?? null) ? '…'.$pair['new'] : self::NOTHING;

            if ($old !== $new) {
                $changes[] = self::change($label, $old, $new);
            }
        }

        return [$sentence, $changes];
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function mailUpdated(array $p): array
    {
        $fields = array_values(array_filter(is_array($p['changed'] ?? null) ? $p['changed'] : [], 'is_string'));
        // Brevo since D-450; an entry from before names no provider and was SES's.
        $brevo = ($p['provider'] ?? null) === 'brevo';
        $name = $brevo ? 'Brevo' : 'Amazon SES';
        $sentence = 'Die E-Mail-Einstellungen wurden '.($fields === [] ? 'gespeichert' : 'geändert: '.implode(', ', $fields)).'.'
            .(($p['active'] ?? false) === true ? " Der Zugang zu {$name} funktioniert." : " Der Zugang zu {$name} klappte damit nicht; es gelten weiter die bisherigen.");
        $changes = [];

        foreach (['key_last4' => 'Zugriffsschlüssel', 'signing_key_last4' => $brevo ? 'SMTP-Schlüssel' : 'Geheimer Schlüssel'] as $key => $label) {
            $pair = self::map($p, $key);
            $old = is_string($pair['old'] ?? null) ? '…'.$pair['old'] : self::NOTHING;
            $new = is_string($pair['new'] ?? null) ? '…'.$pair['new'] : self::NOTHING;

            if ($old !== $new) {
                $changes[] = self::change($label, $old, $new);
            }
        }

        return [$sentence, $changes];
    }

    /**
     * „Die Zahlungseinstellungen wurden geändert: Modus, Geheimer Schlüssel.“ — the keys only as their last four
     * characters, before and after (never a key), as the Speicher's.
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function paymentsUpdated(array $p): array
    {
        $fields = self::list($p, 'changed');
        $sentence = 'Die Zahlungseinstellungen wurden '.($fields === [] ? 'ohne Änderung gespeichert' : 'geändert: '.implode(', ', $fields)).'.';
        $mode = self::map($p, 'mode');
        $modeName = static fn (mixed $m): string => match ($m) {
            'live' => 'Livemodus',
            'test' => 'Testmodus',
            default => self::NOTHING,
        };
        $changes = [];

        if ($modeName($mode['old'] ?? null) !== $modeName($mode['new'] ?? null)) {
            $changes[] = self::change('Modus', $modeName($mode['old'] ?? null), $modeName($mode['new'] ?? null));
        }

        foreach (['publishable_last4' => 'Öffentlicher Schlüssel', 'signing_key_last4' => 'Geheimer Schlüssel', 'webhook_last4' => 'Webhook-Signaturschlüssel'] as $key => $label) {
            $pair = self::map($p, $key);
            $old = is_string($pair['old'] ?? null) ? '…'.$pair['old'] : self::NOTHING;
            $new = is_string($pair['new'] ?? null) ? '…'.$pair['new'] : self::NOTHING;

            if ($old !== $new) {
                $changes[] = self::change($label, $old, $new);
            }
        }

        return [$sentence, $changes];
    }

    /**
     * „Die Versandart „Express“ wurde geändert: Preis, Im Shop.“ — each field before and after (D-449).
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function shippingMethodUpdated(array $p): array
    {
        $changes = self::shippingChanges(self::map($p, 'old'), self::map($p, 'new'));

        return ['Die Versandart '.self::q((string) ($p['method'] ?? '')).' wurde geändert: '.implode(', ', array_column($changes, 'label')).'.', $changes];
    }

    /**
     * A shipping method's fields by the words Einstellungen › Versand gives them, in the page's order (D-449).
     *
     * @param  array<array-key, mixed>  $old
     * @param  array<array-key, mixed>  $new
     * @return list<Change>
     */
    private static function shippingChanges(array $old, array $new): array
    {
        $value = static function (string $field, mixed $v): string {
            return match ($field) {
                'price_cents' => self::money($v),
                'free_from_cents' => $v === null ? 'nie' : self::money($v),
                'countries' => implode(', ', array_map(static fn (mixed $c): string => Shipping::COUNTRIES[(string) $c] ?? (string) $c, is_array($v) ? $v : [])),
                'product_types' => $v === null || $v === [] ? 'alle Produkte' : implode(', ', array_map(static fn (mixed $t): string => Shipping::PRODUCT_TYPES[(string) $t] ?? (string) $t, is_array($v) ? $v : [])),
                'active' => $v === true ? 'aktiv' : 'nicht aktiv',
                default => $v === null || $v === '' ? self::NOTHING : (string) (is_scalar($v) ? $v : ''),
            };
        };
        $labels = ['name' => 'Name', 'price_cents' => 'Preis', 'delivery' => 'Lieferzeit', 'free_from_cents' => 'Versandkostenfrei ab', 'countries' => 'Länder', 'product_types' => 'Gilt für', 'description_de' => 'Beschreibung', 'active' => 'Im Shop'];
        $changes = [];

        foreach ($labels as $field => $label) {
            if (array_key_exists($field, $new)) {
                $changes[] = self::change($label, array_key_exists($field, $old) ? $value($field, $old[$field]) : self::NOTHING, $value($field, $new[$field]));
            }
        }

        return $changes;
    }

    /**
     * „Die Angaben zu Verkäufer und Versand wurden geändert: Ort, Versandkosten.“ — each field before and after: nothing
     * here is secret, it is printed on every invoice.
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function sellerShippingUpdated(array $p): array
    {
        $changes = [];
        $stored = self::map($p, 'changes');

        // In the page's order, never the stored one: MySQL keeps a JSON object's keys in an order of its own (by length),
        // MariaDB as written — the same entry read „Ort, Entfällt, Versandkosten“ on one and „Ort, Versandkosten, …“ on
        // the other.
        foreach (self::SELLER_SHIPPING_FIELDS as $field => $label) {
            $pair = $stored[$field] ?? null;

            if (! is_array($pair)) {
                continue;
            }

            $changes[] = self::change($label, self::sellerValue($field, $pair['old'] ?? null), self::sellerValue($field, $pair['new'] ?? null));
        }

        $sentence = ($p['first'] ?? false) === true
            ? 'Die Angaben zu Verkäufer und Versand wurden zum ersten Mal gespeichert.'
            : 'Die Angaben zu Verkäufer und Versand wurden '.($changes === [] ? 'ohne Änderung gespeichert' : 'geändert: '.implode(', ', array_column($changes, 'label'))).'.';

        return [$sentence, $changes];
    }

    private static function sellerValue(string $field, mixed $value): string
    {
        if (is_bool($value)) {
            return $value ? 'ja' : 'nein';
        }

        if ($field === 'seller.not_applicable') {
            $names = array_values(array_filter(array_map(static fn (mixed $key): ?string => is_string($key) ? (self::NOT_APPLICABLE[$key] ?? null) : null, is_array($value) ? $value : [])));

            return $names === [] ? self::NOTHING : implode(', ', $names);
        }

        if ($field === 'shipping.zones') {
            $zone = is_array($value) && is_array($value['DE'] ?? null) ? $value['DE'] : [];
            $free = $zone['free_from_cents'] ?? null;

            return self::money($zone['cost_cents'] ?? null).(is_int($free) ? ', versandkostenfrei ab '.self::money($free) : '');
        }

        if (is_int($value)) {
            return GermanFormat::integer($value);
        }

        return is_string($value) && trim($value) !== '' ? trim($value) : self::NOTHING;
    }

    /**
     * „Die Angaben des Fahrzeugs „…“ wurden korrigiert: Hersteller, Leistung in kW.“ — each before and after, in the
     * form's order; the build window as the month it names.
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function vehicleCorrected(array $p): array
    {
        $old = self::map($p, 'old');
        $new = self::map($p, 'new');
        $read = static function (string $field, mixed $value): string {
            if ($value === null || $value === '') {
                return self::NOTHING;
            }

            if (in_array($field, ['build_from', 'build_to'], true) && is_string($value) && preg_match('/^(\d{4})-(\d{2})/', $value, $m) === 1) {
                return $m[2].'.'.$m[1];
            }

            return is_scalar($value) ? trim((string) $value) : self::NOTHING;
        };
        $changes = [];

        foreach (self::VEHICLE_FIELDS as $field => $label) {
            if (! array_key_exists($field, $new)) {
                continue;
            }

            [$before, $after] = [$read($field, $old[$field] ?? null), $read($field, $new[$field])];

            if ($before !== $after) {
                $changes[] = self::change($label, $before, $after);
            }
        }

        return [
            'Die Angaben des Fahrzeugs '.self::q(self::text($p, 'vehicle') ?? 'ohne Namen').' wurden korrigiert'
                .($changes === [] ? ', ohne Änderung.' : ': '.implode(', ', array_column($changes, 'label')).'.'),
            $changes,
        ];
    }

    /** @param  array<array-key, mixed>  $p  The order's number in quotation marks. */
    private static function order(array $p): string
    {
        return self::q(self::text($p, 'order') ?? 'ohne Nummer');
    }

    /** An order's status by the word the order lists use. */
    private static function status(?string $status): string
    {
        return $status === null ? 'unbekannt' : (OrderStatus::tryFrom($status)?->labelDe() ?? $status);
    }

    /** @param  array<array-key, mixed>  $p  „ Meldung: …“ — what the mail server, Stripe or the PDF answered, where it was kept. */
    private static function error(array $p): string
    {
        $error = self::text($p, 'error');

        return $error === null ? '' : ' Meldung: '.$error;
    }

    /** @param  array<array-key, mixed>  $p */
    private static function refunded(array $p): string
    {
        $amount = self::money($p['amount_cents'] ?? null);
        $reason = self::text($p, 'reason');
        $sentence = (self::text($p, 'status') ?? 'succeeded') === 'succeeded'
            ? 'Zur Bestellung '.self::order($p).' wurden '.$amount.' erstattet.'
            : 'Zur Bestellung '.self::order($p).' wurde eine Erstattung von '.$amount.' beantragt; abgeschlossen ist sie noch nicht.';

        return $sentence.($reason === null ? '' : ' Grund: '.self::q($reason).'.');
    }

    /** @param  array<array-key, mixed>  $p  Evidence for a chargeback: the files and the invoice sent as the receipt. */
    private static function evidenceSubmitted(array $p): string
    {
        $files = count(self::list($p, 'files'));
        $receipt = self::text($p, 'receipt');
        $what = array_values(array_filter([
            $files === 0 ? null : self::count($files, 'Datei', 'Dateien'),
            $receipt === null ? null : 'die Rechnung '.self::q($receipt).' als Beleg',
        ]));

        return 'Zur Rückbuchung der Bestellung '.self::order($p).' wurden Nachweise an Stripe geschickt'.($what === [] ? '.' : ': '.implode(', ', $what).'.');
    }

    /** @param  array<array-key, mixed>  $p */
    private static function demandMarked(array $p): string
    {
        $gap = self::q(self::text($p, 'gap') ?? 'ohne Namen');
        $brand = self::text($p, 'brand');

        if (($p['state'] ?? null) === 'requested') {
            return $brand === null
                ? "Für {$gap} wurde ein Gutachten angefordert."
                : "Für {$gap} wurde das Gutachten bei {$brand} angefordert.";
        }

        return "Die Nachfrage-Lücke {$gap} wurde als beobachtet markiert.";
    }

    /** @param  array<array-key, mixed>  $p */
    private static function page(array $p): string
    {
        return self::q(self::text($p, 'page') ?? self::text($p, 'slug') ?? 'ohne Titel');
    }

    /**
     * „Die Seite „Impressum" wurde veröffentlicht. Geändert: Abschnitt 1 · Text." — the places, not
     * the words: a legal text is thousands of characters, and the version list holds it whole.
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function pagePublished(array $p): array
    {
        $places = array_values(array_filter(
            is_array($p['changes'] ?? null) ? $p['changes'] : [],
            static fn (mixed $place): bool => is_string($place) && $place !== '',
        ));

        $sentence = 'Die Seite '.self::page($p).' wurde veröffentlicht.';

        if ($places === []) {
            $sentence .= ' Der Text blieb unverändert.';
        } else {
            $shown = array_slice($places, 0, 6);
            $more = count($places) - count($shown);
            $tail = match (true) {
                $more === 1 => ' und eine weitere Stelle',
                $more > 1 => ' und '.$more.' weitere Stellen',
                default => '',
            };
            $sentence .= ' Geändert: '.implode(', ', $shown).$tail.'.';
        }

        $note = self::text($p, 'note');

        if ($note !== null) {
            $sentence .= ' Notiz: '.self::q($note).'.';
        }

        $changes = [];
        $reviewed = self::map($p, 'lawyer_reviewed');

        if (isset($reviewed['old'], $reviewed['new']) && $reviewed['old'] !== $reviewed['new']) {
            $changes[] = self::change('Vom Anwalt geprüft', $reviewed['old'] === true ? 'ja' : 'nein', $reviewed['new'] === true ? 'ja' : 'nein');
        }

        return [$sentence, $changes];
    }

    /**
     * „Die Frage „…" wurde geändert: Antwort." — which parts changed, and whether it was shown or
     * hidden, without copying the answer's text into the sentence.
     *
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function faqUpdated(array $p): array
    {
        $question = self::q(self::text($p, 'old_question') ?? self::text($p, 'question') ?? 'ohne Text');
        $names = ['group_key' => 'Gruppe', 'question_de' => 'Frage', 'answer_de' => 'Antwort'];
        $parts = [];

        foreach (is_array($p['changed'] ?? null) ? $p['changed'] : [] as $key) {
            if (is_string($key) && isset($names[$key])) {
                $parts[] = $names[$key];
            }
        }

        $visibility = self::map($p, 'published');
        $changes = [];

        if (isset($visibility['old'], $visibility['new']) && $visibility['old'] !== $visibility['new']) {
            $changes[] = self::change('Im Shop', $visibility['old'] === true ? 'sichtbar' : 'ausgeblendet', $visibility['new'] === true ? 'sichtbar' : 'ausgeblendet');
        }

        $sentence = $parts === []
            ? 'Die Frage '.$question.' wurde geändert.'
            : 'Die Frage '.$question.' wurde geändert: '.implode(', ', $parts).'.';

        return [$sentence, $changes];
    }

    /** @param  array<array-key, mixed>  $p */
    private static function menu(array $p): string
    {
        $key = self::text($p, 'menu');

        return self::q($key !== null && isset(NavigationSchema::MENUS[$key]) ? NavigationSchema::MENUS[$key]['label'] : ($key ?? 'ohne Namen'));
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return list<Change>
     */
    private static function navChanges(array $p): array
    {
        $old = self::map($p, 'old');
        $new = self::map($p, 'new');
        $names = ['label' => 'Name', 'target' => 'Ziel', 'icon' => 'Symbol'];
        $changes = [];

        foreach ($names as $key => $label) {
            $a = self::text($old, $key);
            $b = self::text($new, $key);

            // A glyph by the name a person uses („Haken im Kreis"), never its key.
            if ($key === 'icon') {
                $a = $a === null ? null : (NavigationSchema::ICONS[$a] ?? $a);
                $b = $b === null ? null : (NavigationSchema::ICONS[$b] ?? $b);
            }

            if ($a !== $b) {
                $changes[] = self::change($label, $a ?? self::NOTHING, $b ?? self::NOTHING);
            }
        }

        if (isset($old['visible'], $new['visible']) && $old['visible'] !== $new['visible']) {
            $changes[] = self::change('Im Shop', $old['visible'] === true ? 'sichtbar' : 'ausgeblendet', $new['visible'] === true ? 'sichtbar' : 'ausgeblendet');
        }

        return $changes;
    }

    /**
     * A legal text's placeholder flag (D-319): on, visitors read only the notice; off, they read the published text.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function placeholderSwitched(array $p): string
    {
        $state = self::map($p, 'placeholder');
        $on = ($state['new'] ?? null) === true;
        $form = self::text($p, 'part') === 'formular';
        $what = $form ? 'Beim Muster-Widerrufsformular' : 'Bei der Seite '.self::page($p);

        return $what.' wurde der Platzhalter '.($on ? 'eingeschaltet: Besucher sehen statt des Textes nur noch den Hinweis, dass der Text der Kanzlei folgt.' : 'ausgeschaltet: Besucher sehen den Text statt des Hinweises.');
    }

    /** @param  array<array-key, mixed>  $p */
    private static function revisionRestored(array $p): string
    {
        $at = self::text($p, 'revision_at');

        try {
            $when = $at === null ? null : GermanFormat::dateTime(CarbonImmutable::parse($at));
        } catch (\Throwable) {
            $when = null;
        }

        return $when === null
            ? 'Für die Seite '.self::page($p).' wurde eine frühere Version als Entwurf geladen.'
            : 'Für die Seite '.self::page($p).' wurde die Version vom '.$when.' als Entwurf geladen.';
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private function roleUpdated(array $p): array
    {
        $old = self::map($p, 'old');
        $new = self::map($p, 'new');
        $before = self::text($old, 'label') ?? 'ohne Namen';
        $after = self::text($new, 'label') ?? $before;

        $changes = self::diff($old, $new);

        if ($before !== $after) {
            return ['Die Rolle '.self::q($before).' heißt jetzt '.self::q($after).'.', $changes];
        }

        return $changes === []
            ? ['Die Rolle '.self::q($before).' wurde ohne Änderung gespeichert.', []]
            : ['Die Beschreibung der Rolle '.self::q($before).' wurde geändert.', $changes];
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private function permissionUpdated(array $p): array
    {
        $right = self::right(self::text($p, 'module'), self::text($p, 'action'));
        $allowed = (bool) ($p['allowed'] ?? false);
        $old = $p['old'] ?? null;

        return [
            ucfirst($this->roleDative($p)).' wurde das Recht '.self::q($right).($allowed ? ' gegeben.' : ' entzogen.'),
            [self::change($right, $old === null ? 'nicht festgelegt' : self::allowed((bool) $old), self::allowed($allowed))],
        ];
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private function permissionsReplaced(array $p): array
    {
        $added = self::list($p, 'added');
        $removed = self::list($p, 'removed');
        $role = $this->roleDative($p);

        $changes = [];

        foreach ($added as $cell) {
            $changes[] = self::change(self::rightFromCell($cell), self::allowed(false), self::allowed(true));
        }

        foreach ($removed as $cell) {
            $changes[] = self::change(self::rightFromCell($cell), self::allowed(true), self::allowed(false));
        }

        $parts = [];

        if ($added !== []) {
            $parts[] = self::count(count($added), 'Recht', 'Rechte').' gegeben';
        }

        if ($removed !== []) {
            $parts[] = self::count(count($removed), 'Recht', 'Rechte').' entzogen';
        }

        if ($parts === []) {
            // "der Rolle" reads as the genitive here: die Rechte der Rolle.
            return ['Die Rechte '.$role.' wurden ohne Änderung gespeichert.', []];
        }

        $verb = count($added) + count($removed) === 1 ? 'wurde' : 'wurden';

        return [ucfirst($role).' '.$verb.' '.implode(' und ', $parts).'.', $changes];
    }

    /** @param  array<array-key, mixed>  $p */
    private static function denied(array $p): string
    {
        $route = self::text($p, 'route') ?? '';
        $prefix = implode('.', array_slice(explode('.', $route), 0, 2));
        $page = self::PAGES[$prefix] ?? null;
        $ability = self::text($p, 'ability') ?? '';

        if ($page === null) {
            return 'Ein Zugriff wurde abgelehnt, weil die Berechtigung dafür fehlte.';
        }

        $attempt = self::pageAttempt($ability, $page)
            ?? 'auf der Seite '.self::q($page).' '.(self::ABILITIES[$ability] ?? 'etwas zu tun');

        return 'Der Versuch, '.$attempt.', wurde abgelehnt, weil die Berechtigung dafür fehlte.';
    }

    /**
     * A page's own permission, as EnsureAdminMay records it (`approvals.view`), as what completes
     * „Der Versuch, … ": opening the page, exporting from it, or using the named right there. Null
     * for a policy ability (`update`), which the ABILITIES table words instead.
     */
    private static function pageAttempt(string $ability, string $page): ?string
    {
        [$module, $action] = array_pad(explode('.', $ability, 2), 2, '');

        if (PermissionModule::tryFrom($module) === null || PermissionAction::tryFrom($action) === null) {
            return null;
        }

        return match ($action) {
            PermissionAction::View->value => 'die Seite '.self::q($page).' zu öffnen',
            PermissionAction::Export->value => 'auf der Seite '.self::q($page).' zu exportieren',
            default => 'auf der Seite '.self::q($page).' das Recht '.self::q(self::right($module, $action)).' zu nutzen',
        };
    }

    /**
     * `Bestellungen wurden als Excel-Datei exportiert (Status „Bezahlt“, Zeitraum 01.09.2026 bis
     * 26.09.2026) – 12 Bestellungen.`: which customer data left the panel, and how much of it.
     *
     * @param  array<string, mixed>  $p
     */
    private static function ordersExported(array $p): string
    {
        $filters = self::map($p, 'filters');
        $count = is_numeric($p['count'] ?? null) ? (int) $p['count'] : null;
        $format = self::text($p, 'format') === 'xlsx' ? 'als Excel-Datei' : 'als CSV';
        $parts = [];

        $status = self::text($filters, 'status');

        if ($status !== null) {
            $parts[] = 'Status '.self::q(match ($status) {
                OrderList::OPEN => 'Zu versenden',
                OrderList::PAID => 'Bezahlt, nicht erstattet',
                default => OrderStatus::tryFrom($status)?->labelDe() ?? $status,
            });
        }

        $from = self::day(self::text($filters, 'von'));
        $to = self::day(self::text($filters, 'bis'));

        if ($from !== null || $to !== null) {
            $parts[] = 'Zeitraum '.($from ?? '…').' bis '.($to ?? '…');
        }

        if (self::text($filters, 'q') !== null) {
            $parts[] = 'Suche '.self::q((string) self::text($filters, 'q'));
        }

        $scope = $parts === [] ? '' : ' ('.implode(', ', $parts).')';
        $rows = $count === null ? '' : ' – '.self::count($count, 'Bestellung', 'Bestellungen');

        return 'Bestellungen wurden '.$format.' exportiert'.$scope.$rows.'.';
    }

    /** @param  array<array-key, mixed>  $p */
    private static function exported(array $p): string
    {
        $filters = self::map($p, 'filters');
        $count = is_numeric($p['count'] ?? null) ? (int) $p['count'] : null;
        $rows = $count === null ? '' : ' – '.self::count($count, 'Eintrag', 'Einträge');

        $parts = [];

        if (self::text($filters, 'person') !== null) {
            $parts[] = 'Person '.self::q((string) self::text($filters, 'person'));
        }

        if (self::text($filters, 'bereich') !== null) {
            $parts[] = 'Bereich '.self::q((string) self::text($filters, 'bereich'));
        }

        $from = self::day(self::text($filters, 'von'));
        $to = self::day(self::text($filters, 'bis'));

        if ($from !== null && $to !== null) {
            $parts[] = 'Zeitraum '.$from.' bis '.$to;
        } elseif ($from !== null) {
            $parts[] = 'Zeitraum ab '.$from;
        } elseif ($to !== null) {
            $parts[] = 'Zeitraum bis '.$to;
        }

        if ($parts === []) {
            return 'Das ganze Protokoll wurde als CSV exportiert'.$rows.'.';
        }

        $last = array_pop($parts);
        $named = $parts === [] ? $last : implode(', ', $parts).' und '.$last;

        return 'Das Protokoll wurde als CSV exportiert'.$rows.', gefiltert nach '.$named.'.';
    }

    /**
     * A created row's values: nothing before, the value after.
     *
     * @param  array<array-key, mixed>  $p
     * @return list<Change>
     */
    private static function created(array $p): array
    {
        $changes = [];

        foreach (self::FIELDS as $key => [$label]) {
            if (array_key_exists($key, $p) && $key !== 'name_de' && $key !== 'label') {
                $changes[] = self::change($label, self::NOTHING, self::value($key, $p[$key]));
            }
        }

        return $changes;
    }

    /**
     * What a tyre's save left the shop doing with it (D-301, D-303) — said only where the entry recorded it.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function tyreOffered(array $p): string
    {
        return match ($p['offered'] ?? null) {
            true => '; der Shop bietet ihn an.',
            false => '; der Shop bietet ihn nicht an – er ist nicht verfügbar oder sein EU-Reifenlabel ist unvollständig.',
            default => '.',
        };
    }

    /**
     * The fields a tyre's save changed, by the names the form gives them.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function tyreChanged(array $p): string
    {
        $names = [
            'brand_id' => 'Marke', 'name' => 'Profil', 'season' => 'Saison', 'width_mm' => 'Breite', 'aspect' => 'Querschnitt',
            'diameter_in' => 'Durchmesser', 'load_index' => 'Lastindex', 'speed_symbol' => 'Geschwindigkeitssymbol',
            ...TyreVariant::LABEL_FIELDS, 'price_cents' => 'Preis', 'available' => 'Verfügbarkeit',
        ];
        $changed = array_values(array_filter(array_map(
            static fn (mixed $key): ?string => is_string($key) ? ($names[$key] ?? null) : null,
            is_array($p['changed'] ?? null) ? $p['changed'] : [],
        )));

        return $changed === [] ? '' : ' ('.implode(', ', $changed).')';
    }

    /**
     * A brand's name, its place on the brand wall and its position, before and after.
     *
     * @param  array<array-key, mixed>  $p
     * @return list<Change>
     */
    private static function brandChanges(array $p): array
    {
        $old = self::map($p, 'old');
        $new = self::map($p, 'new');
        $wall = static fn (mixed $value): string => $value === null ? self::NOTHING : ((bool) $value ? 'ja' : 'nein');
        $changes = [];

        foreach ([
            'name' => ['Name', static fn (mixed $value): string => is_string($value) && $value !== '' ? $value : self::NOTHING],
            'is_wheel_brand' => ['Auf der Markenwand', $wall],
            'sort_order' => ['Position', static fn (mixed $value): string => is_numeric($value) ? (string) (int) $value : self::NOTHING],
        ] as $key => [$label, $show]) {
            $before = $show($old[$key] ?? null);
            $after = $show($new[$key] ?? null);

            if (array_key_exists($key, $new) && $before !== $after) {
                $changes[] = self::change($label, $before, $after);
            }
        }

        return $changes;
    }

    /**
     * Before → after for every listed field that changed. A value whose "before" was not recorded
     * reads as such — except a switch, whose before can only have been the other position.
     *
     * @param  array<array-key, mixed>  $old
     * @param  array<array-key, mixed>  $new
     * @return list<Change>
     */
    private static function diff(array $old, array $new): array
    {
        $changes = [];

        foreach (self::FIELDS as $key => [$label, $kind]) {
            if (! array_key_exists($key, $new)) {
                continue;
            }

            if (array_key_exists($key, $old)) {
                $before = self::value($key, $old[$key]);
            } elseif (in_array($kind, ['yesno', 'active'], true) && $new[$key] !== null) {
                $before = self::value($key, ! (bool) $new[$key]);
            } else {
                $before = self::NOT_RECORDED;
            }

            $after = self::value($key, $new[$key]);

            if ($before !== $after) {
                $changes[] = self::change($label, $before, $after);
            }
        }

        return $changes;
    }

    private static function value(string $key, mixed $value): string
    {
        $kind = self::FIELDS[$key][1] ?? 'text';

        if ($kind === 'money') {
            return self::money($value);
        }

        if ($value === null || $value === '') {
            return self::NOTHING;
        }

        return match ($kind) {
            'yesno' => (bool) $value ? 'ja' : 'nein',
            'active' => (bool) $value ? 'aktiv' : 'inaktiv',
            'int' => is_numeric($value) ? GermanFormat::integer((int) $value) : self::NOTHING,
            default => is_scalar($value) ? trim((string) $value) : self::NOTHING,
        };
    }

    /** Cents as German money; no value is "nicht festgelegt", which is what an unset price means. */
    private static function money(mixed $cents): string
    {
        return is_int($cents) || (is_string($cents) && ctype_digit($cents))
            ? GermanFormat::money((int) $cents)
            : 'nicht festgelegt';
    }

    /** A right is given or not: "nicht erlaubt", never "verboten", which is not how German speaks of it. */
    private static function allowed(bool $allowed): string
    {
        return $allowed ? 'erlaubt' : 'nicht erlaubt';
    }

    /** `Katalog · Bearbeiten` — the grid's own words for one cell. */
    private static function right(?string $module, ?string $action): string
    {
        $m = $module === null ? null : PermissionModule::tryFrom($module);
        $a = $action === null ? null : PermissionAction::tryFrom($action);

        if ($m === null || $a === null) {
            return 'ein Recht, das es nicht mehr gibt';
        }

        return $m->labelDe().' '.GermanFormat::MIDDOT.' '.$a->labelDe();
    }

    /** `catalogue.edit` → `Katalog · Bearbeiten`. */
    private static function rightFromCell(string $cell): string
    {
        $dot = strrpos($cell, '.');

        return $dot === false ? self::right(null, null) : self::right(substr($cell, 0, $dot), substr($cell, $dot + 1));
    }

    /**
     * The role an entry is about, as the object of „Für …": its label where the entry kept one, its
     * current label otherwise, and plainly "a role that is gone" when neither exists.
     *
     * @param  array<array-key, mixed>  $p
     */
    private function role(array $p): string
    {
        $kept = self::text($p, 'label');

        if ($kept !== null) {
            return 'die Rolle '.self::q($kept);
        }

        $id = is_numeric($p['role_id'] ?? null) ? (int) $p['role_id'] : null;

        if ($id === null) {
            return 'eine Rolle ohne Angabe';
        }

        if (! array_key_exists($id, $this->roleLabels)) {
            $row = DB::table('roles')->where('id', $id)->first(['name', 'label_de']);
            $label = $row === null ? null : ($row->label_de ?? $row->name);
            $this->roleLabels[$id] = is_string($label) && $label !== '' ? $label : null;
        }

        return $this->roleLabels[$id] === null ? 'eine inzwischen gelöschte Rolle' : 'die Rolle '.self::q($this->roleLabels[$id]);
    }

    /**
     * The same role as the object of giving and taking — "der Rolle „Lager“ wurde … gegeben" — and,
     * since the feminine forms coincide, as the genitive of "die Rechte der Rolle …".
     *
     * @param  array<array-key, mixed>  $p
     */
    private function roleDative(array $p): string
    {
        return match ($role = $this->role($p)) {
            'eine inzwischen gelöschte Rolle' => 'einer inzwischen gelöschten Rolle',
            'eine Rolle ohne Angabe' => 'einer Rolle ohne Angabe',
            default => 'der '.substr($role, strlen('die ')),
        };
    }

    /**
     * The colour's name as it was at the time where the entry kept it, the current name otherwise.
     *
     * @param  array<array-key, mixed>  $p
     */
    private function colourName(array $p, AuditLog $entry): string
    {
        $kept = self::text($p, 'name_de') ?? self::text(self::map($p, 'old'), 'name_de');

        if ($kept !== null) {
            return $kept;
        }

        $id = is_numeric($p['id'] ?? null) ? (int) $p['id'] : (is_numeric($entry->subject_id) ? (int) $entry->subject_id : null);

        if ($id === null) {
            return 'ohne Namen';
        }

        if (! array_key_exists($id, $this->colourNames)) {
            $name = DB::table('balance_weight_colours')->where('id', $id)->value('name_de');
            $this->colourNames[$id] = is_string($name) ? $name : null;
        }

        return $this->colourNames[$id] ?? 'ohne Namen';
    }

    /**
     * The make as its row writes it (`Volkswagen`), from the key the entry kept (`volkswagen`).
     *
     * @param  array<array-key, mixed>  $p
     */
    private function makeLabel(array $p): string
    {
        $key = self::text($p, 'make_key');

        if ($key === null) {
            return 'eine Marke ohne Angabe';
        }

        if (! array_key_exists($key, $this->makeLabels)) {
            $label = DB::table('tpms_sensor_prices')->where('make_key', $key)->value('make_label_de');
            $this->makeLabels[$key] = is_string($label) && $label !== '' ? $label : MakeName::normalise($key);
        }

        return $this->makeLabels[$key];
    }

    /** @param  array<array-key, mixed>  $p */
    private static function address(array $p): string
    {
        return self::text($p, 'email') ?? 'eine Adresse ohne Angabe';
    }

    /** `2026-09-01` → `01.09.2026`; anything else is not a date and is left out. */
    private static function day(?string $value): ?string
    {
        if ($value === null || preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) !== 1) {
            return null;
        }

        $date = CarbonImmutable::createFromFormat('!Y-m-d', $value, GermanFormat::TIMEZONE);

        return $date instanceof CarbonImmutable ? GermanFormat::date($date) : null;
    }

    private static function count(int $n, string $one, string $many): string
    {
        return GermanFormat::integer($n).' '.($n === 1 ? $one : $many);
    }

    /** German quotation marks around a name. */
    /** @param  array<array-key, mixed>  $p */
    private static function counted(array $p): string
    {
        $count = CountFigures::fromArray(is_array($p['count'] ?? null) ? $p['count'] : null);

        return 'Zu '.self::q(self::text($p, 'document') ?? 'ohne Nummer').' wurde der Verwendungsbereich gezählt'.self::whenCounted($p)
            .($count === null ? '.' : ': '.implode(' · ', $count->linesDe()).'.');
    }

    /** @param  array<array-key, mixed>  $p „, bevor die erste Zeile stand“ — or how many rows stood. */
    private static function whenCounted(array $p): string
    {
        $rows = is_int($p['rows'] ?? null) ? $p['rows'] : null;

        return match (true) {
            $rows === null => '',
            $rows === 0 => ', bevor die erste Zeile stand',
            $rows === 1 => ', als schon eine Zeile stand',
            default => ", als schon {$rows} Zeilen standen",
        };
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return list<Change>
     */
    private static function countChanges(array $p): array
    {
        $before = CountFigures::fromArray(is_array($p['before'] ?? null) ? $p['before'] : null);
        $after = CountFigures::fromArray(is_array($p['count'] ?? null) ? $p['count'] : null);

        if ($before === null || $after === null) {
            return [];
        }

        $changes = [];

        foreach (['Auflagen-Codes', 'Reifengrößen', 'Achslast', 'Abnahme'] as $i => $label) {
            $old = $before->linesDe()[$i];
            $new = $after->linesDe()[$i];

            if ($old !== $new) {
                $changes[] = self::change($label, $old, $new);
            }
        }

        return $changes;
    }

    private static function q(string $name): string
    {
        return "\u{201E}".$name."\u{201C}";
    }

    /**
     * „ der EG-Typgenehmigungsnummer „e1*2007/46*0316*..““ — or nothing, for an entry written before D-358.
     *
     * @param  array<array-key, mixed>  $p
     */
    private static function ofEntry(array $p): string
    {
        $eg = self::text($p, 'eg_number');

        return $eg === null ? '' : ' der EG-Typgenehmigungsnummer '.self::q($eg);
    }

    /** Rims as the Protokoll names them: „A“, „B“ und „C“ — or „keine“ (the homepage shelf's picks, D-353). */
    private static function picks(mixed $names): string
    {
        $quoted = array_map(static fn (string $name): string => self::q($name), array_values(array_filter(is_array($names) ? $names : [], 'is_string')));
        $last = array_pop($quoted);

        return $last === null ? 'keine' : ($quoted === [] ? $last : implode(', ', $quoted).' und '.$last);
    }

    /** @return Change */
    private static function change(string $label, string $before, string $after): array
    {
        return ['label' => $label, 'before' => $before, 'after' => $after];
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return array{0: string, 1: list<Change>}
     */
    private static function shopText(array $p, bool $restored): array
    {
        $key = self::text($p, 'key') ?? '';
        $where = ShopTexts::knows($key) ? ShopTexts::definition($key)['page'].' · '.ShopTexts::definition($key)['label'] : $key;

        return [
            ($restored ? 'Der Standardtext für „'.$where.'“ steht wieder.' : 'Der Text für „'.$where.'“ wurde geändert.'),
            [self::change('Wortlaut', self::text($p, 'old') ?? self::NOTHING, self::text($p, 'new') ?? self::NOTHING)],
        ];
    }

    /** @param  array<array-key, mixed>  $p */
    private static function text(array $p, string $key): ?string
    {
        $value = $p[$key] ?? null;

        if (! is_scalar($value) || is_bool($value)) {
            return null;
        }

        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return array<array-key, mixed>
     */
    private static function map(array $p, string $key): array
    {
        return is_array($p[$key] ?? null) ? $p[$key] : [];
    }

    /**
     * @param  array<array-key, mixed>  $p
     * @return list<string>
     */
    private static function list(array $p, string $key): array
    {
        $out = [];

        foreach (self::map($p, $key) as $item) {
            if (is_string($item) && $item !== '') {
                $out[] = $item;
            }
        }

        return $out;
    }

    /**
     * Every key naming a secret, removed at every depth, before any of the entry is read.
     *
     * @param  array<array-key, mixed>  $properties
     * @return array<array-key, mixed>
     */
    private static function withoutSecrets(array $properties): array
    {
        $clean = [];

        foreach ($properties as $key => $value) {
            if (is_string($key) && preg_match(self::SECRET, $key) === 1) {
                continue;
            }

            $clean[$key] = is_array($value) ? self::withoutSecrets($value) : $value;
        }

        return $clean;
    }
}
