<?php

declare(strict_types=1);

use App\Domain\Fitment\Data\TyreSize;
use App\Domain\Fitment\Verdict\AxleRequirement;
use App\Domain\Fitment\Verdict\Condition;
use App\Domain\Fitment\Verdict\ConditionKind;
use App\Domain\Fitment\Verdict\FitmentVerdict;
use App\Domain\Fitment\Verdict\HintColour;
use App\Domain\Fitment\Verdict\MinSource;
use App\Domain\Fitment\Verdict\PairConditions;
use App\Domain\Fitment\Verdict\Severity;
use App\Domain\Fitment\Verdict\VerdictStatus;
use Tests\Support\Fitment\FitmentFixtures;

/*
 * D-528 (the client's lists: Storefront 2.1 items 10 and 12): the product page's RIMIFY-Check says the rim's own answer — its colour
 * and its Abnahme from the vehicle-general codes alone. The preview's case: G666 for the car, A11 (an Abnahme) and B1 on combination
 * 1, a code of its own on combination 2. A11 is said with combination 1 in the tyre step, never as the rim's.
 */

function boxSize(int $width, int $aspect): TyreSize
{
    return new TyreSize(widthMm: $width, aspect: $aspect, diameterIn: 18.0);
}

function boxCode(string $code, string $text, ConditionKind $kind, ?HintColour $colour = null): Condition
{
    return new Condition(code: $code, severity: Severity::Action, textDe: $text, affectsPurchase: true, kind: $kind, hintColour: $colour);
}

/**
 * @param  list<Condition>  $general
 * @param  list<PairConditions>  $pairs
 */
function boxVerdict(bool $requiresEntry, array $general, array $pairs): FitmentVerdict
{
    $live = FitmentFixtures::resolver([FitmentFixtures::row()])->resolve(1, FitmentFixtures::WHEEL_CONFIG_ID);
    $all = $general;

    foreach ($pairs as $pair) {
        $all = Condition::union($all, $pair->conditions);
    }

    return new FitmentVerdict(
        status: VerdictStatus::Conditional,
        vehicle: $live->vehicle,
        wheel: $live->wheel,
        document: $live->document,
        requiresEntry: $requiresEntry,
        entryNoteDe: null,
        conditions: $all,
        front: new AxleRequirement([boxSize(305, 70), boxSize(225, 35)], null, null, MinSource::Derived),
        rear: new AxleRequirement([boxSize(305, 70), boxSize(255, 35)], null, null, MinSource::Derived),
        reason: null,
        snapshot: $live->snapshot,
        combinationConditions: $general,
        pairConditions: $pairs,
    );
}

beforeEach(function (): void {
    $this->general = boxCode('G666', 'allg.', ConditionKind::Befestigung, HintColour::Green);
    $this->pairs = [
        new PairConditions(boxSize(305, 70), boxSize(305, 70), [boxCode('A11', 'Braucht eine Abnahme.', ConditionKind::Abnahme, HintColour::Red), boxCode('B1', 'Nur als Test', ConditionKind::Befestigung)]),
        new PairConditions(boxSize(225, 35), boxSize(255, 35), [boxCode('G7', '225/255 comb', ConditionKind::Befestigung, HintColour::Yellow)]),
    ];
});

it('keeps a combination’s Abnahme off the rim: the whole answer needs one, the rim alone does not', function (): void {
    $verdict = boxVerdict(true, [$this->general], $this->pairs);

    expect($verdict->requiresEntry)->toBeTrue()
        ->and($verdict->wheelRequiresEntry())->toBeFalse();
});

it('says the Abnahme as the rim’s where a vehicle-general code asks for it', function (): void {
    $verdict = boxVerdict(true, [$this->general, boxCode('A1', 'Abnahme nach § 19 StVZO.', ConditionKind::Abnahme)], $this->pairs);

    expect($verdict->wheelRequiresEntry())->toBeTrue();
});

it('reads a flag with no code behind it as the rim’s — the cautious reading — and none where nothing asks', function (): void {
    expect(boxVerdict(true, [$this->general], [])->wheelRequiresEntry())->toBeTrue()
        ->and(boxVerdict(false, [$this->general], $this->pairs)->wheelRequiresEntry())->toBeFalse();
});

it('colours the rim’s box by its own codes — the admin’s green — while the whole answer wears the combination’s red', function (): void {
    $verdict = boxVerdict(true, [$this->general], $this->pairs);

    expect($verdict->hintColour())->toBe(HintColour::Red)
        ->and($verdict->wheelHintColour())->toBe(HintColour::Green);
});

// D-536 (the operator's answer of 17.12.2026): a tyre combination's code never colours the rim's box.
it('never takes a tyre combination’s colour: green where no code of the car’s own makes it conditional', function (): void {
    $verdict = boxVerdict(true, [], $this->pairs);

    expect($verdict->hintColour())->toBe(HintColour::Red)
        ->and($verdict->wheelRequiresEntry())->toBeFalse()
        ->and($verdict->wheelHintColour())->toBe(HintColour::Green);
});

it('stays green beside the preview’s G666, a note that makes nothing conditional, while the combinations wear red', function (): void {
    $note = new Condition(code: 'G666', severity: Severity::Info, textDe: 'allg.', affectsPurchase: false, kind: ConditionKind::Befestigung, hintColour: HintColour::Green);
    $verdict = boxVerdict(true, [$note], $this->pairs);

    expect($note->downgradesVerdict())->toBeFalse()
        ->and($verdict->hintColour())->toBe(HintColour::Red)
        ->and($verdict->wheelHintColour())->toBe(HintColour::Green);
});

it('keeps the cautious yellow where the wheel itself needs an Abnahme that no code of its own speaks for', function (): void {
    $verdict = boxVerdict(true, [], []);

    expect($verdict->wheelRequiresEntry())->toBeTrue()
        ->and($verdict->wheelHintColour())->toBe(HintColour::Yellow);
});

it('still wears the car’s own red where a vehicle-general code is red, whatever the combinations bring', function (): void {
    $verdict = boxVerdict(true, [boxCode('G9', 'Nur mit Radabdeckung.', ConditionKind::Befestigung, HintColour::Red)], [$this->pairs[1]]);

    expect($verdict->wheelHintColour())->toBe(HintColour::Red);
});
