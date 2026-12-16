<?php

declare(strict_types=1);

use App\Domain\Fitment\Data\VehicleBuild;
use App\Domain\Storefront\PapersBook;

/**
 * The `rmf_papiere` cookie (the second review of C9, §5; §1.1): one compact map keyed by vehicle — the body style and drive
 * the owner gave —, at most five cars and 500 bytes, the oldest dropped; every entry re-checked on reading. Since D-524 it
 * holds no figure from the papers: one written before is not read.
 */
function build(?string $body = 'Kombi', ?string $drive = null): VehicleBuild
{
    $build = VehicleBuild::tryFrom($body, $drive);

    expect($build)->not->toBeNull();

    return $build ?? throw new LogicException;
}

it('keeps each car’s build under its own id, the latest first, in a compact value', function (): void {
    $book = (new PapersBook)->withBuild(1843, build('Schrägheck', 'Hinterachse'))->withBuild(977, build('Kombi'));

    expect($book->encode())->toBe('977-k20_1843-k53')
        ->and(PapersBook::decode($book->encode())->buildFor(1843)?->driveAxle)->toBe('Hinterachse')
        ->and(PapersBook::decode($book->encode())->buildFor(977)?->bodyForm)->toBe('Kombi')
        ->and(PapersBook::decode($book->encode())->buildFor(977)?->driveAxle)->toBeNull()
        // Only digits, letters, dashes and underscores: nothing a cookie header would percent-encode.
        ->and(rawurlencode($book->encode()))->toBe($book->encode());
});

it('reads none of the papers’ figures a cookie from before D-524 holds, and keeps its build', function (): void {
    $old = PapersBook::decode('82.1100.1100.250.140.p91W.p95Y_80-k20_82-k53');

    expect(array_keys($old->builds))->toBe([80, 82])
        ->and($old->buildFor(82)?->bodyForm)->toBe('Schrägheck')
        // Written again, the figures are gone for good.
        ->and($old->encode())->toBe('80-k20_82-k53')
        ->and(PapersBook::decode('82.1100.1100.250')->isEmpty())->toBeTrue();
});

it('keeps at most five cars, the oldest dropped', function (): void {
    $book = new PapersBook;

    foreach ([1, 2, 3, 4, 5, 6] as $id) {
        $book = $book->withBuild($id, build());
    }

    expect(array_keys($book->builds))->toBe([6, 5, 4, 3, 2])
        ->and($book->buildFor(1))->toBeNull();
});

it('moves a car given again to the front, and forgets one on request', function (): void {
    $book = (new PapersBook)->withBuild(1, build())->withBuild(2, build())->withBuild(1, build('Limousine'));

    expect(array_keys($book->builds))->toBe([1, 2])
        ->and($book->buildFor(1)?->bodyForm)->toBe('Limousine')
        ->and(array_keys($book->withoutBuild(1)->builds))->toBe([2])
        ->and($book->withoutBuild(1)->withoutBuild(2)->isEmpty())->toBeTrue();
});

it('drops anything malformed entry by entry, never an error and never a guess', function (): void {
    expect(PapersBook::decode(null)->isEmpty())->toBeTrue()
        ->and(PapersBook::decode('')->isEmpty())->toBeTrue()
        ->and(PapersBook::decode(str_repeat('1-k20_', 100))->isEmpty())->toBeTrue()
        // An empty answer, an unknown digit, a zero id: dropped.
        ->and(PapersBook::decode('82-k00_83-k93_84-k5_0-k20')->builds)->toBe([])
        // The first entry for a car counts; a second for the same car is not read.
        ->and(PapersBook::decode('7-k20_7-k10')->buildFor(7)?->bodyForm)->toBe('Kombi');
});
