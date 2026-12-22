import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'
import type { KomplettradOptionsProp, KomplettradTyreProp, MischbereifungPairProp, ProduktConfig, StepRowProp, StepTyreProp, TyreStepProp } from '../../types/pages'
import { stableHtml } from '../../texts/stableHtml'

/*
 * The Komplettrad's steps as a customer walks them (the Gutachten rework §9, the client's change of 05.11.2026): only the tyres the
 * server sent, nothing chosen for the customer, the sensors answered before the basket, and what goes into the basket is what was
 * chosen. The browser's own part stands in e2e/komplettrad.spec.ts.
 */

const post = vi.fn()
const pushed = vi.hoisted(() => [] as { url: string; props?: (c: Record<string, unknown>) => Record<string, unknown> }[])
const car = vi.hoisted(() => ({ id: 5 }))
const visited = vi.hoisted(() => [] as string[])
/* The tyre step asks the server for its rows (D-532): the address asked for, and the page on screen that a visit's props update. */
const asked = vi.hoisted(() => [] as URL[])
const live = vi.hoisted(() => ({ page: null as null | { props: () => Record<string, unknown>; setProps: (p: Record<string, unknown>) => Promise<void> } }))
let forms: Record<string, unknown>[] = []

vi.mock('@inertiajs/vue3', () => ({
    Head: defineComponent({ setup: () => () => null }),
    Link: defineComponent({
        props: { href: { type: String, required: true } },
        setup: (props, { slots }) => () => h('a', { href: props.href }, slots.default?.()),
    }),
    router: {
        // As Inertia does: the address changes, and a visit's props become the page's.
        push: (visit: { url: string; props?: (c: Record<string, unknown>) => Record<string, unknown> }) => {
            pushed.push(visit)
            window.history.replaceState(null, '', visit.url)
            void (visit.props && live.page?.setProps(visit.props(live.page.props())))
        },
        replace: (visit: { url: string; props?: (c: Record<string, unknown>) => Record<string, unknown> }) => {
            pushed.push(visit)
            window.history.replaceState(null, '', visit.url)
            void (visit.props && live.page?.setProps(visit.props(live.page.props())))
        },
        get: (url: string, _data: unknown, options: { onFinish?: () => void } = {}) => {
            asked.push(new URL(url, 'http://shop.test'))
            window.history.replaceState(null, '', url)
            options.onFinish?.()
        },
        visit: (url: string) => visited.push(url),
    },
    usePage: () => ({ url: '/komplettraeder?groesse=11', props: { vehicle: { id: car.id, short: 'BMW X3', label: 'BMW X3 2.0d' }, contact: { email: 'x', phone: null, phoneIntl: null, whatsapp: null, hours: '' } } }),
    useForm: <T extends object>(data: T) => {
        const form = reactive({ ...data, errors: {} as Record<string, string>, processing: false, post: (...args: unknown[]) => post(...args), clearErrors: () => { form.errors = {} } })

        forms.push(form)

        return form
    },
}))

const { default: Flow } = await import('./Index.vue')

function tyre(over: Partial<KomplettradTyreProp> = {}): KomplettradTyreProp {
    return {
        id: 7, brandName: 'Bridgestone', name: 'Potenza Sport', season: 'sommer', seasonLabel: 'Sommerreifen', sizeLabel: '245/45 R19 100Y', tyrePriceCents: 15_000, tyrePrice: '150,00 €',
        tyreSetCents: 60_000, tyreSet: '600,00 €', facts: 'Lastindex 100: bis 800 kg je Reifen · Y: bis 300 km/h', perWheelCents: 96_500, perWheel: '965,00 €', forFourCents: 386_000, forFour: '3.860,00 €',
        prices: [{ colourId: 1, perWheel: '965,00 €', forFourCents: 386_000, forFour: '3.860,00 €' }, { colourId: 2, perWheel: '970,00 €', forFourCents: 388_000, forFour: '3.880,00 €' }],
        label: { fuel: 'B', wetGrip: 'A', noiseDb: 71, noiseClass: 'B', snowGrip: false, iceGrip: false, eprelId: '381090' } as never,
        isDemo: false,
        ...over,
    }
}

/* A tyre of the step's rows at the server's figures for its row (D-532): four alike unless the row is an axle's. */
function stepTyre(over: Partial<StepTyreProp> = {}): StepTyreProp {
    return {
        id: 7, brandName: 'Bridgestone', name: 'Potenza Sport', season: 'sommer', seasonLabel: 'Sommerreifen', sizeLabel: '245/45 R19 100Y', facts: 'Lastindex 100: bis 800 kg je Reifen · Y: bis 300 km/h',
        count: 4, tyrePrice: '150,00 €', tyresCents: 60_000, tyres: '600,00 €', perWheel: '965,00 €', wheelsCents: 386_000, wheels: '3.860,00 €', priceOpen: false,
        prices: [{ colourId: 1, wheelsCents: 386_000, wheels: '3.860,00 €' }, { colourId: 2, wheelsCents: 388_000, wheels: '3.880,00 €' }],
        label: { fuel: 'B', wetGrip: 'A', noiseDb: 71, noiseClass: 'B', snowGrip: false, iceGrip: false, eprelId: '381090' } as never,
        isDemo: false, match: null, answer: null,
        ...over,
    }
}

/* A tyre for one axle: two of it, the key the server gives the maker's tyres that go together. */
const axleTyre = (id: number, sizeLabel: string, over: Partial<StepTyreProp> = {}): StepTyreProp =>
    stepTyre({ id, sizeLabel, count: 2, tyrePrice: '140,00 €', tyresCents: 28_000, tyres: '280,00 €', perWheel: '950,00 €', wheelsCents: 190_000, wheels: '1.900,00 €', prices: [{ colourId: 1, wheelsCents: 190_000, wheels: '1.900,00 €' }, { colourId: 2, wheelsCents: 192_000, wheels: '1.920,00 €' }], match: 'sommer|bridgestone', ...over })

const TITLES = { alle: 'Vorder- und Hinterachse', vorne: 'Vorderachse', hinten: 'Hinterachse' } as const

function row(axle: StepRowProp['axle'], tyres: StepTyreProp[], chosen: StepTyreProp | null = null, over: Partial<StepRowProp> = {}): StepRowProp {
    return { axle, title: TITLES[axle], size: axle === 'alle' ? null : (tyres[0]?.sizeLabel.split(' ').slice(0, 2).join(' ') ?? null), answer: null, count: axle === 'alle' ? 4 : 2, tyres, chosen, total: tyres.length, offered: tyres.length, pages: 1, ...over }
}

function step(rows: StepRowProp[], over: Partial<TyreStepProp> = {}): TyreStepProp {
    const mixed = rows.some((r) => r.axle !== 'alle')

    return { modes: { same: !mixed, mixed }, mode: mixed ? 'mixed' : 'same', pair: mixed ? '1' : null, rows, gone: false, filter: { season: null, brands: [], sort: 'preis-auf' }, facets: { seasons: [], brands: [] }, pageSize: 12, photos: {}, ...over }
}

/* Four alike: one row, the tyres the server sent for it. */
const same = (tyres: StepTyreProp[] = [stepTyre()], chosen: StepTyreProp | null = null, over: Partial<TyreStepProp> = {}): TyreStepProp => step([row('alle', tyres, chosen)], over)

function pairOf(over: Partial<MischbereifungPairProp> = {}): MischbereifungPairProp {
    return { key: '1', slug: '1', number: 1, front: '225/35 R19', rear: '255/30 R19', sameSize: false, minSentence: null, noSet: null, tyres: { front: 1, rear: 1 }, from: { forFourCents: 388_000, forFour: '3.880,00 €' }, ...over }
}

/* A combination's step: its front row and its rear row. */
const FRONT = axleTyre(7, '225/35 R19 88Y')
const REAR = axleTyre(8, '255/30 R19 92Y', { tyrePrice: '160,00 €', tyresCents: 32_000, tyres: '320,00 €', perWheel: '990,00 €', wheelsCents: 198_000, wheels: '1.980,00 €', prices: [{ colourId: 1, wheelsCents: 198_000, wheels: '1.980,00 €' }, { colourId: 2, wheelsCents: 200_000, wheels: '2.000,00 €' }] })
const mixed = (fronts: StepTyreProp[] = [FRONT], rears: StepTyreProp[] = [REAR], chosen: [StepTyreProp | null, StepTyreProp | null] = [null, null], over: Partial<TyreStepProp> = {}): TyreStepProp =>
    step([row('vorne', fronts, chosen[0]), row('hinten', rears, chosen[1])], over)
const combinationsConfig = (pairs: MischbereifungPairProp[]): ProduktConfig => config({ komplettrad: { refusal: null, refusalCode: null, minSentence: null, priceOpen: false, quantity: 4, tyres: [], combinations: pairs, perAxle: 2 } })

function config(over: Partial<ProduktConfig> = {}): ProduktConfig {
    return {
        id: 11, finishId: 1, sku: 'X', diameterIn: 19, widthIn: 8.5, etMm: 45, sizeLabel: '8,5J × 19 · ET 45', versionLabel: 'Breite 8,5J · ET 45 · Lochkreis 5 × 112', fullLabel: '8,5J × 19 · ET 45 · 5 × 112 · 66,5 mm',
        boltPattern: '5 × 112', centreBore: '66,5 mm', priceCents: 80_000, price: '800,00 €', priceForFour: '3.200,00 €', inStock: true, kbaNumber: null, weightG: null,
        verdict: { status: 'PERMITTED', label: 'Freigegeben', sellable: true, requiresEntry: false, entryNoteDe: null, conditions: [], reason: null, reasonCode: null, document: null, tyreSizes: [] },
        komplettrad: { refusal: null, refusalCode: null, minSentence: 'Mindestens 100Y.', priceOpen: false, quantity: 4, tyres: [tyre()] },
        mischbereifung: null,
        ...over,
    } as unknown as ProduktConfig
}

const OPTIONS = {
    colours: [
        { id: 1, name: 'Silber', swatchHex: null, surchargeCents: 0, surcharge: '0,00 €', surchargeForFour: '0,00 €', isDefault: true },
        { id: 2, name: 'Schwarz', swatchHex: null, surchargeCents: 500, surcharge: '5,00 €', surchargeForFour: '20,00 €', isDefault: false },
    ],
    tpms: { applicable: true, quantity: 4, available: true, makeLabel: 'BMW', unitPriceCents: 4_900, unitPrice: '49,00 €', line: '4 × 49,00 €', choice: 'ja', totalCents: 0, total: '0,00 €', yesTotal: '196,00 €', yesTotalCents: 19_600, notice: null },
} as unknown as KomplettradOptionsProp

let wrappers: VueWrapper[] = []

function flow(over: Record<string, unknown> = {}): VueWrapper {
    const wrapper = mount(Flow, {
        props: {
            product: { slug: 'motec-mcr4', brandName: 'Motec', modelName: 'MCR4', finishId: 1, finishName: 'Grau', image: null, art: { finish: 'silver', spokes: 5 } },
            config: config(),
            options: OPTIONS,
            achsen: same(),
            checkTexts: {},
            mounting: { each: '25,00 €', total: '100,00 €' },
            schritt: 1,
            inBasket: { wheels: 0, keys: [] },
            ...over,
        } as never,
        attachTo: document.body,
    })

    wrappers.push(wrapper)
    live.page = wrapper as never

    return wrapper
}

beforeEach(() => {
    post.mockReset()
    forms = []
    pushed.length = 0
    asked.length = 0
    window.history.replaceState(null, '', '/komplettraeder?groesse=11')
    car.id = 5
    sessionStorage.clear()
    window.scrollTo = vi.fn() as never
})

afterEach(() => {
    wrappers.forEach((w) => w.unmount())
    wrappers = []
    document.body.innerHTML = ''
})

const button = (wrapper: VueWrapper, name: RegExp) => wrapper.findAll('button').find((b) => name.test(b.text()))!

/* Every row's first tyre that is a choice, then on: what a customer does to reach the extras. */
async function chooseAll(wrapper: VueWrapper): Promise<void> {
    await flushPromises()

    for (const axle of wrapper.findAll('[data-axle-row]')) {
        await axle.find('[data-tyre-card]:not([data-blocked]) input').setValue()
        await flushPromises()
    }
}

async function toExtras(wrapper: VueWrapper): Promise<void> {
    await chooseAll(wrapper)
    await button(wrapper, /Weiter: Extras/).trigger('click')
    await flushPromises()
}

// D-489 (the client's round of 18.11.2026, item 5): no step „Felge“ — the flow opens on the tyres, the rim in one line above them.
describe('step 1, the tyres, with the rim above them', () => {
    it('opens on the tyres with three steps, the rim named in one line, and goes back to the product page', async () => {
        const wrapper = flow({ schritt: null })

        await flushPromises()

        expect(wrapper.find('#kf-tyres-h').exists()).toBe(true)
        expect(wrapper.find('#kf-wheel-h').exists()).toBe(false)
        expect(wrapper.text()).not.toContain('Felge wählen')
        expect(wrapper.find('[data-kf-rim] .kf-rim__spec').text()).toBe('8,5J × 19 · ET 45 · 5 × 112 · 66,5 mm')
        // Back to the rim as it was left, in „Kompletträder“ (D-529).
        expect(wrapper.find('[data-kf-rim] .kf-link').attributes('href')).toBe('/felgen/motec-mcr4?ausfuehrung=1&groesse=11&modus=komplettrad')
        expect(wrapper.findAll('.kf-actions a').find((a) => a.text() === 'Zurück')!.attributes('href')).toBe('/felgen/motec-mcr4?ausfuehrung=1&groesse=11&modus=komplettrad')
    })

    it('names the step in the address by its name', async () => {
        const wrapper = flow()

        await toExtras(wrapper)

        expect(pushed.at(-1)!.url).toContain('schritt=extras')
    })

    it('offers the other dimensions of the rim, sizes and sets, and goes to the one chosen (D-488)', async () => {
        const rimChoices = [
            { label: '8,5J × 19 · ET 45', href: '/komplettraeder?groesse=11', current: true, set: false },
            { label: '9J × 20 · ET 40', href: '/komplettraeder?groesse=12', current: false, set: false },
            { label: 'vorne 8,5J × 19 · ET 45 · hinten 9,5J × 19 · ET 40', href: '/komplettraeder?groesse=11&hinten=13', current: false, set: true },
        ]
        const wrapper = flow({ rimChoices })

        await flushPromises()

        const select = wrapper.find('select#kf-rim')

        expect(select.findAll('option').map((o) => o.text())).toEqual(['8,5J × 19 · ET 45', '9J × 20 · ET 40', 'Satz: vorne 8,5J × 19 · ET 45 · hinten 9,5J × 19 · ET 40'])
        expect((select.element as HTMLSelectElement).value).toBe('/komplettraeder?groesse=11')

        await select.setValue('/komplettraeder?groesse=11&hinten=13')

        expect(visited.at(-1)).toBe('/komplettraeder?groesse=11&hinten=13')

        // One dimension only: no list to choose from, the dimension named.
        expect(flow({ rimChoices: rimChoices.slice(0, 1) }).find('select#kf-rim').exists()).toBe(false)
    })

    it('says why there is no Komplettrad, with a way on, and goes no further @kunde-25', async () => {
        const wrapper = flow({ schritt: 2, config: config({ komplettrad: { refusal: 'Zuerst dein Fahrzeug.', refusalCode: 'NO_VEHICLE', minSentence: null, priceOpen: false, quantity: 4, tyres: [] } }) })

        await flushPromises()

        expect(wrapper.find('#kf-tyres-h').exists()).toBe(true)
        expect(wrapper.find('.kr-refusal').text()).toContain('Zuerst dein Fahrzeug.')
        expect(wrapper.find('.kr-refusal a[href="/felgen-suchen"]').text()).toBe('Fahrzeug wählen')
        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeDefined()
    })
})

describe('step 2, the tyres', () => {
    it('lists only the tyres the server sent, in its order, with what a card owes: size, label, set and tyre price, availability @kunde-18', async () => {
        const wrapper = flow({ achsen: same([stepTyre({ id: 8, name: 'Turanza', tyresCents: 50_000, tyres: '500,00 €' }), stepTyre()]) })

        await flushPromises()

        const cards = wrapper.findAll('[data-tyre-card]')

        expect(cards).toHaveLength(2)
        // D-481: the client's review of 19.11.2026 struck the minimum sentence; whatever the server sends, it is not printed.
        expect(wrapper.text()).not.toContain('Mindestens 100Y.')
        // The server's order: it sorts (D-532).
        expect(cards[0]!.text()).toContain('Turanza')

        const potenza = cards[1]!.text()

        expect(potenza).toContain('Bridgestone')
        expect(potenza).toContain('Sommer')
        expect(potenza).toContain('245/45 R19 100Y')
        expect(potenza).toContain('Kraftstoff B')
        expect(potenza).toContain('Nässe A')
        expect(potenza).toContain('600,00 €')
        expect(potenza).toContain('150,00 € je Reifen')
        expect(potenza).toContain('Verfügbar')
        expect(potenza).toContain('Auswählen')
        expect(wrapper.find('[data-axle-row="alle"] [role="radiogroup"]').attributes('aria-labelledby')).toBe('kf-axle-alle-h')
    })

    // „Mit Abnahme und Eintragung“ would be false beside a paper that frees the papers: the card says the verdict's own line.
    it('says what a size asks in the papers’ own words: the Eintragung, or the Abnahme alone where the document frees the papers', async () => {
        const answer = { combination: [], sizes: [], chosen: '245/45 R19', entry: true }
        const tyres = [stepTyre({ answer }), stepTyre({ id: 8, answer: { ...answer, entry: false } })]
        const entry = flow({ achsen: same(tyres) })

        await flushPromises()

        expect(entry.find('[data-tyre-card="alle:7"] .tc__entry').text()).toBe('Eintragung in die Fahrzeugpapiere erforderlich.')
        expect(entry.find('[data-tyre-card="alle:8"] .tc__entry').exists()).toBe(false)

        const strict = config()
        const exempt = flow({ achsen: same(tyres), config: { ...strict, verdict: { ...strict.verdict!, papersExempt: true } } })

        await flushPromises()

        expect(exempt.find('[data-tyre-card="alle:7"] .tc__entry').text()).toContain('Abnahme durch einen Prüfer erforderlich')
        expect(exempt.find('[data-tyre-card="alle:7"] .tc__entry').text()).not.toContain('Eintragung')
    })

    it('chooses nothing for the customer, and the next step waits for a tyre — the one chosen goes into the address', async () => {
        const wrapper = flow()

        await flushPromises()

        expect(wrapper.find('.tc--on').exists()).toBe(false)
        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeDefined()
        expect(wrapper.find('.kf-pick').text()).toBe('Wähl zuerst einen Reifen.')

        await wrapper.find('[data-tyre-card] input').setValue()
        await flushPromises()

        expect(new URL(pushed.at(-1)!.url, 'http://shop.test').searchParams.get('reifen')).toBe('7')
        expect(wrapper.find('.tc--on').exists()).toBe(true)
        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeUndefined()
        expect(wrapper.find('.kf-pick').text()).toContain('Bridgestone Potenza Sport')
        // Nothing asked of the server for a tyre chosen: the rows hold all the next steps need.
        expect(asked).toHaveLength(0)
    })

    it('draws a neutral outline without a photograph, and the model’s photo with one: never another tyre’s', async () => {
        const without = flow()

        await flushPromises()

        expect(without.find('.tc__picture .tyre-silhouette').exists()).toBe(true)
        expect(without.find('.tc__picture picture, .tc__picture img').exists()).toBe(false)

        const manifest = { name: 'eins', base: '/x/eins', width: 800, height: 800, widths: [800], placeholder: '', fallback: 'jpg', formats: [], alt: 'Potenza, Seite' }
        const withPhoto = flow({ achsen: same([stepTyre()], null, { photos: { 7: [manifest] } }) })

        await flushPromises()

        expect(withPhoto.find('.tc__picture .tyre-silhouette').exists()).toBe(false)
        expect(withPhoto.find('.tc__picture img').exists()).toBe(true)
    })

    it('asks the server for the filters, the order and the next tyres, each in the address, the rows starting again at their first page', async () => {
        const tyres = Array.from({ length: 12 }, (_, i) => stepTyre({ id: 100 + i, name: `Modell ${i}` }))
        const facets = { seasons: [{ value: 'sommer', label: 'Sommerreifen', available: true }, { value: 'winter', label: 'Winterreifen', available: true }], brands: ['Apollo', 'Bridgestone'] }
        const wrapper = flow({ achsen: step([row('alle', tyres, null, { total: 30, offered: 30 })], { facets }) })

        await flushPromises()

        expect(wrapper.findAll('[data-tyre-card]')).toHaveLength(12)
        expect(wrapper.find('.ar__count').text()).toBe('30 Reifen')

        await button(wrapper, /Weitere 12 Reifen/).trigger('click')
        expect(asked.at(-1)!.searchParams.get('seite')).toBe('2')

        await button(wrapper, /^Winterreifen$/).trigger('click')
        expect(asked.at(-1)!.searchParams.get('saison')).toBe('winter')
        expect(asked.at(-1)!.searchParams.has('seite')).toBe(false)

        await button(wrapper, /^Apollo$/).trigger('click')
        expect(asked.at(-1)!.searchParams.get('marke')).toBe('Apollo')

        await wrapper.find('.kf-sort__select').setValue('preis-ab')
        expect(asked.at(-1)!.searchParams.get('sortierung')).toBe('preis-ab')

        // What the server sends back is what stands: the filters pressed, the count of the tyres they leave.
        await wrapper.setProps({ achsen: step([row('alle', tyres.slice(0, 2), null, { total: 2, offered: 30 })], { facets, filter: { season: 'winter', brands: [], sort: 'preis-ab' } }) })

        expect(button(wrapper, /^Winterreifen$/).attributes('aria-checked')).toBe('true')
        expect(wrapper.find('.ar__count').text()).toBe('2 von 30 Reifen passen zu deinen Filtern')
        expect((wrapper.find('.kf-sort__select').element as HTMLSelectElement).value).toBe('preis-ab')
    })

    it('takes one season for the whole set, never none and never two, and lets the tyres of another season go (D-545)', async () => {
        const facets = { seasons: [{ value: 'sommer', label: 'Sommerreifen', available: true }, { value: 'winter', label: 'Winterreifen', available: true }, { value: 'ganzjahres', label: 'Ganzjahresreifen', available: false }], brands: [] }
        const wrapper = flow({ achsen: same([stepTyre()], stepTyre(), { facets, filter: { season: 'sommer', brands: [], sort: 'preis-auf' } }) })

        await flushPromises()

        expect(wrapper.find('[aria-label="Saison"]').attributes('role')).toBe('radiogroup')
        expect(button(wrapper, /^Sommerreifen$/).attributes('aria-checked')).toBe('true')
        expect(button(wrapper, /^Winterreifen$/).attributes('aria-checked')).toBe('false')
        // A season one axle cannot have is shown, and cannot be chosen.
        expect(button(wrapper, /^Ganzjahresreifen$/).attributes('disabled')).toBeDefined()
        // The season chosen is no filter to count or to switch off.
        expect(wrapper.find('.kf-filters__toggle').text()).toBe('Filter')

        const before = asked.length

        await button(wrapper, /^Sommerreifen$/).trigger('click')
        expect(asked).toHaveLength(before)

        await button(wrapper, /^Winterreifen$/).trigger('click')
        expect(asked.at(-1)!.searchParams.get('saison')).toBe('winter')
        expect(asked.at(-1)!.searchParams.has('reifen')).toBe(false)
    })

    it('keeps the tyre chosen in its row wherever the page of the list stands', async () => {
        const chosen = stepTyre({ id: 99, name: 'Weit hinten' })
        const wrapper = flow({ achsen: same([stepTyre()], chosen) })

        await flushPromises()

        expect(wrapper.findAll('[data-tyre-card]').map((c) => c.attributes('data-tyre-card'))).toEqual(['alle:99', 'alle:7'])
        expect(wrapper.find('[data-tyre-card="alle:99"]').classes()).toContain('tc--on')
    })

    it('offers the two ways where the paper allows both, and asks the server for the other', async () => {
        const mischbereifung = { refusal: null, refusalCode: null, perAxle: 2, rules: 'Nur ein Hersteller je Achse.', sourcePage: 12, rulesPage: 13, priceOpen: false, pairs: [pairOf()] }
        const wrapper = flow({ config: config({ mischbereifung }), achsen: same([stepTyre()], null, { modes: { same: true, mixed: true } }) })

        await flushPromises()

        expect((wrapper.find('input[name="kf-mode"][value="same"]').element as HTMLInputElement).checked).toBe(true)

        await wrapper.find('input[name="kf-mode"][value="mixed"]').setValue()

        expect(asked.at(-1)!.searchParams.get('bereifung')).toBe('verschieden')
    })

    // The client's lists, Storefront 2.1 item 4 (D-532): a row per axle, never every front with every rear.
    it('shows a row per axle, waits for both, and says each axle and what the two come to @kunde-20', async () => {
        const mischbereifung = { refusal: null, refusalCode: null, perAxle: 2, rules: 'Nur ein Hersteller je Achse.', sourcePage: 12, rulesPage: 13, priceOpen: false, pairs: [pairOf()] }
        const wrapper = flow({ config: config({ mischbereifung }), achsen: { ...mixed(), modes: { same: true, mixed: true } } })

        await flushPromises()

        expect(wrapper.findAll('[data-axle-row]').map((r) => r.attributes('data-axle-row'))).toEqual(['vorne', 'hinten'])
        expect(wrapper.find('[data-axle-row="vorne"] h3').text()).toBe('Vorderachse 225/35 R19')
        expect(wrapper.find('[data-axle-row="hinten"] input').attributes('name')).toBe('kf-tyre-hinten')
        expect(wrapper.find('.kf-pick').text()).toBe('Wähl für jede Achse einen Reifen.')

        await wrapper.find('[data-axle-row="vorne"] [data-tyre-card] input').setValue()
        await flushPromises()

        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeDefined()
        expect(wrapper.find('.kf-pick').text()).toBe('Wähl noch einen Reifen für die Hinterachse.')

        await wrapper.find('[data-axle-row="hinten"] [data-tyre-card] input').setValue()
        await flushPromises()

        const address = new URL(pushed.at(-1)!.url, 'http://shop.test').searchParams

        expect([address.get('reifen_vorne'), address.get('reifen_hinten')]).toEqual(['7', '8'])
        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeUndefined()

        const sum = wrapper.find('[data-step-summary]').text().replace(/[\u00A0\u202F]/g, ' ')

        expect(sum).toContain('Vorderachse')
        expect(sum).toContain('2 × 140,00 €')
        expect(sum).toContain('2 × 160,00 €')
        expect(sum).toContain('600,00 €')
        expect(sum).toContain('3.880,00 €')
        expect(wrapper.text()).not.toContain('Vorne 88Y, hinten 92Y.')
        expect(wrapper.find('.kf-rules').text()).toContain('Nur ein Hersteller je Achse.')
        expect(wrapper.find('.kf-rules').text()).toContain('Seite\u00A013')
    })

    it('greys out a rear tyre that does not go with the front one, says why, and takes the rear back where the front changes', async () => {
        const other = axleTyre(9, '255/30 R19 92Y', { brandName: 'Continental', name: 'Sport', match: 'sommer|continental' })
        const front2 = axleTyre(10, '225/35 R19 88Y', { brandName: 'Continental', name: 'Sport', match: 'sommer|continental' })
        const wrapper = flow({ config: combinationsConfig([pairOf()]), achsen: mixed([FRONT, front2], [REAR, other], [FRONT, REAR]) })

        await flushPromises()

        const blocked = wrapper.find('[data-axle-row="hinten"] [data-tyre-card="hinten:9"]')

        expect(blocked.attributes('data-blocked')).toBe('')
        expect(blocked.find('input').attributes('disabled')).toBeDefined()
        expect(blocked.text()).toContain('Anderer Hersteller als vorne')

        await wrapper.find('[data-tyre-card="vorne:10"] input').setValue()
        await flushPromises()

        const address = new URL(pushed.at(-1)!.url, 'http://shop.test').searchParams

        expect(address.get('reifen_vorne')).toBe('10')
        expect(address.has('reifen_hinten')).toBe(false)
        expect(wrapper.find('[data-axle-row="hinten"] .tc--on').exists()).toBe(false)
        expect(wrapper.find('[data-tyre-card="hinten:8"]').attributes('data-blocked')).toBe('')
        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeDefined()
    })

    it('keeps the filters out of the way of a reset: the focus lands on the rows', async () => {
        const facets = { seasons: [], brands: ['Apollo', 'Bridgestone'] }
        const wrapper = flow({ achsen: step([row('alle', [], null, { total: 0, offered: 4 })], { facets, filter: { season: 'sommer', brands: ['Apollo'], sort: 'preis-auf' } }) })

        await flushPromises()

        expect(wrapper.find('.ar__empty').text()).toBe('Für diese Achse passt kein Reifen zu deinen Filtern.')

        await button(wrapper, /Filter zurücksetzen/).trigger('click')
        await flushPromises()

        expect(asked.at(-1)!.searchParams.has('marke')).toBe(false)
        expect(document.activeElement?.id).toBe('kf-rows')
    })

    it('keeps the filters one press away on a phone, says how many are on, and offers no such press where there is nothing to filter', async () => {
        const facets = { seasons: [{ value: 'sommer', label: 'Sommerreifen', available: true }, { value: 'winter', label: 'Winterreifen', available: true }], brands: ['Apollo', 'Bridgestone'] }
        const wrapper = flow({ achsen: same([stepTyre()], null, { facets, filter: { season: 'sommer', brands: ['Apollo'], sort: 'preis-auf' } }) })

        await flushPromises()

        const toggle = wrapper.find('.kf-filters__toggle')

        expect(toggle.attributes('aria-expanded')).toBe('false')
        expect(wrapper.find('#kf-filters').classes()).not.toContain('kf-filters--open')
        // What the button folds away on a phone are the filters, never the order (D-539).
        expect(wrapper.find('#kf-filters .kf-filter').exists()).toBe(true)
        expect(wrapper.find('#kf-filters .kf-sort__select').exists()).toBe(false)
        expect(wrapper.find('.kf-sort__select').exists()).toBe(true)

        await toggle.trigger('click')

        expect(toggle.attributes('aria-expanded')).toBe('true')
        expect(wrapper.find('#kf-filters').classes()).toContain('kf-filters--open')
        expect(toggle.text()).toBe('Filter (1)')

        const one = flow()

        await flushPromises()

        // One maker, one season: no button — and so nothing folded away the order could hide in (D-539: at 390 it was unreachable).
        expect(one.find('.kf-filters__toggle').exists()).toBe(false)
        expect(one.find('#kf-filters').exists()).toBe(false)
        expect(one.find('.kf-sort__select').exists()).toBe(true)
    })

    it('offers the Gutachten’s combinations as tiles, and as a list where there are too many for tiles to stay short of the tyres', async () => {
        const pairsOf = (n: number) => Array.from({ length: n }, (_, i) => pairOf({ key: String(i + 1), slug: `p${i + 1}`, number: i + 1, front: `22${i}/35 R19`, rear: `25${i}/30 R19`, minSentence: `Mindestens für Nr. ${i + 1}.` }))
        const tiles = flow({ config: combinationsConfig(pairsOf(3)), achsen: mixed([FRONT], [REAR], [null, null], { pair: 'p1' }) })

        await flushPromises()

        const radios = tiles.findAll('input[name="kf-pair"]')

        expect(radios).toHaveLength(3)
        // The sizes tell two tiles apart: one front with two rears carries one number twice.
        expect(tiles.find('.kf-pair .kf-opt__name').text()).toBe('vorne 220/35 R19 · hinten 250/30 R19')
        expect(tiles.find('.kf-pair .kf-opt__sub').text()).toBe('Kombination Nr.\u00A01')

        await radios[1]!.setValue()

        // Another combination: its rows from the server, no tyre of the last one chosen.
        expect(asked.at(-1)!.searchParams.get('kombination')).toBe('p2')
        expect(asked.at(-1)!.searchParams.has('reifen_vorne')).toBe(false)
        expect(tiles.text()).not.toContain('Mindestens für Nr. 2.')

        const many = flow({ config: combinationsConfig(pairsOf(9)), achsen: mixed([FRONT], [REAR], [null, null], { pair: 'p1' }) })

        await flushPromises()

        expect(many.findAll('input[name="kf-pair"]')).toHaveLength(0)

        const list = many.find('select#kf-pair')

        expect(list.findAll('option')).toHaveLength(9)

        await list.setValue('p7')

        expect(asked.at(-1)!.searchParams.get('kombination')).toBe('p7')
        expect(many.text()).not.toContain('Mindestens für Nr. 7.')
    })

    it('opens everything about a tyre without choosing it, and chooses it from there', async () => {
        const wrapper = flow()

        await flushPromises()
        await wrapper.find('.tc__details').trigger('click')
        await flushPromises()

        const dialog = document.querySelector('[role="dialog"]')!

        expect(dialog.textContent).toContain('Lastindex 100: bis 800 kg je Reifen · Y: bis 300 km/h')
        expect(dialog.textContent).toContain('600,00 €')
        expect(wrapper.find('.tc--on').exists()).toBe(false)

        ;[...dialog.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Auswählen')!.click()
        await flushPromises()

        expect(wrapper.find('.tc--on').exists()).toBe(true)

        // Chosen: nothing left to press but the way out, never a primary „Ausgewählt“ that only closes.
        await wrapper.find('.tc__details').trigger('click')
        await flushPromises()

        const again = [...document.querySelectorAll('[role="dialog"] .dialog__actions button')].map((b) => b.textContent?.trim())

        expect(again).toEqual(['Schließen'])
    })
})

describe('step 3, the extras', () => {
    it('preselects nothing, even where this visitor answered for the make before, and the basket waits for the answer @kunde-15', async () => {
        const wrapper = flow()

        await toExtras(wrapper)

        expect(wrapper.find('#kf-extras-h').exists()).toBe(true)
        expect(wrapper.findAll('input[name="kf-rdks"]').map((i) => (i.element as HTMLInputElement).checked)).toEqual([false, false])
        expect(wrapper.findAll('input[name="kf-weights"]').map((i) => (i.element as HTMLInputElement).checked)).toEqual([false, false])
        expect(button(wrapper, /Weiter: Warenkorb/).attributes('disabled')).toBeDefined()
        expect(wrapper.find('#kf-rdks-hint').text()).toBe('Sag uns zuerst, ob du RDKS-Sensoren brauchst.')
        // Deferred to the checkout no more: the client's change of 05.11.2026.
        expect(wrapper.text()).not.toContain('Noch nicht beantwortet')
        expect(wrapper.text()).not.toContain('an der Kasse')

        await wrapper.find('input[name="kf-rdks"][value="nein"]').setValue()

        expect(button(wrapper, /Weiter: Warenkorb/).attributes('disabled')).toBeUndefined()
        expect(wrapper.find('#kf-rdks-hint').exists()).toBe(false)
    })

    it('marks the colour chosen as every tile of the shop is: with its check, the row not moving', async () => {
        const wrapper = flow()

        await toExtras(wrapper)
        await wrapper.find('input[name="kf-weights"][value="2"]').setValue()

        expect(wrapper.findAll('.kf-swatch__check')).toHaveLength(2)
        expect(wrapper.findAll('.kf-swatch--on .kf-swatch__check')).toHaveLength(1)
    })

    it('says which colour comes where none is chosen, and the sensors’ price on a line of its own', async () => {
        const wrapper = flow()

        await toExtras(wrapper)

        expect(wrapper.find('[data-weights]').text()).toContain('Ohne Wahl setzen wir Silber ein.')
        expect(wrapper.find('.kf-opt__price').text()).toContain('+ 196,00 €')
        expect(wrapper.find('.kf-opt__price').text()).toContain('4 × 49,00 €')
    })

    it('asks for an answer also where no sensor can be priced: Ohne is the answer there, with the way to ask', async () => {
        const options = { ...OPTIONS, tpms: { ...OPTIONS.tpms, available: false, yesTotal: null, yesTotalCents: null, notice: 'Für BMW haben wir noch keinen Preis.' } }
        const wrapper = flow({ options })

        await toExtras(wrapper)

        expect(wrapper.findAll('input[name="kf-rdks"]').map((i) => (i.element as HTMLInputElement).value)).toEqual(['nein'])
        expect(wrapper.find('[data-rdks]').text()).toContain('Für BMW haben wir noch keinen Preis.')
        expect(button(wrapper, /Weiter: Warenkorb/).attributes('disabled')).toBeDefined()
    })
})

/* The interaction review of Phase 4: what moves under a step, and what a set in the basket means for the next. */
describe('what moves under a step', () => {
    const reached = async (over: Record<string, unknown> = {}): Promise<VueWrapper> => {
        const wrapper = flow(over)

        await toExtras(wrapper)
        await wrapper.find('input[name="kf-rdks"][value="ja"]').setValue()

        return wrapper
    }

    it('binds what was chosen to the car: another car starts clean, and nothing paid stands chosen for it', async () => {
        const first = await reached()

        first.unmount()
        wrappers = []
        car.id = 6

        const other = flow({ schritt: 2 })

        await flushPromises()

        expect(other.find('#kf-tyres-h').exists()).toBe(true)
        expect(other.find('.tc--on').exists()).toBe(false)
        expect((other.vm as unknown as { rdks: string | null }).rdks).toBeNull()
        other.unmount()
        wrappers = []

        // The first car's answer is still its own; the tyre comes from the address.
        car.id = 5

        const again = flow({ schritt: 2, achsen: same([stepTyre()], stepTyre()) })

        await flushPromises()

        expect((again.find('input[name="kf-rdks"][value="ja"]').element as HTMLInputElement).checked).toBe(true)
    })

    it('starts afresh once the set is in the basket: nothing paid carries over to the next pass', async () => {
        const wrapper = await reached()

        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()
        await wrapper.find('.kf-add').trigger('click')
        ;(post.mock.calls[0]?.[1] as { onSuccess: () => void }).onSuccess()
        wrapper.unmount()
        wrappers = []

        const next = flow({ schritt: 2 })

        await flushPromises()

        expect(next.find('#kf-tyres-h').exists()).toBe(true)
        expect(next.find('.tc--on').exists()).toBe(false)
    })

    it('falls back to the reason where the car goes, whichever step is on screen', async () => {
        const wrapper = await reached()

        await wrapper.setProps({ config: config({ komplettrad: { refusal: 'Zuerst dein Fahrzeug.', refusalCode: 'NO_VEHICLE', minSentence: null, priceOpen: false, quantity: 4, tyres: [] } }) })
        await flushPromises()

        expect(wrapper.find('#kf-tyres-h').exists()).toBe(true)
        expect(wrapper.find('.kr-refusal').text()).toContain('Zuerst dein Fahrzeug.')
    })

    it('says a tyre has gone from the shelf, and asks for another: never a bare „Noch kein Reifen gewählt“', async () => {
        const wrapper = await reached()

        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()
        // The server no longer offers the tyre the address names (D-532).
        await wrapper.setProps({ achsen: same([stepTyre({ id: 8, name: 'Turanza' })], null, { gone: true }) })
        await flushPromises()

        expect(wrapper.find('#kf-tyres-h').exists()).toBe(true)
        expect(wrapper.find('[data-tyre-gone]').text()).toBe('Der gewählte Reifen ist gerade nicht mehr verfügbar. Wähl bitte einen anderen.')

        await wrapper.find('[data-tyre-card] input').setValue()
        await flushPromises()

        expect(wrapper.find('[data-tyre-gone]').exists()).toBe(false)
    })

    it('shows a refusal of the add wherever the step falls back to', async () => {
        const wrapper = await reached()

        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()
        ;(forms[0]!.errors as Record<string, string>).wheelConfigId = 'Diese Felge ist zurzeit nicht verfügbar.'
        await wrapper.setProps({ config: config({ inStock: false }) })
        await flushPromises()

        expect(wrapper.find('#kf-tyres-h').exists()).toBe(true)
        expect(wrapper.find('[role="alert"]').text()).toContain('Diese Felge ist zurzeit nicht verfügbar.')
    })

    it('asks again where the price of the sensors or the colour has gone: the answer does not stay chosen unseen', async () => {
        const wrapper = await reached()

        await wrapper.find('input[name="kf-weights"][value="2"]').setValue()
        await wrapper.setProps({ options: { colours: [OPTIONS.colours[0]], tpms: { ...OPTIONS.tpms, available: false, yesTotal: null, yesTotalCents: null, notice: 'Kein Preis.' } } })
        await flushPromises()

        expect(wrapper.find('input[name="kf-rdks"][value="ja"]').exists()).toBe(false)
        expect(button(wrapper, /Weiter: Warenkorb/).attributes('disabled')).toBeDefined()
        expect(wrapper.find('#kf-rdks-hint').text()).toBe('Sag uns zuerst, ob du RDKS-Sensoren brauchst.')
    })

    it('takes the tyre back where another combination or Bereifung is pressed: the card chosen is no longer on the page', async () => {
        const pairs = [pairOf(), pairOf({ key: '2', slug: '2', number: 2, rear: '245/30 R19' })]
        const wrapper = flow({ config: combinationsConfig(pairs), achsen: mixed() })

        await chooseAll(wrapper)

        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeUndefined()

        await wrapper.findAll('input[name="kf-pair"]')[1]!.setValue()

        const address = asked.at(-1)!.searchParams

        expect(address.get('kombination')).toBe('2')
        expect(address.has('reifen_vorne') || address.has('reifen_hinten')).toBe(false)

        // The server's rows for it: nothing chosen.
        await wrapper.setProps({ achsen: mixed([FRONT], [axleTyre(9, '245/30 R19 92Y')], [null, null], { pair: '2' }) })

        expect(wrapper.find('.tc--on').exists()).toBe(false)
        expect(wrapper.find('.kf-pick').text()).toBe('Wähl für jede Achse einen Reifen.')
        expect(button(wrapper, /Weiter: Extras/).attributes('disabled')).toBeDefined()
    })

    it('says so where the set is in the basket already, and leads there: never a second set under one Summe', async () => {
        const wrapper = flow({ schritt: 3, inBasket: { wheels: 4, keys: ['wheel:11:tyre:7'] } })

        await toExtras(wrapper).catch(() => undefined)
        await flushPromises()

        // Choosing it says so already, and the way on is the basket.
        expect(wrapper.find('.kf-pick').text()).toContain('liegt schon im Warenkorb')
        expect(wrapper.findAll('a').some((a) => a.attributes('href') === '/warenkorb')).toBe(true)
    })

    it('replaces the add with the way to the basket once the set is there', async () => {
        const wrapper = await reached()

        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()
        await wrapper.setProps({ inBasket: { wheels: 4, keys: ['wheel:11:tyre:7'] } })
        await flushPromises()

        expect(wrapper.find('.kf-add').exists()).toBe(false)
        expect(wrapper.find('.kf-basket').exists()).toBe(false)
        expect(wrapper.find('[data-held]').text()).toBe('Dieses Komplettrad liegt in deinem Warenkorb.')
        expect(wrapper.findAll('a').some((a) => a.attributes('href') === '/warenkorb')).toBe(true)

        await button(wrapper, /Anderen Reifen wählen/).trigger('click')
        await flushPromises()

        expect(wrapper.find('#kf-tyres-h').exists()).toBe(true)
        expect(wrapper.find('.tc--on').exists()).toBe(false)
    })

    it('says the answer on the sensors holds for every wheel in the basket, and prices them all', async () => {
        const tpms = { ...OPTIONS.tpms, quantity: 8, line: '8 × 49,00 €', yesTotal: '392,00 €', yesTotalCents: 39_200, choice: 'nein' }
        const wrapper = flow({ inBasket: { wheels: 4, keys: ['wheel:12:tyre:9'] }, options: { ...OPTIONS, tpms } })

        await toExtras(wrapper)

        expect(wrapper.find('[data-rdks-shared]').text()).toBe('Für die 4 Räder in deinem Warenkorb steht „Ohne RDKS-Sensoren“. Deine Antwort hier gilt für alle Räder im Warenkorb.')
        // Still nothing chosen for the customer.
        expect(wrapper.find('input[name="kf-rdks"]:checked').exists()).toBe(false)
        expect(wrapper.find('.kf-opt__price').text()).toContain('392,00 €')

        await wrapper.find('input[name="kf-rdks"][value="ja"]').setValue()
        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()

        const row = wrapper.findAll('.kf-basket tbody tr').find((tr) => tr.text().includes('RDKS-Sensoren'))!

        expect(row.text()).toContain('392,00 €')
        expect(row.text()).toContain('für alle Räder im Warenkorb')
        expect(wrapper.find('.kf-sum').text()).toContain('Die Sensoren für die 4 Räder, die schon im Warenkorb liegen, sind in der Summe enthalten.')
    })

    it('says that Ohne takes the sensors off the wheels in the basket too', async () => {
        const tpms = { ...OPTIONS.tpms, quantity: 8, line: '8 × 49,00 €', yesTotal: '392,00 €', yesTotalCents: 39_200, choice: 'ja' }
        const wrapper = flow({ inBasket: { wheels: 4, keys: ['wheel:12:tyre:9'] }, options: { ...OPTIONS, tpms } })

        await toExtras(wrapper)
        await wrapper.find('input[name="kf-rdks"][value="nein"]').setValue()
        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()

        expect(wrapper.find('.kf-sum').text()).toContain('Ohne RDKS-Sensoren gilt auch für die 4 Räder, die schon im Warenkorb liegen.')
    })

    it('says a lost connection at the add, and tries again on the next press', async () => {
        const wrapper = await reached()

        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()
        await wrapper.find('.kf-add').trigger('click')

        expect(forms[0]).toMatchObject({ vehicleId: 5 })

        const keep = (post.mock.calls[0]?.[1] as { onNetworkError: () => boolean }).onNetworkError()

        await flushPromises()

        expect(keep).toBe(false)
        expect(wrapper.find('[role="alert"]').text()).toBe('Keine Verbindung – es wurde nichts in den Warenkorb gelegt. Versuch es gleich noch einmal.')

        await wrapper.find('.kf-add').trigger('click')
        await flushPromises()

        expect(wrapper.find('[role="alert"]').exists()).toBe(false)
        expect(post).toHaveBeenCalledTimes(2)
    })

    it('keeps the way back shut while the add is on its way: its answer would bring the step back', async () => {
        const wrapper = await reached()

        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()
        ;(forms[0] as { processing: boolean }).processing = true
        await flushPromises()

        expect(button(wrapper, /Zurück/).attributes('disabled')).toBeDefined()
    })

    it('draws the outline where a photograph does not load, never a broken image', async () => {
        const manifest = { name: 'eins', base: '/x/eins', width: 800, height: 800, widths: [800], placeholder: '', fallback: 'jpg', formats: [], alt: 'Potenza' }
        const wrapper = flow({ achsen: same([stepTyre()], null, { photos: { 7: [manifest] } }) })

        await flushPromises()
        await wrapper.find('.tc__picture img').trigger('error')

        expect(wrapper.find('.tc__picture img').exists()).toBe(false)
        expect(wrapper.find('.tc__picture .tyre-silhouette').exists()).toBe(true)

        await wrapper.find('.tc__details').trigger('click')
        await flushPromises()

        document.querySelector('.td__picture img')?.dispatchEvent(new Event('error', { bubbles: false }))
        await flushPromises()

        expect(document.querySelector('.td__picture img')).toBeNull()
        expect(document.querySelector('.td__picture .tyre-silhouette')).not.toBeNull()
    })

    it('holds a later step back on the first frame until the session is read: no jump from another step', async () => {
        const { createSSRApp } = await import('vue')
        const { renderToString } = await import('vue/server-renderer')
        const html = await renderToString(createSSRApp(Flow, {
            product: { slug: 'x', brandName: 'M', modelName: 'X', finishId: 1, finishName: 'G', image: null, art: { finish: 'silver', spokes: 5 } },
            config: config(),
            options: OPTIONS,
            achsen: same(),
            mounting: null,
            schritt: 3,
            inBasket: { wheels: 0, keys: [] },
        }))

        expect(html).toContain('Wird geladen')
        expect(html).not.toContain('kf-tyres-h')
    })
})

describe('step 4, the basket', () => {
    async function toBasket(wrapper: VueWrapper, answer: 'ja' | 'nein' = 'ja'): Promise<void> {
        await toExtras(wrapper)
        await wrapper.find(`input[name="kf-rdks"][value="${answer}"]`).setValue()
        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()
    }

    it('names every line and the sum, and adds exactly what was chosen @kunde-15 @kunde-18', async () => {
        const wrapper = flow()

        await toExtras(wrapper)
        await wrapper.find('input[name="kf-weights"][value="2"]').setValue()
        await wrapper.find('input[name="kf-rdks"][value="ja"]').setValue()
        await button(wrapper, /Weiter: Warenkorb/).trigger('click')
        await flushPromises()

        const rows = wrapper.findAll('.kf-basket tbody tr').map((row) => row.find('.kf-basket__label').text())

        expect(rows).toEqual(['4 Felgen', '4 Reifen Bridgestone Potenza Sport', 'Montage und Auswuchten', 'Wuchtgewichte Schwarz', 'RDKS-Sensoren'])
        expect(wrapper.find('.kf-sum').text()).toContain('inkl. MwSt.')
        expect(wrapper.find('.kf-basket tfoot td').text().replace(/\s/g, '')).toBe('4.076,00€')

        await wrapper.find('.kf-add').trigger('click')

        expect(post).toHaveBeenCalledTimes(1)
        expect(post.mock.calls[0]?.[0]).toBe('/warenkorb')
        expect(forms[0]).toMatchObject({ kind: 'WHEEL', wheelConfigId: 11, tyreVariantId: 7, rearTyreVariantId: null, weightColourId: 2, rdks: 'ja', quantity: 4 })
    })

    it('adds a set per axle two and two, with its rear tyre', async () => {
        const wrapper = flow({ config: combinationsConfig([pairOf()]), achsen: mixed() })

        await toBasket(wrapper, 'nein')
        await wrapper.find('.kf-add').trigger('click')

        expect(forms[0]).toMatchObject({ tyreVariantId: 7, rearTyreVariantId: 8, rdks: 'nein', quantity: 2 })
        // Each axle's tyres on a line of their own (D-527).
        expect(wrapper.findAll('.kf-basket__label').map((l) => l.text())).toContain('2 Reifen hinten')
    })

    it('adds one set however often the button is pressed, and prints the server’s refusal', async () => {
        const wrapper = flow()

        await toBasket(wrapper)
        ;(forms[0] as { processing: boolean }).processing = true
        await wrapper.find('.kf-add').trigger('click')
        expect(post).not.toHaveBeenCalled()

        ;(forms[0] as { processing: boolean }).processing = false
        ;(forms[0]!.errors as Record<string, string>).tyreVariantId = 'Dieser Reifen ist zurzeit nicht verfügbar.'
        await flushPromises()

        expect(wrapper.find('[role="alert"]').text()).toContain('Dieser Reifen ist zurzeit nicht verfügbar.')
    })

    it('never opens on a step whose choice is missing: the address asks for more than there is', async () => {
        const wrapper = flow({ schritt: 3 })

        await flushPromises()

        expect(wrapper.find('#kf-tyres-h').exists()).toBe(true)
    })

    it('comes back with what was chosen: the tyre from the address, the answers for this version only', async () => {
        const first = flow()

        await toExtras(first)
        await first.find('input[name="kf-rdks"][value="nein"]').setValue()
        await flushPromises()
        first.unmount()
        wrappers = []

        const again = flow({ schritt: 3, achsen: same([stepTyre()], stepTyre()) })

        await flushPromises()

        expect(again.find('#kf-basket-h').exists()).toBe(true)
        expect(again.find('.kf-basket').text()).toContain('Bridgestone Potenza Sport')

        const other = flow({ schritt: 3, config: config({ id: 12 }), achsen: same([stepTyre()], stepTyre()) })

        await flushPromises()

        expect(other.find('#kf-extras-h').exists()).toBe(true)
    })
})

/* D-488 and the client's lists, Storefront 2.1 items 3 and 5 (D-532): whether a combination asks anything, on its tile; and for the sizes
 * chosen, the RIMIFY-Check right under the combinations with their Auflagen or „Keine Auflagen.“, in the colour the admin gave their codes. */
describe('the RIMIFY-Check of the sizes chosen', () => {
    const answer = (over: Record<string, unknown>) => ({ combination: [], sizes: [], chosen: null, entry: false, perAxle: true, ...over })
    const pairs = [
        pairOf({ answer: answer({ combination: ['Nur mit Distanzscheiben.'], standing: 'auflagen', hint: 'red' }) as never }),
        pairOf({ key: '2', slug: '2', number: 2, front: '235/35 R19', rear: '265/30 R19', answer: answer({ standing: 'keine', hint: null }) as never }),
    ]
    const page = (pair = '1', over: Record<string, unknown> = {}) => flow({ config: combinationsConfig(pairs), achsen: mixed([FRONT], [REAR], [null, null], { pair }), ...over })

    it('labels each combination with what it asks, in the colour of its codes', async () => {
        const wrapper = page()

        await flushPromises()

        const tags = wrapper.findAll('.kf-pair [data-standing]')

        expect(tags.map((t) => t.text())).toEqual(['Mit Auflagen', 'Ohne Auflagen'])
        expect(tags[0]!.classes()).toContain('kf-opt__tag--red')
        expect(tags[1]!.classes()).toContain('kf-opt__tag--green')
    })

    it('says the chosen combination’s Auflagen alone in its colour, or „Keine Auflagen.“, right under the combinations', async () => {
        const wrapper = page()

        await flushPromises()

        const check = wrapper.find('[data-rimify-check]')

        expect(check.classes()).toContain('rcheck-panel--danger')
        expect(check.find('.rcheck-panel__vehicle').text()).toBe('Mit Auflagen freigegeben für BMW X3 2.0d')
        expect(check.text()).toContain('vorne 225/35 R19 · hinten 255/30 R19')
        expect(check.text()).toContain('Nur mit Distanzscheiben.')
        // Under the combinations, above the tyres.
        expect(wrapper.find('.kf-pairs').element.compareDocumentPosition(check.element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
        expect(check.element.compareDocumentPosition(wrapper.find('[data-axle-row]').element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
        // No tyre minimum, no papers to type in (D-524), only one box on the step.
        expect(check.text()).not.toMatch(/Lastindex|Zulassungsbescheinigung|Werte/)
        expect(wrapper.findAll('[data-rimify-check]')).toHaveLength(1)

        const none = page('2').find('[data-rimify-check]')

        expect(none.classes()).toContain('rcheck-panel--ok')
        expect(none.find('.rcheck-panel__vehicle').text()).toBe('Freigegeben für BMW X3 2.0d')
        expect(none.find('[data-none]').text()).toBe('Keine Auflagen.')
        expect(none.text()).not.toContain('Nur mit Distanzscheiben.')
    })

    it('says it in the words the admin gave it', async () => {
        const wrapper = page('1', { checkTexts: { 'auflagen.titel': 'Passt an deinen {fahrzeug} – mit Auflagen', 'auflagen.satz': 'Lies sie vor dem Kauf.' } })

        await flushPromises()

        expect(wrapper.find('[data-rimify-check] .rcheck-panel__vehicle').text()).toBe('Passt an deinen BMW X3 2.0d – mit Auflagen')
        expect(wrapper.find('[data-rimify-check] [data-check-sentence]').text()).toBe('Lies sie vor dem Kauf.')
    })

    it('waits for the tyre where four alike come in several sizes, and then says that size’s answer with its Eintragung', async () => {
        const narrow = stepTyre({ answer: { combination: [], sizes: [], chosen: '235/45 R19', entry: false, standing: 'keine', hint: null } as never })
        const wide = stepTyre({ id: 8, answer: { combination: ['Radlauf bördeln.'], sizes: [], chosen: '255/40 R19', entry: true, standing: 'auflagen', hint: 'yellow' } as never })
        const wrapper = flow({ achsen: same([narrow, wide]) })

        await flushPromises()

        expect(wrapper.find('[data-rimify-check]').exists()).toBe(false)

        await wrapper.find('[data-tyre-card="alle:8"] input').setValue()
        await flushPromises()

        const check = wrapper.find('[data-rimify-check]')

        expect(check.classes()).toContain('rcheck-panel--warn')
        expect(check.text()).toContain('255/40 R19')
        expect(check.find('.rcb__entry').text()).toBe('Eintragung in die Fahrzeugpapiere erforderlich.')
        expect(check.text()).toContain('Radlauf bördeln.')
    })

    it('says the one size’s answer before a tyre is chosen, where every tyre of four alike has that size', async () => {
        const one = { combination: [], sizes: [], chosen: '245/45 R19', entry: false, standing: 'keine', hint: null } as never
        const wrapper = flow({ achsen: step([row('alle', [stepTyre()], null, { size: '245/45 R19', answer: one })]) })

        await flushPromises()

        expect(wrapper.find('[data-rimify-check] [data-none]').text()).toBe('Keine Auflagen.')
        expect(wrapper.find('[data-rimify-check]').text()).toContain('245/45 R19')
    })
})

/* B4 (D-538): with no text changed in Inhalte › Texte, the page reads exactly as before the texts became editable. */
describe('B4 · the page as before, while no text is changed', () => {
    it('renders the same markup', async () => {
        expect(stableHtml(flow().html())).toMatchSnapshot()
    })
})
