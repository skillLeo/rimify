<?php

declare(strict_types=1);

namespace App\Domain\Storefront;

use App\Domain\Fitment\Data\VehicleBuild;

/**
 * What the `rmf_papiere` cookie carries: the body style and drive a customer told us for a car whose data has none (the
 * operator's last prompt §1.1), keyed by the car they belong to, so two saved cars never overwrite each other.
 *
 * Until D-524 it also carried the figures a customer typed from their papers (8.1, 8.2, T, P.2, 15.1 and 15.2 —
 * `1843.1100.1100.250`); the shop no longer asks for them nor reads them (the client's decision, Storefront 2.1 items 1
 * and 8). An entry of that shape in a cookie set before is passed over and dropped the next time the cookie is written.
 *
 * One cookie, a compact map — `977-k21`, vehicle id then the body style and the drive as one digit each (0: not given) —
 * most recent first, at most five cars and never more than 500 bytes; the oldest drop off. Only digits, letters, hyphens
 * and underscores, so the value is never percent-encoded into something longer. It is not encrypted: it holds nothing but
 * the car's build, and the server re-checks every one when it reads the cookie. It moves into the customer's account once
 * accounts exist.
 */
final readonly class PapersBook
{
    public const COOKIE = 'rmf_papiere';

    public const LIMIT = 5;

    public const MAX_BYTES = 500;

    /** One year. */
    public const LIFETIME_MINUTES = 60 * 24 * 365;

    /** Stable digits for the cookie — never the position in RowFilter's lists, which may grow. */
    private const BODY_DIGITS = ['Limousine' => 1, 'Kombi' => 2, 'Coupe' => 3, 'Cabrio' => 4, 'Schrägheck' => 5, 'SUV' => 6, 'Roadster' => 7, 'Van' => 8];

    private const DRIVE_DIGITS = ['Allrad' => 1, 'Vorderachse' => 2, 'Hinterachse' => 3];

    /** @param  array<int, VehicleBuild>  $builds  vehicle id → body style and drive, most recent first */
    public function __construct(public array $builds = []) {}

    /** Anything malformed is dropped entry by entry, never an error and never a guess. */
    public static function decode(?string $payload): self
    {
        if ($payload === null || $payload === '' || strlen($payload) > self::MAX_BYTES) {
            return new self;
        }

        $builds = [];

        foreach (explode('_', $payload) as $entry) {
            // id-k, the body style's digit and the drive's (§1.1). Anything else — the papers' figures of a cookie set before
            // D-524 among it — is not read.
            if (preg_match('/^([1-9]\d{0,9})-k([0-8])([0-3])$/', $entry, $m) === 1) {
                $id = (int) $m[1];
                $build = VehicleBuild::tryFrom(
                    array_search((int) $m[2], self::BODY_DIGITS, true) ?: null,
                    array_search((int) $m[3], self::DRIVE_DIGITS, true) ?: null,
                );

                if ($build !== null && ! isset($builds[$id]) && count($builds) < self::LIMIT) {
                    $builds[$id] = $build;
                }
            }
        }

        return new self($builds);
    }

    public function encode(): string
    {
        $parts = [];

        foreach ($this->builds as $id => $b) {
            $parts[] = $id.'-k'.($b->bodyForm === null ? 0 : self::BODY_DIGITS[$b->bodyForm]).($b->driveAxle === null ? 0 : self::DRIVE_DIGITS[$b->driveAxle]);
        }

        return implode('_', $parts);
    }

    /** The body style and drive the owner gave for this car, which moves to the front of its list. */
    public function withBuild(int $vehicleId, VehicleBuild $build): self
    {
        $builds = [$vehicleId => $build] + array_diff_key($this->builds, [$vehicleId => true]);
        $book = new self(array_slice($builds, 0, self::LIMIT, true));

        while (strlen($book->encode()) > self::MAX_BYTES && count($book->builds) > 1) {
            $book = new self(array_slice($book->builds, 0, -1, true));
        }

        return $book;
    }

    public function withoutBuild(int $vehicleId): self
    {
        return new self(array_diff_key($this->builds, [$vehicleId => true]));
    }

    public function buildFor(int $vehicleId): ?VehicleBuild
    {
        return $this->builds[$vehicleId] ?? null;
    }

    public function isEmpty(): bool
    {
        return $this->builds === [];
    }
}
