import { describe, expect, it } from 'vitest'
import type { ImageManifest } from '../../Components/Ui/Picture.vue'
import type { KomplettradOptionsProp, KomplettradTyreProp, MischbereifungPairProp, ProduktConfig, StepRowProp, StepTyreProp } from '../../types/pages'
import { formatMoney } from '../../lib/num'
import { chosenSet, extrasAnswered, extrasHint, flowSum, freeStandardColour, goesWith, initialExtras, offerOf, priceWith, setSummary, stepCard, type TyreCardView } from './komplettradFlow'

/* The tyres a version offers as cards, the filters, the order and the sum (the Gutachten rework §9): only what the server sent is ever a card. */

function tyre(over: Partial<KomplettradTyreProp> = {}): KomplettradTyreProp {
    return {
        id: 7,
        brandName: 'Bridgestone',
        name: 'Potenza Sport',
        season: 'sommer',
        seasonLabel: 'Sommerreifen',
        sizeLabel: '245/45 R19 100Y',
        tyrePriceCents: 15_000,
        tyrePrice: '150,00 €',
        tyreSetCents: 60_000,
        tyreSet: '600,00 €',
        facts: 'Lastindex 100: bis 800 kg je Reifen · Y: bis 300 km/h',
        perWheelCents: 96_500,
        perWheel: '965,00 €',
        forFourCents: 386_000,
        forFour: '3.860,00 €',
        label: null,
        isDemo: false,
        ...over,
    }
}

/* A tyre of a row in the tyre step (D-532), at the server's figures for its axle's two. */
function stepTyre(over: Partial<StepTyreProp> = {}): StepTyreProp {
    return {
        id: 7,
        brandName: 'Bridgestone',
        name: 'Potenza',
        season: 'sommer',
        seasonLabel: 'Sommerreifen',
        sizeLabel: '225/35 R19 88Y',
        facts: 'Lastindex 88: bis 560 kg je Reifen',
        count: 2,
        tyrePrice: '140,00 €',
        tyresCents: 28_000,
        tyres: '280,00 €',
        perWheel: '950,00 €',
        wheelsCents: 190_000,
        wheels: '1.900,00 €',
        priceOpen: false,
        prices: [{ colourId: 1, wheelsCents: 190_000, wheels: '1.900,00 €' }, { colourId: 2, wheelsCents: 192_000, wheels: '1.920,00 €' }],
        label: null,
        isDemo: false,
        match: 'sommer\u001fbridgestone\u001f',
        answer: null,
        ...over,
    }
}

const rearTyre = (over: Partial<StepTyreProp> = {}): StepTyreProp =>
    stepTyre({ id: 8, sizeLabel: '255/30 R19 92Y', facts: 'Lastindex 92: bis 630 kg je Reifen', tyrePrice: '160,00 €', tyresCents: 32_000, tyres: '320,00 €', perWheel: '990,00 €', wheelsCents: 198_000, wheels: '1.980,00 €', prices: [{ colourId: 1, wheelsCents: 198_000, wheels: '1.980,00 €' }, { colourId: 2, wheelsCents: 200_000, wheels: '2.000,00 €' }], ...over })

function row(axle: StepRowProp['axle'], chosen: StepTyreProp | null, tyres: StepTyreProp[] = chosen ? [chosen] : []): StepRowProp {
    return { axle, title: axle === 'vorne' ? 'Vorderachse' : axle === 'hinten' ? 'Hinterachse' : 'Vorder- und Hinterachse', size: null, answer: null, count: axle === 'alle' ? 4 : 2, tyres, chosen, total: tyres.length, offered: tyres.length, pages: 1 }
}

function config(over: Partial<ProduktConfig> = {}): ProduktConfig {
    return {
        id: 11,
        finishId: 1,
        sku: 'X',
        diameterIn: 19,
        widthIn: 8.5,
        etMm: 45,
        sizeLabel: '8,5J × 19 · ET 45',
        versionLabel: 'Breite 8,5J · ET 45 · Lochkreis 5 × 112',
        fullLabel: '8,5J × 19 · ET 45 · 5 × 112 · 66,5 mm',
        boltPattern: '5 × 112',
        centreBore: '66,5 mm',
        priceCents: 80_000,
        price: '800,00 €',
        priceForFour: '3.200,00 €',
        inStock: true,
        kbaNumber: null,
        weightG: null,
        verdict: null,
        komplettrad: { refusal: null, refusalCode: null, minSentence: 'Mindestens 100Y.', priceOpen: false, quantity: 4, tyres: [tyre()] },
        mischbereifung: null,
        ...over,
    } as ProduktConfig
}

const pairOf = (over: Partial<MischbereifungPairProp> = {}): MischbereifungPairProp => ({ key: '1', slug: '225-35R19_255-30R19', number: 1, front: '225/35 R19', rear: '255/30 R19', sameSize: false, minSentence: 'Vorne 88Y, hinten 92Y.', noSet: null, tyres: { front: 1, rear: 1 }, from: { forFourCents: 388_000, forFour: '3.880,00 €' }, ...over })
const pairsConfig = (pair: MischbereifungPairProp): ProduktConfig => config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: false, quantity: 4, tyres: [], combinations: [pair], perAxle: 2 } })
/* The set of a combination as the tyre step makes it, the two rows chosen. */
const setOf = (front: StepTyreProp, rear: StepTyreProp, pair: MischbereifungPairProp = pairOf()): TyreCardView => chosenSet([row('vorne', front), row('hinten', rear)], offerOf(pairsConfig(pair), {}).pairs[0]!, {})!
const photo = (name: string): ImageManifest => ({ name, base: `/x/${name}`, width: 1, height: 1, widths: [1], placeholder: '', fallback: 'jpg' })

function card(over: Partial<TyreCardView> = {}): TyreCardView {
    return { key: 'k', mode: 'same', frontTyreId: 1, rearTyreId: null, brands: ['A'], name: 'M', season: 'sommer', seasonLabel: 'Sommerreifen', sides: [], setCents: 50_000, set: '500,00 €', each: '', unit: '', perWheel: null, forFourCents: 0, forFour: '', prices: [], photos: [], answer: null, isDemo: false, ...over }
}

describe('what a version offers', () => {
    it('makes a card of each tyre the server sent, and of nothing else', () => {
        const offer = offerOf(config(), {})

        expect(offer.same.map((c) => c.frontTyreId)).toEqual([7])
        expect(offer.same[0]).toMatchObject({ key: 't7', mode: 'same', rearTyreId: null, set: '600,00 €', each: '150,00 € je Reifen', unit: 'für 4 Reifen', name: 'Potenza Sport', brands: ['Bridgestone'] })
        expect(offer.same[0]!.sides).toEqual([{ axle: null, line: null, size: '245/45 R19 100Y', facts: 'Lastindex 100: bis 800 kg je Reifen · Y: bis 300 km/h', eu: null }])
        expect(offer.refusal).toBeNull()
    })

    it('hands a tyre its model’s photographs, and none of another’s: no picture, no photo', () => {
        const offer = offerOf(config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: false, quantity: 4, tyres: [tyre(), tyre({ id: 9, name: 'Andere' })] } }), { 7: [photo('eins')] })

        expect(offer.same.map((c) => c.photos.map((p) => p.name))).toEqual([['eins'], []])
    })

    it('makes one set of the two axles’ tyres: both sizes, the two added up in whole cents, a tyre’s price per axle (D-532)', () => {
        const offer = offerOf(pairsConfig(pairOf()), {})
        const both = setOf(stepTyre(), rearTyre())

        expect(offer.listed).toBe(true)
        expect(offer.same).toEqual([])
        expect(offer.pairs[0]).toMatchObject({ slug: '225-35R19_255-30R19', hasSet: true, from: { forFour: '3.880,00 €' } })
        expect(both).toMatchObject({ mode: 'mixed', frontTyreId: 7, rearTyreId: 8, setCents: 60_000, set: formatMoney(60_000), forFourCents: 388_000, unit: 'für 2 vorne und 2 hinten', each: 'vorne 140,00 €, hinten 160,00 € je Reifen' })
        expect(both.sides.map((s) => [s.axle, s.size, s.tyre?.pair])).toEqual([['vorne', '225/35 R19 88Y', '280,00 €'], ['hinten', '255/30 R19 92Y', '320,00 €']])
        // Each colour's figure is the two axles' in that colour.
        expect(both.prices.map((p) => [p.colourId, p.forFourCents])).toEqual([[1, 388_000], [2, 392_000]])
    })

    it('says one tyre on both axles once, where a combination names one size', () => {
        const only = setOf(stepTyre(), stepTyre(), pairOf({ sameSize: true, rear: '225/35 R19' }))

        expect(only.sides.map((s) => s.axle)).toEqual(['vorne und hinten'])
        expect(only.each).toBe('140,00 € je Reifen')
        expect(only.setCents).toBe(56_000)
    })

    it('names each axle’s tyre where two lines stand on them (D-336)', () => {
        const only = setOf(stepTyre(), rearTyre({ name: 'Turanza' }))

        expect(only.name).toBeNull()
        expect(only.sides.map((s) => s.line)).toEqual(['Potenza', 'Turanza'])
    })

    it('never shows a label with a class the regulation does not know: it is left out, not corrected', () => {
        const label = (fuel: string) => ({ fuel, wetGrip: 'A', noiseDb: 70, noiseClass: 'B', snowGrip: true, iceGrip: false, eprelId: '123' })
        const offer = offerOf(config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: false, quantity: 4, tyres: [tyre({ label: label('Z') as never }), tyre({ id: 8, label: label('B') as never })] } }), {})

        expect(offer.same[0]!.sides[0]!.eu).toBeNull()
        expect(offer.same[1]!.sides[0]!.eu).toMatchObject({ fuel: 'B', wet: 'A', noiseDb: 70, snowGrip: true, eprelId: '123' })
    })

    it('carries the server’s sentence where there is nothing to offer, never an empty list', () => {
        const refused = offerOf(config({ komplettrad: { refusal: 'Zuerst dein Fahrzeug.', refusalCode: 'NO_VEHICLE', minSentence: null, priceOpen: false, quantity: 4, tyres: [] } }), {})

        expect(refused).toMatchObject({ refusal: 'Zuerst dein Fahrzeug.', refusalCode: 'NO_VEHICLE' })
        expect(offerOf(config({ komplettrad: null }), {}).refusal).toContain('Passende Reifen')
    })

    it('lets the pairs stand where four alike are refused (#20), and says what is missing where they have no tyre', () => {
        const staggered = { refusal: 'Vier gleiche gibt es nicht.', refusalCode: 'STAGGERED_LAYOUT' as const, minSentence: null, priceOpen: false, quantity: 4, tyres: [] }
        const mix = (pair: MischbereifungPairProp) => ({ refusal: null, refusalCode: null, perAxle: 2, rules: 'Ein Hersteller.', sourcePage: 3, priceOpen: false, pairs: [pair] })
        const empty = pairOf({ noSet: 'Für die Hinterachse haben wir keinen Reifen.', tyres: { front: 3, rear: 0 }, from: null })

        expect(offerOf(config({ komplettrad: staggered, mischbereifung: mix(pairOf()) }), {})).toMatchObject({ refusal: null, rules: 'Ein Hersteller.', listed: false })
        expect(offerOf(config({ komplettrad: staggered, mischbereifung: mix(empty) }), {})).toMatchObject({ refusal: 'Für die Hinterachse haben wir keinen Reifen.', refusalCode: 'NO_TYRE_AVAILABLE' })
    })
})

describe('what the product page says of it', () => {
    it('names the lowest figure, per wheel, or the lowest 2 + 2 where only pairs stand', () => {
        const two = config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: false, quantity: 4, tyres: [tyre(), tyre({ id: 8, perWheel: '900,00 €', forFourCents: 360_000 })] } })
        const pairs = config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: false, quantity: 4, tyres: [], combinations: [pairOf(), pairOf({ key: '2', slug: 'b', number: 2, from: { forFourCents: 300_000, forFour: '3.000,00 €' } }), pairOf({ key: '3', slug: 'c', number: 3, tyres: { front: 0, rear: 2 }, from: null })], perAxle: 2 } })

        expect(setSummary(two)).toMatchObject({ ready: true, from: '900,00 €', fromUnit: 'pro Rad' })
        expect(setSummary(pairs)).toMatchObject({ ready: true, from: '3.000,00 €', fromUnit: 'für 2 + 2' })
        expect(setSummary(null)).toMatchObject({ ready: false, from: null, priceOpen: false })
    })
})

describe('the EU label’s title', () => {
    it('keeps a size in one piece, on a phone too', () => {
        const label = { fuel: 'B', wetGrip: 'A', noiseDb: 70, noiseClass: 'B', snowGrip: true, iceGrip: false, eprelId: '123' } as never
        const offer = offerOf(config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: false, quantity: 4, tyres: [tyre({ label })] } }), {})

        expect(offer.same[0]!.sides[0]!.eu?.title).toContain('245/45\u00A0R19\u00A0100Y')
    })
})

describe('what the product page may promise of the price', () => {
    it('says the fee is open where nobody has named it, so „mit Montage“ never stands above „Ohne Montage“', () => {
        const open = config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: true, quantity: 4, tyres: [tyre()] } })

        expect(setSummary(open).priceOpen).toBe(true)
        expect(setSummary(config()).priceOpen).toBe(false)
    })
})

// The client's lists, Storefront 2.1 item 4 (D-532): a tyre per axle, never every front with every rear.
describe('a tyre per axle', () => {
    it('makes a card of a row’s tyre at the server’s figures for its axle, never more than its two', () => {
        const front = stepCard(stepTyre(), { axle: 'vorne' }, { 7: [] })

        expect(front).toMatchObject({ key: 'vorne:7', mode: 'mixed', frontTyreId: 7, set: '280,00 €', each: '140,00 € je Reifen', unit: 'für 2 Reifen', forFourCents: 190_000 })
        expect(stepCard(stepTyre({ count: 4 }), { axle: 'alle' }, {})).toMatchObject({ key: 'alle:7', mode: 'same', unit: 'für 4 Reifen' })
    })

    it('greys out a rear tyre the server’s key sets apart from the front one, and names the difference', () => {
        const front = stepTyre()

        expect(goesWith(null, rearTyre({ match: null }))).toEqual({ ok: true, reason: null })
        expect(goesWith(front, rearTyre())).toEqual({ ok: true, reason: null })
        expect(goesWith(front, rearTyre({ season: 'winter', match: 'winter\u001fbridgestone\u001f' })).reason).toBe('Andere Saison als vorne')
        expect(goesWith(front, rearTyre({ brandName: 'Continental', match: 'sommer\u001fcontinental\u001f' })).reason).toBe('Anderer Hersteller als vorne')
        expect(goesWith(front, rearTyre({ name: 'Turanza', match: 'sommer\u001fbridgestone\u001fturanza' })).reason).toBe('Anderes Profil als vorne')
        // A tyre the server keys with nothing goes with nothing — its maker or profile unknown, never assumed alike.
        expect(goesWith(stepTyre({ match: null }), rearTyre({ match: null })).ok).toBe(false)
    })

    it('has no set until every axle has its tyre, and none of two that do not go together', () => {
        const pair = offerOf(pairsConfig(pairOf()), {}).pairs[0]!

        expect(chosenSet([], pair, {})).toBeNull()
        expect(chosenSet([row('vorne', stepTyre()), row('hinten', null, [rearTyre()])], pair, {})).toBeNull()
        expect(chosenSet([row('vorne', stepTyre()), row('hinten', rearTyre({ brandName: 'Continental', match: 'sommer\u001fcontinental\u001f' }))], pair, {})).toBeNull()
        expect(chosenSet([row('alle', stepTyre({ count: 4 }))], null, {})).toMatchObject({ key: 'alle:7', mode: 'same', rearTyreId: null })
    })
})

// The client's lists, Storefront 2.1 item 6 (D-527): two tyres or two rims that differ front and rear are each axle's two on a line
// of their own, at the server's figures — the page never multiplies. Four alike stay one line.
describe('each axle on its own', () => {
    const mounting = { each: '25,00 €', total: '100,00 €' }
    const laufwerk = { brandName: 'Laufwerk', match: 'sommer\u001flaufwerk\u001f' }
    const twoLines = setOf(
        stepTyre({ ...laufwerk, name: 'sommer 2', sizeLabel: '225/35 R18 90W', tyrePrice: '123,00 €', tyresCents: 24_600, tyres: '246,00 €' }),
        rearTyre({ ...laufwerk, name: 'Sommer S5', sizeLabel: '255/35 R18 94Y', tyrePrice: '149,00 €', tyresCents: 29_800, tyres: '298,00 €' }),
    )

    it('says the tyres of each axle on a line of their own, with the tyre, its size, its price and the two’s', () => {
        const sum = flowSum(config(), twoLines, mounting, null, null, null)

        expect(sum.lines.map((l) => [l.label, l.detail, l.price]).slice(0, 4)).toEqual([
            ['4 Felgen', '8,5J × 19 · ET 45 · 5 × 112 · 66,5 mm', '3.200,00 €'],
            ['2 Reifen vorne', 'Laufwerk sommer 2 · 225/35 R18 90W · 2 × 123,00 €', '246,00 €'],
            ['2 Reifen hinten', 'Laufwerk Sommer S5 · 255/35 R18 94Y · 2 × 149,00 €', '298,00 €'],
            ['Montage und Auswuchten', '4 Räder, je 25,00 €', '100,00 €'],
        ])
        // The sum stays the set's own figure: the lines only say it per axle.
        expect(sum.totalCents).toBe(388_000)
    })

    it('splits two sizes of one tyre as well, and keeps one line where one tyre stands on all four wheels', () => {
        const sizes = flowSum(config(), setOf(stepTyre(), rearTyre()), mounting, null, null, null)

        expect(sizes.lines.filter((l) => l.label.includes('Reifen')).map((l) => [l.label, l.price])).toEqual([['2 Reifen vorne', '280,00 €'], ['2 Reifen hinten', '320,00 €']])

        const alike = flowSum(config(), setOf(stepTyre(), stepTyre(), pairOf({ sameSize: true, rear: '225/35 R19' })), mounting, null, null, null)

        expect(alike.lines.filter((l) => l.label.includes('Reifen')).map((l) => [l.label, l.price])).toEqual([['4 Reifen Bridgestone Potenza', formatMoney(56_000)]])
    })

    it('says the rims of each axle on a line of their own where the set has two versions', () => {
        const rims = [
            { axle: 'vorne' as const, size: '8,5J × 18 ET 35', each: '229,00 €', total: '458,00 €' },
            { axle: 'hinten' as const, size: '9,5J × 18 ET 40', each: '269,00 €', total: '538,00 €' },
        ]
        const sum = flowSum(config({ rearId: 12, setRims: rims }), twoLines, mounting, null, null, null)

        expect(sum.lines.map((l) => [l.label, l.detail, l.price]).slice(0, 2)).toEqual([
            ['2 Felgen vorne', '8,5J × 18 ET 35 · 2 × 229,00 €', '458,00 €'],
            ['2 Felgen hinten', '9,5J × 18 ET 40 · 2 × 269,00 €', '538,00 €'],
        ])
        // One version on all four: one line, as before.
        expect(flowSum(config(), twoLines, mounting, null, null, null).lines[0]!.label).toBe('4 Felgen')
    })

    it('keeps four alike as one line', () => {
        const priced = card({ brands: ['Bridgestone'], name: 'Potenza', set: '600,00 €', sides: [{ axle: null, line: null, size: '245/45 R19 100Y', facts: '', eu: null }] })

        expect(flowSum(config(), priced, mounting, null, null, null).lines.slice(0, 2).map((l) => l.label)).toEqual(['4 Felgen', '4 Reifen Bridgestone Potenza'])
    })
})

describe('the extras', () => {
    const tpms = { applicable: true, quantity: 4, available: true, makeLabel: 'BMW', unitPriceCents: 4_900, unitPrice: '49,00 €', line: '4 × 49,00 €', choice: 'ja', totalCents: 0, total: '0,00 €', yesTotal: '196,00 €', yesTotalCents: 19_600, notice: null } as KomplettradOptionsProp['tpms']

    it('starts with nothing chosen for the customer: no paid extra, no answer', () => {
        expect(initialExtras()).toEqual({ colourId: null, rdks: null })
    })

    it('waits for the answer on the sensors, Mit or Ohne alike, and only where there is a question', () => {
        expect(extrasAnswered(tpms, null)).toBe(false)
        expect(extrasAnswered(tpms, 'ja')).toBe(true)
        expect(extrasAnswered(tpms, 'nein')).toBe(true)
        expect(extrasAnswered(null, null)).toBe(true)
    })

    it('waits for the weights’ colour too where none comes free: the basket would refuse only after the customer got there', () => {
        const paid = (id: number, isDefault = false) => ({ id, name: 'Schwarz', swatchHex: null, surchargeCents: 500, surcharge: '5,00 €', isDefault })
        const free = { id: 3, name: 'Silber', swatchHex: null, surchargeCents: 0, surcharge: '0,00 €', isDefault: true }

        expect(extrasHint(tpms, 'nein', [paid(1, true), paid(2)])).toBe('Wähl zuerst eine Farbe für die Wuchtgewichte.')
        expect(extrasHint(tpms, null, [paid(1, true), paid(2)])).toBe('Wähl zuerst eine Farbe für die Wuchtgewichte und sag uns, ob du RDKS-Sensoren brauchst.')
        expect(extrasHint(tpms, null, [free, paid(2)])).toBe('Sag uns zuerst, ob du RDKS-Sensoren brauchst.')
        expect(extrasAnswered(tpms, 'nein', [paid(1, true), paid(2)], 2)).toBe(true)
        expect(extrasAnswered(tpms, 'nein', [free, paid(2)])).toBe(true)
        // Without a colour marked, the first in the admin's order is the standard one, as on the server.
        expect(freeStandardColour([{ ...free, isDefault: false }, paid(2)])?.id).toBe(3)
        expect(freeStandardColour([paid(2), { ...free, isDefault: false }])).toBeNull()
    })

    it('adds up the lines to what the basket will charge: the set’s own figure in the colour, plus the sensors where asked for', () => {
        const priced = card({ brands: ['Bridgestone'], name: 'Potenza', set: '600,00 €', forFourCents: 386_000, sides: [{ axle: null, line: null, size: '245/45 R19 100Y', facts: '', eu: null }], prices: [{ colourId: 2, forFourCents: 388_000, forFour: '3.880,00 €' }] })
        const free = { id: 1, name: 'Silber', swatchHex: null, surchargeCents: 0, surcharge: '0,00 €', isDefault: true }
        const paid = { id: 2, name: 'Schwarz', swatchHex: null, surchargeCents: 500, surcharge: '5,00 €', surchargeForFour: '20,00 €', isDefault: false }
        const mounting = { each: '25,00 €', total: '100,00 €' }

        const plain = flowSum(config(), priced, mounting, free, tpms, 'nein')

        expect(plain.lines.map((l) => [l.label, l.price])).toEqual([
            ['4 Felgen', '3.200,00 €'],
            ['4 Reifen Bridgestone Potenza', '600,00 €'],
            ['Montage und Auswuchten', '100,00 €'],
            ['Wuchtgewichte Silber', 'ohne Aufpreis'],
            ['RDKS-Sensoren', '–'],
            // Without sensors the standard valves come with the set, as the basket says (D-443).
            ['Ventile (inklusive)', formatMoney(0)],
        ])
        expect(plain.totalCents).toBe(386_000)
        expect(plain.open).toBe(false)

        const extras = flowSum(config(), priced, mounting, paid, tpms, 'ja')

        // With sensors no valve row: the sensor carries the valve (D-443).
        expect(extras.lines.map((l) => [l.label, l.price]).slice(3)).toEqual([['Wuchtgewichte Schwarz', '20,00 €'], ['RDKS-Sensoren', '196,00 €']])
        expect(extras.totalCents).toBe(388_000 + 19_600)
    })

    it('says a fee nobody has named, and leaves no figure for it', () => {
        const sum = flowSum(config(), card({ sides: [] }), null, null, null, null)

        expect(sum.open).toBe(true)
        expect(sum.lines.find((l) => l.label === 'Montage und Auswuchten')).toMatchObject({ price: '–', detail: 'Der Preis dafür steht noch nicht fest.' })
    })

    it('adds no sensors where none can be priced, whatever was answered', () => {
        const none = { ...tpms, available: false, yesTotal: null, yesTotalCents: null }
        const sum = flowSum(config(), card({ forFourCents: 100 }), null, null, none, 'ja')

        expect(sum.lines.some((l) => l.label === 'RDKS-Sensoren')).toBe(false)
        expect(sum.totalCents).toBe(100)
    })

    it('picks the set’s price in the colour chosen, and the standard colour’s without one', () => {
        const priced = card({ forFourCents: 1, forFour: 'a', prices: [{ colourId: 2, forFourCents: 2, forFour: 'b' }] })

        expect(priceWith(priced, 2)).toMatchObject({ forFourCents: 2, forFour: 'b' })
        expect(priceWith(priced, null)).toMatchObject({ forFourCents: 1, forFour: 'a' })
    })
})
