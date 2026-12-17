<?php

declare(strict_types=1);

namespace App\Services\Content;

use App\Models\Setting;
use InvalidArgumentException;

/**
 * The shop's standard texts an admin may word (the client's lists: Storefront 2.1 items 12 and 17; D-528): each under a key, with the
 * page it stands on, its wording until someone changes it, the placeholders it may carry and how long it may be. A text nobody
 * changed — or one emptied again — is its default, so an untouched shop reads exactly as before. Stored in `settings` as `text.<key>`,
 * plain text: the page escapes it like any other string.
 *
 * The RIMIFY-Check's four answers come first: a title that names the car, and one sentence. Their colour is the answer's own, never
 * a text's — a refusal can never wear an approval's green (CLAUDE.md §2).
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

    /** @var array<string, string>|null */
    private ?array $stored = null;

    public static function knows(string $key): bool
    {
        return isset(self::CATALOGUE[$key]);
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

        foreach (array_keys(self::CATALOGUE) as $key) {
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
                return $def['placeholders'] === []
                    ? 'Dieser Text kennt keine Platzhalter in geschweiften Klammern.'
                    : 'Erlaubt ist nur '.implode(', ', $def['placeholders']).' – „'.$placeholder.'“ kennt der Shop nicht.';
            }
        }

        if (preg_match('/[{}]/', (string) preg_replace('/\{[^}]*\}/u', '', $value)) === 1) {
            return 'Eine geschweifte Klammer steht ohne ihr Gegenstück.';
        }

        foreach ($def['required'] as $placeholder) {
            if (! str_contains($value, $placeholder)) {
                return 'Der Titel muss '.$placeholder.' enthalten: der RIMIFY-Check nennt immer das Fahrzeug, für das er gilt.';
            }
        }

        return null;
    }

    /** @return TextDef */
    public static function definition(string $key): array
    {
        return self::CATALOGUE[$key] ?? throw new InvalidArgumentException('Unbekannter Text: '.$key);
    }

    /** @return array<string, string> */
    private function stored(): array
    {
        if ($this->stored !== null) {
            return $this->stored;
        }

        $stored = [];

        foreach (Setting::query()->where('key', 'like', self::PREFIX.'%')->get() as $row) {
            if (is_string($row->value)) {
                $stored[substr((string) $row->key, strlen(self::PREFIX))] = $row->value;
            }
        }

        return $this->stored = $stored;
    }
}
