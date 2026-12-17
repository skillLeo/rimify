/**
 * The Komplettrad's steps, in memory and tested apart from the page (the Gutachten rework §9): what the server offers for a version as
 * one kind of card, the filters and the order, and the sum. Nothing here decides whether a tyre may be fitted: only what TyreEligibility
 * sent is ever a card (R-13). Every figure is the server's (R-10): a card only picks one, and the sum adds whole cents.
 */

import type { ImageManifest } from '../../Components/Ui/Picture.vue'
import { setNames } from '../../Components/Product/setNames'
import { formatMoney } from '../../lib/num'
import type { ConditionGroupsView } from '../../types/rimify'
import type { BasketWeightOption } from '../../types/rimify'
import type { KomplettradOptionsProp, KomplettradTyreProp, MischbereifungPairProp, ProduktConfig, StepRowProp, StepTyreProp, TyreClass, TyreLabelProp } from '../../types/pages'

export type TyreMode = 'same' | 'mixed'
export type TyreSort = 'preis-auf' | 'preis-ab' | 'marke'
export type Rdks = 'ja' | 'nein' | null

export interface EuLabel {
    fuel: TyreClass
    wet: TyreClass
    noiseDb: number
    noiseClass: 'A' | 'B' | 'C'
    snowGrip: boolean | null
    iceGrip: boolean | null
    eprelId: string
    title: string
}

/** One axle of a card, or both where one tyre stands on them. */
export interface CardSide {
    axle: string | null
    /** The tyre's own line, where the axles carry two (D-336). */
    line: string | null
    size: string
    facts: string
    eu: EuLabel | null
    /** Maker and line of this axle's tyre, its price and its two's, for the Komplettrad's lines (D-527); null on four alike. */
    tyre?: { name: string; each: string; pair: string } | null
}

export interface TyreCardView {
    key: string
    mode: TyreMode
    frontTyreId: number
    rearTyreId: number | null
    brands: string[]
    /** The line both axles carry; null where they differ. */
    name: string | null
    season: string
    seasonLabel: string
    sides: CardSide[]
    /** The tyres alone: what the filters and the order read, and the card prints. */
    setCents: number
    set: string
    /** One tyre's price where there is one to name; the two axles' where they differ. */
    each: string
    unit: string
    /** The whole Komplettrad, with the free colour; `prices` per colour. */
    perWheel: string | null
    forFourCents: number
    forFour: string
    prices: { colourId: number; forFourCents: number; forFour: string }[]
    photos: ImageManifest[]
    answer: ConditionGroupsView | null
    isDemo: boolean
    /** A tyre of a combination's axle: what it must share with the other axle's (MixedPair::matchKey, D-532). */
    match?: string | null
}

export interface PairView {
    key: string
    /** The combination in the tyre step's address (D-532). */
    slug: string
    number: number
    front: string
    rear: string
    sameSize: boolean
    /** Since D-481 none is said: null. */
    minSentence: string | null
    noSet: string | null
    answer: ConditionGroupsView | null
    /** A front and a rear that go together exist: the customer can choose a tyre per axle. */
    hasSet: boolean
    /** The cheapest set, two of each complete, with the free colour. */
    from: { forFourCents: number; forFour: string } | null
}

export interface FlowOffer {
    refusal: string | null
    refusalCode: string | null
    minSentence: string | null
    /** Four alike. */
    same: TyreCardView[]
    /** Two and two: the Gutachten's combinations (D-335), or the pairs of its table (D-105). */
    pairs: PairView[]
    /** The Gutachten lists its combinations: the Komplettrad is one of them, and there is no „four alike“ beside it. */
    listed: boolean
    mixedRefusal: string | null
    rules: string | null
    rulesPage: number | null
    sourcePage: number | null
    priceOpen: boolean
    /** Wheels one add takes: four alike, or per axle. */
    quantity: number
    perAxle: number
}

const TYRE_CLASSES: readonly string[] = ['A', 'B', 'C', 'D', 'E']
const NOISE_CLASSES: readonly string[] = ['A', 'B', 'C']

/* A label with a class the regulation does not know is not shown; it is never "corrected". */
/* A size in one piece on the label's title line, on a phone too: never „235/45“ over „R19 99W“. */
function oneSize(size: string): string {
    return size.replace(/ /g, '\u00A0')
}

function euFrom(label: TyreLabelProp | null | undefined, title: string): EuLabel | null {
    if (!label || !label.fuel || !label.wetGrip || !TYRE_CLASSES.includes(label.fuel) || !TYRE_CLASSES.includes(label.wetGrip) || label.noiseDb === null || !label.noiseClass || !NOISE_CLASSES.includes(label.noiseClass)) {
        return null
    }

    return {
        fuel: label.fuel as TyreClass,
        wet: label.wetGrip as TyreClass,
        noiseDb: label.noiseDb,
        noiseClass: label.noiseClass as 'A' | 'B' | 'C',
        snowGrip: label.snowGrip,
        iceGrip: label.iceGrip,
        eprelId: label.eprelId,
        title,
    }
}

function tyreCard(tyre: KomplettradTyreProp, photos: Record<string, ImageManifest[]>): TyreCardView {
    return {
        key: `t${tyre.id}`,
        mode: 'same',
        frontTyreId: tyre.id,
        rearTyreId: null,
        brands: [tyre.brandName],
        name: tyre.name,
        season: tyre.season,
        seasonLabel: tyre.seasonLabel,
        sides: [{ axle: null, line: null, size: tyre.sizeLabel, facts: tyre.facts ?? '', eu: euFrom(tyre.label, `${tyre.brandName} ${tyre.name} · ${oneSize(tyre.sizeLabel)}`) }],
        setCents: tyre.tyreSetCents ?? 0,
        set: tyre.tyreSet ?? '',
        each: `${tyre.tyrePrice} je Reifen`,
        unit: 'für 4 Reifen',
        perWheel: tyre.perWheel,
        forFourCents: tyre.forFourCents,
        forFour: tyre.forFour,
        prices: tyre.prices ?? [],
        photos: photos[String(tyre.id)] ?? [],
        answer: tyre.answer ?? null,
        isDemo: tyre.isDemo,
    }
}

function pairView(pair: MischbereifungPairProp): PairView {
    return {
        key: pair.key,
        slug: pair.slug,
        number: pair.number,
        front: pair.front,
        rear: pair.rear,
        sameSize: pair.sameSize === true,
        minSentence: pair.minSentence,
        noSet: pair.noSet ?? null,
        answer: pair.answer ?? null,
        // A set where the server found the cheapest one: no sentence why not, and a figure. Either missing, none.
        hasSet: (pair.noSet ?? null) === null && (pair.from ?? null) !== null,
        from: pair.from ?? null,
    }
}

/** One tyre of a row of the tyre step as its tile shows it (D-532): `count` of it on its axle — two, or four alike. */
export function stepCard(tyre: StepTyreProp, row: Pick<StepRowProp, 'axle'>, photos: Record<string, ImageManifest[]>): TyreCardView {
    return {
        key: `${row.axle}:${tyre.id}`,
        mode: row.axle === 'alle' ? 'same' : 'mixed',
        frontTyreId: tyre.id,
        rearTyreId: null,
        brands: [tyre.brandName],
        name: tyre.name,
        season: tyre.season,
        seasonLabel: tyre.seasonLabel,
        sides: [{ axle: null, line: null, size: tyre.sizeLabel, facts: tyre.facts, eu: euFrom(tyre.label, `${tyre.brandName} ${tyre.name} · ${oneSize(tyre.sizeLabel)}`) }],
        setCents: tyre.tyresCents,
        set: tyre.tyres,
        each: `${tyre.tyrePrice} je Reifen`,
        unit: `für ${tyre.count} Reifen`,
        perWheel: tyre.perWheel,
        forFourCents: tyre.wheelsCents,
        forFour: tyre.wheels,
        prices: tyre.prices.map((p) => ({ colourId: p.colourId, forFourCents: p.wheelsCents, forFour: p.wheels })),
        photos: photos[String(tyre.id)] ?? [],
        answer: tyre.answer ?? null,
        isDemo: tyre.isDemo,
        match: tyre.match,
    }
}

/**
 * Whether a rear tyre goes with the front one chosen (D-532), and if not, the difference in a few words: the season, or — where
 * the document asks one on every tyre — the maker or the profile. The server's key decides; the words only name it.
 */
export function goesWith(front: StepTyreProp | null, rear: StepTyreProp): { ok: boolean; reason: string | null } {
    if (front === null || (front.match !== null && front.match === rear.match)) {
        return { ok: true, reason: null }
    }

    const fold = (value: string): string => value.trim().toLocaleLowerCase('de-DE')

    if (fold(front.season) !== fold(rear.season)) {
        return { ok: false, reason: 'Andere Saison als vorne' }
    }

    return { ok: false, reason: fold(front.brandName) !== fold(rear.brandName) ? 'Anderer Hersteller als vorne' : fold(front.name) !== fold(rear.name) ? 'Anderes Profil als vorne' : 'Passt nicht zum Reifen vorne' }
}

/**
 * The set chosen as one card for the next steps and the basket: four alike, or each axle's two together (D-532) — the server's
 * figures added in whole cents, each axle's on a line of its own (D-527). Null until every row has its tyre.
 */
export function chosenSet(rows: StepRowProp[], pair: PairView | null, photos: Record<string, ImageManifest[]>): TyreCardView | null {
    if (rows.length === 0 || rows.some((row) => row.chosen === null)) {
        return null
    }

    if (rows.length === 1) {
        return stepCard(rows[0]!.chosen!, rows[0]!, photos)
    }

    const front = rows.find((row) => row.axle === 'vorne')?.chosen ?? null
    const rear = rows.find((row) => row.axle === 'hinten')?.chosen ?? null

    if (front === null || rear === null || !goesWith(front, rear).ok) {
        return null
    }

    const names = setNames({ brandName: front.brandName, name: front.name, rearBrandName: rear.brandName, rearName: rear.name })
    const one = front.id === rear.id
    const axleTyre = (tyre: StepTyreProp): CardSide['tyre'] => ({ name: `${tyre.brandName} ${tyre.name}`.trim(), each: tyre.tyrePrice, pair: tyre.tyres })
    const sides: CardSide[] = one && front.sizeLabel === rear.sizeLabel
        ? [{ axle: 'vorne und hinten', line: null, size: front.sizeLabel, facts: front.facts, eu: euFrom(front.label, `${front.brandName} ${front.name} · ${oneSize(front.sizeLabel)}`) }]
        : [
              { axle: 'vorne', line: names.front, size: front.sizeLabel, facts: front.facts, eu: euFrom(front.label, `${front.brandName} ${front.name} · ${oneSize(front.sizeLabel)}`), tyre: axleTyre(front) },
              { axle: 'hinten', line: names.rear, size: rear.sizeLabel, facts: rear.facts, eu: euFrom(rear.label, `${rear.brandName} ${rear.name} · ${oneSize(rear.sizeLabel)}`), tyre: axleTyre(rear) },
          ]
    const setCents = front.tyresCents + rear.tyresCents
    const forFourCents = front.wheelsCents + rear.wheelsCents

    return {
        key: `${pair?.key ?? ''}:${front.id}-${rear.id}`,
        mode: 'mixed',
        frontTyreId: front.id,
        rearTyreId: rear.id,
        brands: names.brands,
        name: names.line,
        season: front.season,
        seasonLabel: front.seasonLabel,
        sides,
        setCents,
        set: formatMoney(setCents),
        each: front.tyrePrice === rear.tyrePrice ? `${front.tyrePrice} je Reifen` : `vorne ${front.tyrePrice}, hinten ${rear.tyrePrice} je Reifen`,
        unit: 'für 2 vorne und 2 hinten',
        perWheel: null,
        forFourCents,
        forFour: formatMoney(forFourCents),
        prices: front.prices.flatMap((p) => {
            const other = rear.prices.find((q) => q.colourId === p.colourId)

            return other === undefined ? [] : [{ colourId: p.colourId, forFourCents: p.wheelsCents + other.wheelsCents, forFour: formatMoney(p.wheelsCents + other.wheelsCents) }]
        }),
        photos: photos[String(front.id)] ?? [],
        answer: pair?.answer ?? null,
        isDemo: front.isDemo || rear.isDemo,
    }
}

/* What the server refuses everything else with, should it ever send neither tyres nor a sentence: never an empty panel. */
const NO_TYRES = 'Passende Reifen für diese Größe können wir dir gerade nicht anbieten. Die Felge allein kannst du bestellen.'

/** What the server offers for one version, as one kind of card. */
export function offerOf(config: ProduktConfig, photos: Record<string, ImageManifest[]>): FlowOffer {
    const offer = config.komplettrad
    const mixed = config.mischbereifung ?? null
    const listed = (offer?.combinations?.length ?? 0) > 0
    const pairs = (listed ? (offer?.combinations ?? []) : (mixed?.pairs ?? [])).map((pair) => pairView(pair))
    const same = (offer?.tyres ?? []).map((tyre) => tyreCard(tyre, photos))
    // Four alike refused while the table has its pairs: the pairs are what there is (#20), and no refusal stands over them.
    const none = same.length === 0 && pairs.every((pair) => !pair.hasSet)

    return {
        // Pairs without a tyre: what is missing, never „four alike do not exist“ above a dead button (#20).
        refusal: none ? (pairs.length > 0 ? (pairs[0]?.noSet ?? NO_TYRES) : (offer?.refusal ?? mixed?.refusal ?? NO_TYRES)) : null,
        refusalCode: none ? (pairs.length > 0 ? 'NO_TYRE_AVAILABLE' : (offer?.refusalCode ?? null)) : null,
        minSentence: offer?.minSentence ?? null,
        same,
        pairs,
        listed,
        mixedRefusal: mixed?.refusal ?? null,
        rules: mixed?.rules ?? null,
        rulesPage: (mixed?.rulesPage === undefined ? mixed?.sourcePage : mixed.rulesPage) ?? null,
        sourcePage: offer?.sourcePage ?? mixed?.sourcePage ?? null,
        priceOpen: offer?.priceOpen === true || mixed?.priceOpen === true,
        quantity: offer?.quantity ?? 4,
        perAxle: offer?.perAxle ?? mixed?.perAxle ?? 2,
    }
}

/**
 * What the product page and the RIMIFY-Check say of a version's Komplettrad before its steps: whether there is one, why not, and from
 * what price — the server's lowest figure, per wheel, or the lowest 2 + 2 where only pairs stand.
 */
export function setSummary(config: ProduktConfig | null): { ready: boolean; refusal: string | null; refusalCode: string | null; from: string | null; fromUnit: string; fromForFour: string | null; priceOpen: boolean } {
    if (config === null) {
        return { ready: false, refusal: null, refusalCode: null, from: null, fromUnit: 'pro Rad', fromForFour: null, priceOpen: false }
    }

    const offer = offerOf(config, {})
    const same = offer.same.reduce<TyreCardView | null>((low, card) => (low === null || card.forFourCents < low.forFourCents ? card : low), null)
    // A tyre per axle (D-532): each combination's cheapest set, worked out on the server.
    const pair = offer.pairs.reduce<PairView['from']>((low, item) => (item.from !== null && (low === null || item.from.forFourCents < low.forFourCents) ? item.from : low), null)
    const four = [same === null ? null : { forFourCents: same.forFourCents, forFour: same.forFour }, pair].filter((item): item is NonNullable<PairView['from']> => item !== null)

    return {
        ready: offer.refusal === null,
        refusal: offer.refusal,
        refusalCode: offer.refusalCode,
        from: same?.perWheel ?? pair?.forFour ?? null,
        fromUnit: same !== null ? 'pro Rad' : 'für 2 + 2',
        // The lowest set of four, whichever kind: where versions stand side by side, one unit for all (A1, D-515).
        fromForFour: four.reduce<NonNullable<PairView['from']> | null>((low, item) => (low === null || item.forFourCents < low.forFourCents ? item : low), null)?.forFour ?? null,
        // The fee nobody has named: the page then promises no mounting in its figure.
        priceOpen: offer.priceOpen,
    }
}

/** The extras start empty: nothing chosen for the customer (§ 312a Abs. 3 BGB, D-355), and the sensors asked, never assumed. */
export function initialExtras(): { colourId: number | null; rdks: Rdks } {
    return { colourId: null, rdks: null }
}

/** The colour the server puts in where none is chosen: the standard one, if it costs nothing (Basket::freeStandardColour, D-355). */
export function freeStandardColour<T extends { isDefault: boolean; surchargeCents: number }>(colours: T[]): T | null {
    const standard = colours.find((colour) => colour.isDefault) ?? colours[0] ?? null

    return standard?.surchargeCents === 0 ? standard : null
}

/**
 * What „Weiter: Warenkorb“ still waits for, in a sentence, or null: the answer on the sensors (the client's change of 05.11.2026), and
 * the weights' colour where none comes free, which the basket would refuse only after the customer got there.
 */
export function extrasHint(tpms: KomplettradOptionsProp['tpms'] | null | undefined, rdks: Rdks, colours: KomplettradOptionsProp['colours'] = [], colourId: number | null = null): string | null {
    const sensors = tpms !== null && tpms !== undefined && rdks === null
    const colour = colours.length > 0 && colourId === null && freeStandardColour(colours) === null

    if (sensors && colour) {
        return 'Wähl zuerst eine Farbe für die Wuchtgewichte und sag uns, ob du RDKS-Sensoren brauchst.'
    }

    if (colour) {
        return 'Wähl zuerst eine Farbe für die Wuchtgewichte.'
    }

    return sensors ? 'Sag uns zuerst, ob du RDKS-Sensoren brauchst.' : null
}

export function extrasAnswered(tpms: KomplettradOptionsProp['tpms'] | null | undefined, rdks: Rdks, colours: KomplettradOptionsProp['colours'] = [], colourId: number | null = null): boolean {
    return extrasHint(tpms, rdks, colours, colourId) === null
}

export function priceWith(card: TyreCardView, colourId: number | null): { forFourCents: number; forFour: string } {
    return card.prices.find((p) => p.colourId === colourId) ?? { forFourCents: card.forFourCents, forFour: card.forFour }
}

export interface BasketLine {
    label: string
    detail: string
    price: string
}

export interface FlowSum {
    lines: BasketLine[]
    /** What the basket will charge for it, sensors included. */
    totalCents: number
    /** The fee nobody has named yet: said, and left out of the sum (D-032). */
    open: boolean
}

/**
 * The Komplettrad as its lines: rims, tyres, mounting, the weights' colour, the sensors where asked for. The server's figures, each its
 * own; the sum is the set's own figure with the colour chosen, plus the sensors.
 */
export function flowSum(
    config: ProduktConfig,
    card: TyreCardView,
    mounting: { each: string; total: string } | null,
    colour: (BasketWeightOption & { surchargeForFour?: string }) | null,
    tpms: KomplettradOptionsProp['tpms'] | null | undefined,
    rdks: Rdks,
    /** Wheels of Kompletträder in the basket already: the one answer on the sensors goes for them too (D-411). */
    wheelsInBasket = 0,
): FlowSum {
    const tyres = card.sides.map((side) => side.axle === null ? `4 × ${side.size}` : side.axle === 'vorne und hinten' ? `2 + 2 × ${side.size}` : `${side.axle === 'vorne' ? 'Vorne' : 'Hinten'} 2 × ${side.size}`).join(' · ')
    // Two rims or two tyres that differ front and rear: each axle's two on a line of their own, their price beside them — never one
    // line for four that are not alike (the client's lists: Storefront 2.1 item 6, D-527). The figures are the server's.
    const rims: BasketLine[] = config.rearId !== undefined && (config.setRims?.length ?? 0) === 2
        ? config.setRims!.map((rim) => ({ label: `2 Felgen ${rim.axle}`, detail: `${rim.size} · 2 × ${rim.each}`, price: rim.total }))
        : [{ label: '4 Felgen', detail: config.fullLabel, price: config.priceForFour ?? '' }]
    const perAxle = card.sides.length === 2 && card.sides.every((side) => side.tyre != null)
    const tyreLines: BasketLine[] = perAxle
        ? card.sides.map((side) => ({ label: `2 Reifen ${side.axle}`, detail: `${side.tyre!.name} · ${side.size} · 2 × ${side.tyre!.each}`, price: side.tyre!.pair }))
        : [{ label: `4 Reifen ${[card.brands.join(' · '), card.name].filter(Boolean).join(' ')}`, detail: tyres, price: card.set }]
    const lines: BasketLine[] = [
        ...rims,
        ...tyreLines,
        { label: 'Montage und Auswuchten', detail: mounting === null ? 'Der Preis dafür steht noch nicht fest.' : `4 Räder, je ${mounting.each}`, price: mounting?.total ?? '–' },
    ]

    if (colour !== null) {
        lines.push({ label: `Wuchtgewichte ${colour.name}`, detail: colour.surchargeCents === 0 ? 'für 4 Räder' : `für 4 Räder, je ${colour.surcharge}`, price: colour.surchargeCents === 0 ? 'ohne Aufpreis' : (colour.surchargeForFour ?? colour.surcharge) })
    }

    const sensors = rdks === 'ja' && tpms?.available === true

    if (sensors) {
        lines.push({ label: 'RDKS-Sensoren', detail: `${tpms.line ?? ''}, ${wheelsInBasket > 0 ? 'für alle Räder im Warenkorb' : 'gleich mit eingesetzt'}`, price: tpms.yesTotal ?? '' })
    }

    // The answer asked for is said here too: an „Ohne“ that left no line read as if nobody had asked. Without sensors the standard
    // valves come with the set, at no charge, as the basket says (D-443); with sensors none — the sensor carries the valve.
    if (rdks === 'nein') {
        lines.push({ label: 'RDKS-Sensoren', detail: 'Ohne Sensoren', price: '–' })
        lines.push({ label: 'Ventile (inklusive)', detail: 'für 4 Räder', price: formatMoney(0) })
    }

    return {
        lines,
        totalCents: priceWith(card, colour?.id ?? null).forFourCents + (sensors ? (tpms.yesTotalCents ?? 0) : 0),
        open: mounting === null,
    }
}
