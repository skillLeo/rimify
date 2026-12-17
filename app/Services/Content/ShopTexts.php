<?php

declare(strict_types=1);

namespace App\Services\Content;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;
use InvalidArgumentException;
use LogicException;

/**
 * The shop's standard texts an admin may word (the client's lists: Storefront 2.1 items 12 and 17; D-528): each under a key, with the
 * page it stands on, its wording until someone changes it, the placeholders it may carry and how long it may be. A text nobody
 * changed — or one emptied again — is its default, so an untouched shop reads exactly as before. Stored in `settings` as `text.<key>`,
 * plain text: the page escapes it like any other string.
 *
 * The RIMIFY-Check's four answers come first: a title that names the car, and one sentence. Their colour is the answer's own, never
 * a text's — a refusal can never wear an approval's green (CLAUDE.md §2).
 *
 * Then every page's standard texts (Storefront 2.1, item 17; B4, D-538): the fixed headings, sentences, buttons and hints the shop
 * prints, their defaults one file per page in `resources/texts/shop/` — the same files the pages read, so the admin and the shop
 * can never disagree about a default —, their kind, length and placeholders in `resources/texts/shop.meta.json`. A text with
 * values keeps its placeholders: the value is the shop's, the words around it the admin's. What stays fixed — the verdicts, what a
 * Gutachten allows, the legal wording — is listed with its reason in `resources/texts/locked.json`.
 *
 * @phpstan-type TextDef array{page: string, label: string, default: string, placeholders: list<string>, required: list<string>, max: int}
 */
final class ShopTexts
{
    public const PREFIX = 'text.';

    /** The car as the shop names it: „BMW 330CI (HSN 0005 · TSN 683)“. */
    public const CAR = '{fahrzeug}';

    public const TITLE_MAX = 120;

    public const SENTENCE_MAX = 240;

    /** @var array<string, TextDef> */
    public const CATALOGUE = [
        'check.freigegeben.titel' => ['page' => 'RIMIFY-Check', 'label' => 'Freigegeben · Titel', 'default' => 'Freigegeben für {fahrzeug}', 'placeholders' => [self::CAR], 'required' => [self::CAR], 'max' => self::TITLE_MAX],
        'check.freigegeben.satz' => ['page' => 'RIMIFY-Check', 'label' => 'Freigegeben · Satz', 'default' => '', 'placeholders' => [self::CAR], 'required' => [], 'max' => self::SENTENCE_MAX],
        'check.auflagen.titel' => ['page' => 'RIMIFY-Check', 'label' => 'Mit Auflagen · Titel', 'default' => 'Mit Auflagen freigegeben für {fahrzeug}', 'placeholders' => [self::CAR], 'required' => [self::CAR], 'max' => self::TITLE_MAX],
        'check.auflagen.satz' => ['page' => 'RIMIFY-Check', 'label' => 'Mit Auflagen · Satz', 'default' => '', 'placeholders' => [self::CAR], 'required' => [], 'max' => self::SENTENCE_MAX],
        'check.offen.titel' => ['page' => 'RIMIFY-Check', 'label' => 'Noch nicht bestätigt · Titel', 'default' => 'Noch nicht bestätigt für {fahrzeug}', 'placeholders' => [self::CAR], 'required' => [self::CAR], 'max' => self::TITLE_MAX],
        'check.offen.satz' => ['page' => 'RIMIFY-Check', 'label' => 'Noch nicht bestätigt · Satz', 'default' => '', 'placeholders' => [self::CAR], 'required' => [], 'max' => self::SENTENCE_MAX],
        'check.nicht.titel' => ['page' => 'RIMIFY-Check', 'label' => 'Nicht freigegeben · Titel', 'default' => 'Nicht freigegeben für {fahrzeug}', 'placeholders' => [self::CAR], 'required' => [self::CAR], 'max' => self::TITLE_MAX],
        'check.nicht.satz' => ['page' => 'RIMIFY-Check', 'label' => 'Nicht freigegeben · Satz', 'default' => '', 'placeholders' => [self::CAR], 'required' => [], 'max' => self::SENTENCE_MAX],
        // Some tyre sizes carry Auflagen of their own: one neutral line in the rim's box, „siehe unten“ a link to them (D-536).
        'check.reifen.hinweis' => ['page' => 'RIMIFY-Check', 'label' => 'Auflagen bei einigen Reifengrößen · Hinweis', 'default' => 'Für einige Reifengrößen gelten Auflagen – siehe unten.', 'placeholders' => [], 'required' => [], 'max' => self::SENTENCE_MAX],
    ];

    /**
     * The pages' groups in the order Inhalte › Texte shows them: the page's name and where to look at it (null: no page to open
     * without an order, a review or a document of one's own).
     *
     * @var array<string, array{0: string, 1: string|null}>
     */
    public const PAGES = [
        'check' => ['RIMIFY-Check', '/felgen'],
        'kopf' => ['Kopfzeile, Menü und Suche', '/'],
        'startseite' => ['Startseite', '/'],
        'fahrzeug' => ['Fahrzeugauswahl', '/felgen-suchen'],
        'liste' => ['Felgen-Liste', '/felgen'],
        'produkt' => ['Produktseite', '/felgen'],
        'komplettrad' => ['Komplettrad', '/felgen'],
        'warenkorb' => ['Warenkorb', '/warenkorb'],
        'kasse' => ['Kasse', '/kasse'],
        'bestellung' => ['Bestellung', null],
        'konto' => ['Kundenkonto', '/konto'],
        'check-seite' => ['RIMIFY-Check (eigene Seite)', '/rimify-check'],
        'vergleich' => ['Vergleich', '/vergleich'],
        'rechner' => ['Felgenrechner', '/felgenrechner'],
        'kontakt' => ['Kontakt', '/kontakt'],
        'faq' => ['Häufige Fragen', '/faq'],
        'ratgeber' => ['Ratgeber und Blog', '/blog'],
        'bewertung' => ['Bewertung', null],
        'gutachten-beispiel' => ['Gutachten-Beispiel', null],
        'rechtliches' => ['Rechtliche Seiten', '/rechtliches'],
        'fehler' => ['Fehlerseiten', '/diese-seite-gibt-es-nicht'],
        'fuss' => ['Fußzeile', '/'],
        'allgemein' => ['Allgemeine Bausteine', null],
    ];

    /**
     * The admin's own wordings, kept between requests: forgotten on every save, and at the latest after five minutes — the same
     * as the menus (Chrome), should a wording ever reach the table by another road than this class.
     */
    public const CACHE = 'shop-texts.own';

    private const CACHE_TTL = 300;

    /** @var array<string, TextDef>|null */
    private static ?array $catalogue = null;

    /** @var array<string, string>|null */
    private ?array $stored = null;

    public static function knows(string $key): bool
    {
        return isset(self::catalogue()[$key]);
    }

    /**
     * Every text the admin may word: the RIMIFY-Check's, then the pages' in the order they stand.
     *
     * @return array<string, TextDef>
     */
    public static function catalogue(): array
    {
        return self::$catalogue ??= [...self::CATALOGUE, ...self::pageTexts()];
    }

    /** The group a key belongs to: the part before its first dot, as in PAGES. */
    public static function groupOf(string $key): string
    {
        return strstr($key, '.', true) ?: $key;
    }

    /**
     * What stays as it is, page by page, and why: the verdicts, what a Gutachten allows, the legal wording, and the sentences the
     * shop builds around a link or its values (`resources/texts/locked.json`). `whole` marks a component that stays as it is with
     * all its texts; its `text` then says in words which one it is.
     *
     * @return array<string, list<array{text: string, reason: string, file: string, whole?: bool}>>
     */
    public static function locked(): array
    {
        /** @var array<string, list<array{text: string, reason: string, file: string, whole?: bool}>> $locked */
        $locked = json_decode((string) file_get_contents(resource_path('texts/locked.json')), true, 512, JSON_THROW_ON_ERROR);

        return $locked;
    }

    /**
     * The pages' wordings an admin changed, for every page of the shop (the shared prop `shopTexts`): nothing while nobody changed
     * a word, so an untouched shop prints exactly its defaults.
     *
     * @return array<string, string>
     */
    public function shared(): array
    {
        $own = [];

        foreach ($this->stored() as $key => $value) {
            if (! str_starts_with($key, 'check.') && trim($value) !== '' && isset(self::catalogue()[$key])) {
                $own[$key] = $value;
            }
        }

        return $own;
    }

    /** The text as the shop says it: the admin's wording, or the default where there is none. Placeholders stay for the page to fill. */
    public function get(string $key): string
    {
        return $this->own($key) ?? self::definition($key)['default'];
    }

    /**
     * Every text whose key starts with the prefix, as the shop says it: `check.` gives the RIMIFY-Check's eight.
     *
     * @return array<string, string>
     */
    public function group(string $prefix): array
    {
        $texts = [];

        foreach (array_keys(self::catalogue()) as $key) {
            if (str_starts_with($key, $prefix)) {
                $texts[substr($key, strlen($prefix))] = $this->get($key);
            }
        }

        return $texts;
    }

    /** The admin's own wording; null where the default stands. */
    public function own(string $key): ?string
    {
        self::definition($key);
        $value = $this->stored()[$key] ?? null;

        return $value === null || trim($value) === '' ? null : $value;
    }

    /** Saves a wording; null, blank or the default itself puts the default back, so it follows any later change of the default. */
    public function save(string $key, ?string $value): void
    {
        $default = self::definition($key)['default'];
        $value = $value === null ? '' : trim($value);

        if ($value === '' || $value === $default) {
            Setting::query()->whereKey(self::PREFIX.$key)->delete();
        } else {
            Setting::set(self::PREFIX.$key, $value);
        }

        // The shop reads the wordings from the cache: forgotten here, the next page prints the new words.
        Cache::forget(self::CACHE);
        $this->stored = null;
    }

    /** What is wrong with a wording, as a sentence for the admin; null where it may stand. Blank is always fine: the default returns. */
    public static function problem(string $key, string $value): ?string
    {
        $def = self::definition($key);
        $value = trim($value);

        if ($value === '') {
            return null;
        }

        if (mb_strlen($value) > $def['max']) {
            return 'Höchstens '.$def['max'].' Zeichen.';
        }

        if (preg_match('/[\r\n]/', $value) === 1) {
            return 'Bitte in einer Zeile, ohne Zeilenumbruch.';
        }

        preg_match_all('/\{[^}]*\}/u', $value, $found);

        foreach ($found[0] as $placeholder) {
            if (! in_array($placeholder, $def['placeholders'], true)) {
                return match (count($def['placeholders'])) {
                    0 => 'Dieser Text kennt keine Platzhalter in geschweiften Klammern.',
                    1 => 'Erlaubt ist nur '.$def['placeholders'][0].' – „'.$placeholder.'“ kennt der Shop nicht.',
                    default => 'Erlaubt sind nur '.implode(', ', array_slice($def['placeholders'], 0, -1)).' und '.$def['placeholders'][count($def['placeholders']) - 1].' – „'.$placeholder.'“ kennt der Shop nicht.',
                };
            }
        }

        if (preg_match('/[{}]/', (string) preg_replace('/\{[^}]*\}/u', '', $value)) === 1) {
            return 'Eine geschweifte Klammer steht ohne ihr Gegenstück.';
        }

        foreach ($def['required'] as $placeholder) {
            if (! str_contains($value, $placeholder)) {
                return str_starts_with($key, 'check.')
                    ? 'Der Titel muss '.$placeholder.' enthalten: der RIMIFY-Check nennt immer das Fahrzeug, für das er gilt.'
                    : 'Der Text muss '.$placeholder.' enthalten – dort setzt der Shop den Wert ein.';
            }
        }

        return null;
    }

    /** @return TextDef */
    public static function definition(string $key): array
    {
        return self::catalogue()[$key] ?? throw new InvalidArgumentException('Unbekannter Text: '.$key);
    }

    /** @return array<string, string> */
    private function stored(): array
    {
        if ($this->stored !== null) {
            return $this->stored;
        }

        /** @var array<string, string> $stored */
        $stored = Cache::remember(self::CACHE, self::CACHE_TTL, static function (): array {
            $stored = [];

            foreach (Setting::query()->where('key', 'like', self::PREFIX.'%')->get() as $row) {
                if (is_string($row->value)) {
                    $stored[substr((string) $row->key, strlen(self::PREFIX))] = $row->value;
                }
            }

            return $stored;
        });

        return $this->stored = $stored;
    }

    /**
     * The pages' texts: each default from its page's file, with its kind, length and placeholders, in the order they stand.
     *
     * @return array<string, TextDef>
     */
    private static function pageTexts(): array
    {
        /** @var array{pages: array<string, string>, texts: array<string, array{page: string, kind: string, max: int, order: int, placeholders?: list<string>}>} $meta */
        $meta = json_decode((string) file_get_contents(resource_path('texts/shop.meta.json')), true, 512, JSON_THROW_ON_ERROR);
        $texts = [];
        $order = [];

        foreach (glob(resource_path('texts/shop/*.json')) ?: [] as $file) {
            /** @var array<string, string> $defaults */
            $defaults = json_decode((string) file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);

            foreach ($defaults as $key => $default) {
                $about = $meta['texts'][$key] ?? throw new LogicException('Text ohne Angaben in shop.meta.json: '.$key);
                $page = self::PAGES[self::groupOf($key)][0] ?? throw new LogicException('Text ohne Seite: '.$key);
                $placeholders = $about['placeholders'] ?? [];
                $texts[$key] = ['page' => $page, 'label' => $about['kind'], 'default' => $default, 'placeholders' => $placeholders, 'required' => $placeholders, 'max' => $about['max']];
                $order[$key] = [array_search(self::groupOf($key), array_keys(self::PAGES), true), $about['order']];
            }
        }

        uksort($texts, static fn (string $a, string $b): int => $order[$a] <=> $order[$b]);

        return $texts;
    }
}
