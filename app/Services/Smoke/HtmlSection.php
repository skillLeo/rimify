<?php

declare(strict_types=1);

namespace App\Services\Smoke;

/**
 * One section of a rendered page, cut out whole — the sections nested in it included. The homepage's hero holds the
 * vehicle selector, which brings sections of its own: a cut at the first closing tag ended before the photograph and
 * reported it missing on a page that showed it (release 58, D-535).
 */
final class HtmlSection
{
    /** The section whose `data-section` is `$id`, from its opening tag to its own closing tag; '' when there is none or it never closes. */
    public static function cut(string $html, string $id): string
    {
        if (preg_match('#<section\b[^>]*\bdata-section="'.preg_quote($id, '#').'"#i', $html, $open, PREG_OFFSET_CAPTURE) !== 1) {
            return '';
        }

        $start = $open[0][1];
        preg_match_all('#<section\b|</section\s*>#i', $html, $tags, PREG_OFFSET_CAPTURE, $start);
        $depth = 0;

        foreach ($tags[0] as [$tag, $at]) {
            $depth += str_starts_with($tag, '</') ? -1 : 1;

            if ($depth === 0) {
                return substr($html, $start, $at + strlen($tag) - $start);
            }
        }

        // A section that never closes is no hero to check: nothing, so the check says so — never the rest of the page.
        return '';
    }
}
