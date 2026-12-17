<?php

declare(strict_types=1);

use App\Services\Smoke\HtmlSection;

/*
 * rimify:smoke reads the homepage's hero out of the rendered HTML. Since the hero holds the vehicle selector (D-531), it
 * nests sections of its own; release 58's smoke cut at the first closing tag and reported the photograph missing on a page
 * that showed it (D-535).
 */

const HERO_WITH_SELECTOR = '<main><section class="hero" data-section="H2"><div class="hero__copy">'
    .'<section class="vsel"><section class="vsel__step"><h3>Marke wählen</h3></section></section>'
    .'</div><div class="hero__stage"><img src="/storage/demo/wheel-1080.png" alt="Felge"></div></section>'
    .'<section data-section="H8"><img src="/storage/other.png" alt=""></section></main>';

it('cuts the hero whole, the selector\'s nested sections and the photograph after them included', function (): void {
    // The precondition: a cut at the first closing tag ends inside the selector, before the photograph.
    preg_match('#<section[^>]*data-section="H2".*?</section>#s', HERO_WITH_SELECTOR, $naive);
    expect($naive[0])->not->toContain('<img');

    $hero = HtmlSection::cut(HERO_WITH_SELECTOR, 'H2');

    expect($hero)->toStartWith('<section class="hero" data-section="H2">')
        ->and($hero)->toEndWith('alt="Felge"></div></section>')
        ->and($hero)->toContain('src="/storage/demo/wheel-1080.png"')
        ->and($hero)->not->toContain('data-section="H8"')
        ->and($hero)->not->toContain('/storage/other.png');
});

it('finds a section by its whole name and leaves the one after it alone', function (): void {
    $html = '<section data-section="H20"><img src="/a.png"></section><section data-section="H2"><p>Text</p></section>';

    expect(HtmlSection::cut($html, 'H2'))->toBe('<section data-section="H2"><p>Text</p></section>');
});

it('gives nothing for a section that is missing or never closes — never the rest of the page', function (): void {
    expect(HtmlSection::cut('<main><section data-section="H8"></section></main>', 'H2'))->toBe('')
        ->and(HtmlSection::cut('<section data-section="H2"><section><img src="/a.png"></section>', 'H2'))->toBe('');
});
