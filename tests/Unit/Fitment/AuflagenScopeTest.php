<?php

declare(strict_types=1);

use App\Domain\Fitment\Data\TyreSize;
use App\Domain\Fitment\Verdict\AxleRequirement;
use App\Domain\Fitment\Verdict\Condition;
use App\Domain\Fitment\Verdict\ConditionGroups;
use App\Domain\Fitment\Verdict\ConditionKind;
use App\Domain\Fitment\Verdict\MinSource;
use App\Domain\Fitment\Verdict\PairConditions;
use App\Domain\Fitment\Verdict\Severity;

/*
 * D-523, the client's decision of 09.12.2026 (Admin 2.1 item 1, Storefront 2.1 item 5): a code entered on a tyre combination is
 * said with that combination only; „Allgemeine Codes dieses Fahrzeugs“ with every combination of the car. The preview's case,
 * BMW 330CI × Borbet DB8GT2, ABE 53841: combination 1, 305/70 R18 on both axles, with A11 and B1; combination 2, 225/35 R18
 * front and 255/35 R18 rear, with its own; the car's general code. Before, combination 2 said all four (D-501).
 */

function scopeSize(int $width, int $aspect): TyreSize
{
    return new TyreSize(widthMm: $width, aspect: $aspect, diameterIn: 18.0);
}

function scopeCode(string $code, string $text, ConditionKind $kind = ConditionKind::Hinweis): Condition
{
    return new Condition(code: $code, severity: Severity::Action, textDe: $text, kind: $kind);
}

/** @param list<Condition> $list @return list<string> */
function scopeSaid(array $list): array
{
    return array_map(static fn (Condition $c): string => $c->sentenceDe(), $list);
}

beforeEach(function (): void {
    $this->general = scopeCode('G666', 'allg.');
    $this->groups = ConditionGroups::of(
        [$this->general],
        new AxleRequirement([scopeSize(305, 70), scopeSize(225, 35)], null, null, MinSource::Derived),
        new AxleRequirement([scopeSize(305, 70), scopeSize(255, 35)], null, null, MinSource::Derived),
        [
            new PairConditions(scopeSize(305, 70), scopeSize(305, 70), [scopeCode('A11', 'Braucht eine Abnahme.', ConditionKind::Abnahme), scopeCode('B1', 'Nur als Test')]),
            new PairConditions(scopeSize(225, 35), scopeSize(255, 35), [scopeCode('E1', '225/255 comb')]),
        ],
    );
});

it('says with combination 1 its own codes and the car’s general one', function (): void {
    expect(scopeSaid($this->groups->forSize('305/70/18')))->toEqualCanonicalizing(['allg.', 'Braucht eine Abnahme.', 'Nur als Test'])
        ->and(scopeSaid($this->groups->forPair('305/70/18', '305/70/18')))->toEqualCanonicalizing(['allg.', 'Braucht eine Abnahme.', 'Nur als Test'])
        ->and($this->groups->entryFor('305/70/18', false))->toBeTrue();
});

it('says with combination 2 only its own code and the car’s general one — on the set, on each axle’s line, and in its Eintragung', function (): void {
    expect(scopeSaid($this->groups->forPair('225/35/18', '255/35/18')))->toEqualCanonicalizing(['allg.', '225/255 comb'])
        ->and(scopeSaid($this->groups->forSet('225/35/18', '255/35/18', 'Vorderachse')))->toEqualCanonicalizing(['allg.', '225/255 comb'])
        ->and(scopeSaid($this->groups->forSet('255/35/18', '225/35/18', 'Hinterachse')))->toEqualCanonicalizing(['allg.', '225/255 comb'])
        ->and($this->groups->toArray('225/35/18', 'Vorderachse', '255/35/18')['combination'])->toEqualCanonicalizing(['allg.', '225/255 comb'])
        // A11 is combination 1's Abnahme: combination 2 needs none.
        ->and($this->groups->entryForSet('225/35/18', '255/35/18'))->toBeFalse();
});

it('never lends a set of two sizes what the paper says of four of one of them', function (): void {
    $groups = ConditionGroups::of(
        [$this->general],
        new AxleRequirement([scopeSize(225, 35)], null, null, MinSource::Derived),
        new AxleRequirement([scopeSize(225, 35), scopeSize(255, 35)], null, null, MinSource::Derived),
        [
            new PairConditions(scopeSize(225, 35), scopeSize(225, 35), [scopeCode('X9', 'Nur zu viert.', ConditionKind::Abnahme)]),
            new PairConditions(scopeSize(225, 35), scopeSize(255, 35), [scopeCode('E1', '225/255 comb')]),
        ],
    );

    expect(scopeSaid($groups->forSet('225/35/18', null)))->toContain('Nur zu viert.')
        ->and($groups->entryFor('225/35/18', false))->toBeTrue()
        ->and(scopeSaid($groups->forSet('225/35/18', '255/35/18', 'Vorderachse')))->toEqualCanonicalizing(['allg.', '225/255 comb'])
        ->and(scopeSaid($groups->forPair('225/35/18', '255/35/18')))->toEqualCanonicalizing(['allg.', '225/255 comb'])
        ->and($groups->entryForSet('225/35/18', '255/35/18'))->toBeFalse();
});

it('fails closed: a size the answer does not name gets every Auflage there is', function (): void {
    expect(scopeSaid($this->groups->forPair('999/99/18', '255/35/18')))->toEqualCanonicalizing(scopeSaid($this->groups->all()))
        ->and(scopeSaid($this->groups->forSet('225/35/18', '999/99/18', 'Vorderachse')))->toEqualCanonicalizing(scopeSaid($this->groups->all()))
        ->and($this->groups->entryForSet('225/35/18', '999/99/18'))->toBeTrue();
});
