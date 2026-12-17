import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { NNBSP } from '../../format'
import type { ImageManifest } from '../../Components/Ui/Picture.vue'
import type { AmountPrice, ConfigVerdict, KomplettradOfferProp, ProduktConfig, ProduktProps } from '../../types/pages'
import { stableHtml } from '../../texts/stableHtml'

/*
 * The product page's own states (ACCURACY.md D4, finding #48/#59): a demo model shows
 * "Beispielsortiment" and says it cannot be ordered yet, while its basket button stays usable; a
 * verified load rating adds a "Traglast" row; the main photograph opens large in a dialog that
 * Escape closes; and the selected size is offered as a Komplettrad — the tyres the server sent,
 * or one sentence with a route forward (docs/specs/komplettrad.md §9.3).
 */

const post = vi.fn()
let forms: Array<Record<string, unknown>> = []

// The address as Inertia knows it, and every replace the page asks for: the version chosen is kept in it (the rework §8).
const current = vi.hoisted(() => ({ url: '/felgen/motec-mcr4', routeName: 'felgen.show' }))
// What Inertia keeps in the history entry (useRemember): the same object again when the page comes back.
const remembered = vi.hoisted(() => ({} as Record<string, object>))
const replaced = vi.hoisted(() => [] as Array<{ url: string; preserveState?: boolean; preserveScroll?: boolean }>)

/* The car chosen in the header, as the shared props carry it: none unless a test sets one. */
const sharedVehicle = vi.hoisted(() => ({ value: null as Record<string, unknown> | null }))
/* The Part A switches the server shares (A1, D-509): off unless a test turns one on. */
const sharedSwitches = vi.hoisted(() => ({ value: { d6: false } as { d6: boolean } }))

vi.mock('@inertiajs/vue3', () => ({
    Head: defineComponent({ setup: () => () => null }),
    Link: defineComponent({
        props: { href: { type: String, required: true } },
        setup: (props, { slots }) => () => h('a', { href: props.href }, slots.default?.()),
    }),
    router: { replace: (visit: { url: string }) => replaced.push(visit) },
    usePage: () => ({
        url: current.url,
        props: {
            get vehicle() {
                return sharedVehicle.value
            },
            get switches() {
                return sharedSwitches.value
            },
            routeName: current.routeName,
            contact: { email: 'hallo@beispiel.de', phone: null, phoneIntl: null, whatsapp: null, hours: 'Mo–Fr 9–17 Uhr' },
        },
    }),
    useRemember: <T extends object>(data: T, key: string) => (remembered[key] ??= data) as T,
    useForm: <T extends object>(data: T) => {
        const form = reactive({
            ...data,
            errors: {} as Record<string, string>,
            processing: false,
            post: (...args: unknown[]) => post(...args),
            clearErrors: () => {
                form.errors = {}
            },
        })
        forms.push(form)

        return form
    },
}))

const { default: Produkt } = await import('./Index.vue')

type RatedConfig = ProduktConfig & { maxLoadKg?: number | null }

const photo: ImageManifest = {
    name: 'motec-mcr4-ultimate-light-grey-d5',
    base: '/storage/demo/wheels/motec-mcr4-ultimate-light-grey-d5',
    width: 1080,
    height: 1080,
    widths: [480, 1080],
    placeholder: 'data:image/png;base64,AAAA',
    fallback: 'png',
}

function config(overrides: Partial<RatedConfig> = {}): RatedConfig {
    return {
        id: 11,
        finishId: 1,
        sku: 'MO-MCR4-8519-45',
        diameterIn: 19,
        widthIn: 8.5,
        etMm: 45,
        sizeLabel: '8,5J × 19 · ET 45',
        // The rim's own bore: 66,5 mm, the figure Motec's catalogue and the Teilegutachten give.
        // What an ABE states for one particular car travels inside the verdict, never here.
        versionLabel: 'Breite 8,5J · ET 45 · Lochkreis 5 × 112',
        fullLabel: '8,5J × 19 · ET 45 · LK 5 × 112 · 66,5 mm',
        boltPattern: '5 × 112',
        centreBore: '66,5 mm',
        hump: 'H2',
        priceCents: 79_600,
        price: '796,00 €',
        inStock: true,
        kbaNumber: '53810',
        weightG: null,
        verdict: null,
        maxLoadKg: null,
        ...overrides,
    }
}

/** What the server ships for one rim at 229,00 € (LinePrice, D-102): the page only picks one of them. */
const AMOUNTS: AmountPrice[] = [
    { quantity: 1, cents: 22_900, text: `229,00${NNBSP}€` },
    { quantity: 2, cents: 45_800, text: `458,00${NNBSP}€` },
    { quantity: 3, cents: 68_700, text: `687,00${NNBSP}€` },
    { quantity: 4, cents: 91_600, text: `916,00${NNBSP}€` },
    { quantity: 5, cents: 114_500, text: `1.145,00${NNBSP}€` },
    { quantity: 6, cents: 137_400, text: `1.374,00${NNBSP}€` },
    { quantity: 7, cents: 160_300, text: `1.603,00${NNBSP}€` },
    { quantity: 8, cents: 183_200, text: `1.832,00${NNBSP}€` },
]

/** A permitted verdict, as the server ships it; `centreBore` is what the document states for the car. */
function verdict(overrides: Partial<ConfigVerdict> = {}): ConfigVerdict {
    return {
        status: 'PERMITTED',
        label: 'Für dein Fahrzeug freigegeben',
        sellable: true,
        requiresEntry: false,
        entryNoteDe: null,
        conditions: [],
        centreBore: null,
        centreBoreSource: 'UNSTATED',
        reason: null,
        reasonCode: null,
        document: null,
        tyreSizes: [],
        ...overrides,
    }
}

/** The Felgendetails list as a reader sees it: the German term against the value beside it. */
function specs(wrapper: VueWrapper): Record<string, string> {
    return Object.fromEntries(
        wrapper.findAll('.spec__row').map((row) => {
            const term = row.find('dt')
            const hint = row.find('dt .spec__hint')

            return [
                hint.exists() ? term.text().replace(hint.text(), '').trim() : term.text(),
                row.find('dd').text(),
            ]
        })
    )
}

const MIN_SENTENCE =
    'Für dein Fahrzeug brauchen die Reifen mindestens Tragfähigkeitsindex 95 und Geschwindigkeitsindex Y. Diese Mindestwerte stehen so im Gutachten.'

function komplettrad(overrides: Partial<KomplettradOfferProp> = {}): KomplettradOfferProp {
    return {
        refusal: null,
        refusalCode: null,
        minSentence: MIN_SENTENCE,
        priceOpen: false,
        quantity: 4,
        tyres: [
            {
                id: 7,
                brandName: 'Bridgestone',
                name: 'Potenza Sport',
                season: 'sommer',
                seasonLabel: 'Sommerreifen',
                sizeLabel: '245/45 R19 100Y',
                tyrePriceCents: 15_000,
                tyrePrice: '150,00 €',
                perWheelCents: 96_500,
                perWheel: '965,00 €',
                forFourCents: 386_000,
                forFour: '3.860,00 €',
                label: null,
                isDemo: false,
            },
        ],
        ...overrides,
    }
}

function props(overrides: Partial<ProduktProps & { demo: boolean }> = {}): ProduktProps & { demo: boolean } {
    return {
        product: {
            modelId: 1,
            slug: 'motec-mcr4-ultimate',
            modelName: 'MCR4 Ultimate',
            brandName: 'MOTEC',
            typeDesignation: null,
            descriptionDe: null,
            spokes: 5,
            rating: null,
            ratingCount: 0,
            ratingLabel: null,
        },
        finishes: [{ id: 1, name: 'Light Grey D5', hex: null, artFinish: 'silver', image: photo }],
        configs: [config()],
        hasVehicle: false,
        demo: false,
        ...overrides,
    }
}

let wrappers: VueWrapper[] = []

function mountPage(overrides: Partial<ProduktProps & { demo: boolean }> = {}): VueWrapper {
    const wrapper = mount(Produkt, { props: props(overrides), attachTo: document.body })
    wrappers.push(wrapper)

    return wrapper
}

beforeEach(() => {
    post.mockReset()
    forms = []
    current.url = '/felgen/motec-mcr4'
    Object.keys(remembered).forEach((key) => delete remembered[key])
    replaced.length = 0
    window.history.replaceState(null, '', '/felgen/motec-mcr4')
})

afterEach(() => {
    wrappers.forEach((w) => w.unmount())
    wrappers = []
    document.body.innerHTML = ''
})

describe('Produkt page', () => {
    it('names the manufacturer, the product and the safety information as the brand carries them (GPSR)', () => {
        const base = props().product
        const wrapper = mountPage({
            product: {
                ...base,
                typeDesignation: 'MCR4',
                manufacturer: {
                    name: 'Beispiel Räder GmbH',
                    address: 'Werkstraße 1\n12345 Musterstadt',
                    contact: 'info@beispiel-raeder.test',
                    euResponsible: null,
                    safetyNote: 'Montage nur durch eine Fachwerkstatt.',
                },
            },
        })
        const block = wrapper.find('.pdp__gpsr')

        expect(block.find('h2').text()).toBe('Hersteller und Produktsicherheit')
        expect(block.text()).toContain('Beispiel Räder GmbH')
        expect(block.text()).toContain('info@beispiel-raeder.test')
        // The name already holds the Radtypenbezeichnung (D-298): never said twice.
        expect(block.text()).toContain('MOTEC MCR4 Ultimate · Artikelnummer')
        expect(block.text()).not.toContain('Radtypenbezeichnung MCR4')
        // Nor under the heading: the line beside the name is only for a name that does not hold it.
        expect(wrapper.find('.pdp__type').exists()).toBe(false)
        expect(block.text()).toContain('Montage nur durch eine Fachwerkstatt.')
        expect(block.text()).not.toContain('Verantwortliche Person in der EU')

        // A name typed without it: the designation stands beside the name, under its own word.
        const apart = mountPage({ product: { ...base, typeDesignation: 'KBA 49121', manufacturer: { name: 'Beispiel Räder GmbH', address: 'Werkstraße 1', contact: 'info@beispiel-raeder.test', euResponsible: null, safetyNote: null } } })

        expect(apart.find('.pdp__gpsr').text()).toContain('MOTEC MCR4 Ultimate · Radtypenbezeichnung KBA 49121')
        // One line under the name (D-493): „Felge …“, never „Radtypenbezeichnung …“ and no line of counts beside it.
        expect(apart.find('.pdp__type').text()).toBe('Felge KBA 49121')
        expect(apart.find('.pdp__proof').exists()).toBe(false)
        expect(apart.text()).not.toContain('Freigabe vor dem Kauf geprüft')
    })

    it('labels the colours just „Farbe“: the name stands on its button (D-493)', () => {
        const wrapper = mountPage()
        const label = wrapper.findAll('.pdp__block .label').find((l) => l.text().startsWith('Farbe'))!

        expect(label.text()).toBe('Farbe')
    })

    // The client's #19 as promised (D-344): stars typed in the admin stand under the name beside the sentence that says
    // where they come from — never a link to reviews that are not there, never „Geprüfter Kauf“.
    it('shows stars typed in the admin under the name, beside where they come from — and never as a checked purchase', () => {
        const base = props().product
        const wrapper = mountPage({
            product: { ...base, statedRating: { label: '4,9 (13 Bewertungen)', disclosure: 'Bewertungen aus anderen Quellen, vom Shop übernommen und nicht auf einen Kauf geprüft.' } },
            reviews: [],
        })
        const line = wrapper.find('[data-stated-rating]')

        expect(line.exists()).toBe(true)
        expect(line.element.tagName).toBe('P')
        // The glyph is not read out; the figures and the sentence are, the dash between them.
        expect(line.find('.stars__glyph').attributes('aria-hidden')).toBe('true')
        expect(line.find('.tabular').text()).toBe('4,9 (13 Bewertungen)')
        expect(line.find('.pdp__rating-origin').text()).toBe('– Bewertungen aus anderen Quellen, vom Shop übernommen und nicht auf einen Kauf geprüft.')
        expect(line.text()).toMatch(/4,9 \(13 Bewertungen\)\s*– Bewertungen aus anderen Quellen, vom Shop übernommen und nicht auf einen Kauf geprüft\.$/)
        // Right under the name, in the place the buyers' stars and the proof line take.
        expect(wrapper.find('.pdp__buy h1 + [data-stated-rating]').exists()).toBe(true)
        expect(wrapper.find('a.pdp__rating').exists()).toBe(false)
        expect(wrapper.find('.pdp__proof').exists()).toBe(false)
        expect(wrapper.find('#bewertungen').exists()).toBe(false)
        expect(wrapper.text()).not.toContain('Geprüfter Kauf')
        expect(wrapper.text()).not.toMatch(/verifiziert|Wir prüfen/)

        // Without its sentence the server sends none, and the page shows no stars at all.
        const none = mountPage({ product: { ...base, statedRating: null }, reviews: [] })

        expect(none.find('[data-stated-rating]').exists()).toBe(false)
        expect(none.find('.pdp__rating').exists()).toBe(false)
    })

    it('keeps the buyers’ own reviews apart: their stars lead to them, and their sentence speaks of them alone', () => {
        const base = props().product
        const buyers = mountPage({
            product: { ...base, rating: 4, ratingCount: 1, ratingLabel: '4,0 (1 Bewertung)', statedRating: null },
            reviews: [{ id: 1, rating: 4, body: 'Sehr gut.', at: '20.10.2026', reply: null }],
        })

        expect(buyers.find('a.pdp__rating').attributes('href')).toBe('#bewertungen')
        expect(buyers.find('.pdp__reviews-check').text().replace(/\s+/g, ' ')).toBe(
            'Diese Bewertungen stammen von Kundinnen und Kunden, die diese Felge hier gekauft haben. Wir prüfen das über die Bestellnummer.'
        )

        // Both: the typed stars stand under the name; the buyers' reviews keep their own section, sum and sentence.
        const both = mountPage({
            product: { ...base, rating: 4, ratingCount: 1, ratingLabel: '4,0 (1 Bewertung)', statedRating: { label: '4,9 (13 Bewertungen)', disclosure: 'Bewertungen aus anderen Quellen, vom Shop übernommen und nicht auf einen Kauf geprüft.' } },
            reviews: [{ id: 1, rating: 4, body: 'Sehr gut.', at: '20.10.2026', reply: null }],
        })

        expect(both.find('[data-stated-rating]').text()).toContain('4,9 (13 Bewertungen)')
        expect(both.find('a.pdp__rating').exists()).toBe(false)
        expect(both.find('.pdp__reviews-sum').text()).toContain('4,0 (1 Bewertung)')
        expect(both.find('.pdp__reviews').text()).not.toContain('4,9')
    })

    it('says the manufacturer’s details are still to come rather than invent them', () => {
        const block = mountPage().find('.pdp__gpsr')

        expect(block.find('dl').exists()).toBe(false)
        expect(block.text()).toContain('Die Angaben des Herstellers zu dieser Felge liegen uns noch nicht vor.')
    })

    // The Gutachten rework §8 (and finding 138): one chip per version — width, ET, bolt pattern and price, each chosen on its
    // own — and never separate selectors that could combine into a wheel that does not exist.
    describe('Ausführung', () => {
        const conditional = verdict({ status: 'CONDITIONAL', label: 'Freigegeben mit Auflagen' })
        const narrow = config({ id: 45, widthIn: 8.5, etMm: 35, versionLabel: 'Breite 8,5J · ET 35 · Lochkreis 5 × 120', fullLabel: '8,5J × 19 · ET 35 · 5 × 120 · 72,6 mm', price: '796,00 €', verdict: conditional })
        const wide = config({ id: 46, widthIn: 9.5, etMm: 40, versionLabel: 'Breite 9,5J · ET 40 · Lochkreis 5 × 120', priceCents: 89_600, price: '896,00 €', verdict: verdict() })
        const refused = config({ id: 47, widthIn: 10, etMm: 25, versionLabel: 'Breite 10J · ET 25 · Lochkreis 5 × 120', verdict: verdict({ status: 'NOT_PERMITTED', label: 'Nicht freigegeben', sellable: false, reason: 'ET außerhalb des Gutachtens.' }) })
        const none = config({ id: 48, widthIn: 11, etMm: 20, versionLabel: 'Breite 11J · ET 20 · Lochkreis 5 × 120', verdict: verdict({ status: 'UNKNOWN', label: 'Noch nicht bestätigt', sellable: false, reason: 'Für diese Kombination liegt uns kein Gutachten vor.', reasonCode: 'NO_DOCUMENT' }) })
        const open = config({ id: 50, widthIn: 13, etMm: 20, versionLabel: 'Breite 13J · ET 20 · Lochkreis 5 × 120', verdict: verdict({ status: 'UNKNOWN', label: 'Noch nicht bestätigt', sellable: false, reason: 'Zu diesem Gutachten haben wir die Reifengrößen für dein Fahrzeug noch nicht erfasst.', reasonCode: 'TYRE_SIZES_NOT_RECORDED' }) })
        const none2 = config({ id: 49, widthIn: 12, etMm: 20, versionLabel: 'Breite 12J · ET 20 · Lochkreis 5 × 120', verdict: none.verdict })

        it('without a car shows every version with its full spec and price, and says what a car would change', () => {
            const free = [{ ...narrow, verdict: null }, { ...wide, verdict: null }]
            const row = mountPage({ hasVehicle: false, configs: free }).find('.pdp__variants')

            expect(row.find('.label').text()).toBe('Ausführung')
            expect(row.findAll('button.pdp__version').map((c) => c.find('.pdp__version-spec').text())).toEqual([
                'Breite 8,5J · ET 35 · Lochkreis 5 × 120',
                'Breite 9,5J · ET 40 · Lochkreis 5 × 120',
            ])
            expect(row.findAll('.pdp__version-price').map((p) => p.text())).toEqual(['796,00 €', '896,00 €'])
            expect(row.text()).toContain('Wähle dein Fahrzeug, dann zeigen wir nur die Ausführungen, die dafür freigegeben sind.')
        })

        it('shows one version as well: its width, ET and bolt pattern stand on the page before anything is chosen', () => {
            const row = mountPage({ hasVehicle: true, configs: [wide] }).find('.pdp__variants')

            expect(row.findAll('button.pdp__version').map((c) => c.find('.pdp__version-spec').text())).toEqual(['Breite 9,5J · ET 40 · Lochkreis 5 × 120'])
        })

        it('with a car shows those a paper approves, and the choice is the size on the page', async () => {
            const wrapper = mountPage({ hasVehicle: true, configs: [narrow, wide, refused] })
            const chips = wrapper.findAll('.pdp__variants button.pdp__version')

            expect(chips).toHaveLength(2)

            const opened = chips.find((c) => c.attributes('aria-pressed') === 'true')!
            const other = opened.text().includes('8,5J') ? chips[1]! : chips[0]!

            await other.trigger('click')

            expect(other.attributes('aria-pressed')).toBe('true')
            expect(wrapper.findAll('.pdp__variants button[aria-pressed="true"]')).toHaveLength(1)

            // And back: the other version is one press away again.
            await opened.trigger('click')
            expect(opened.attributes('aria-pressed')).toBe('true')
        })

        it('counts the others in words true for each: refused by a paper, or none on record', () => {
            expect(mountPage({ hasVehicle: true, configs: [wide, refused] }).find('.pdp__version-hint').text()).toContain('1 weitere Ausführung ist für dein Fahrzeug nicht freigegeben.')
            expect(mountPage({ hasVehicle: true, configs: [wide, none, none2] }).find('.pdp__version-hint').text()).toContain('Für 2 weitere Ausführungen liegt uns für dein Fahrzeug keine Freigabe vor.')
            expect(mountPage({ hasVehicle: true, configs: [wide, refused, none] }).find('.pdp__version-hint').text()).toContain('1 weitere Ausführung ist für dein Fahrzeug nicht freigegeben; für 1 weitere Ausführung liegt uns für dein Fahrzeug keine Freigabe vor.')
            // A paper names the car and its tyres are not entered: an approval is on record, so „keine Freigabe“ would be false (D-214).
            expect(mountPage({ hasVehicle: true, configs: [wide, open] }).find('.pdp__version-hint').text()).toContain('1 weitere Ausführung ist für dein Fahrzeug noch nicht bestätigt.')
            // Nothing else on the page for „weitere“ to add to.
            expect(mountPage({ hasVehicle: true, configs: [refused] }).find('.pdp__version-hint').text()).toContain('1 Ausführung ist für dein Fahrzeug nicht freigegeben.')
        })

        it('brings the others back struck through on request, never as a choice', async () => {
            const wrapper = mountPage({ hasVehicle: true, configs: [wide, refused, none, open] })

            expect(wrapper.find('.pdp__version--struck').exists()).toBe(false)

            await wrapper.find('.pdp__version-more').trigger('click')

            const struck = wrapper.findAll('.pdp__version--struck')

            expect(struck.map((s) => s.find('.pdp__version-why').text())).toEqual(['nicht freigegeben', 'keine Freigabe vorliegend', 'noch nicht bestätigt'])
            // Unconfirmed is no refusal, and is not drawn as one (finding 103, R-07).
            expect(struck.map((s) => s.classes().includes('pdp__version--open'))).toEqual([false, false, true])
            expect(wrapper.findAll('.pdp__variants button.pdp__version')).toHaveLength(1)
            expect(wrapper.find('.pdp__version-more').text()).toBe('Ausblenden')
        })

        it('shows nothing to count where every version of the diameter may be had', () => {
            expect(mountPage({ hasVehicle: true, configs: [narrow, wide] }).find('.pdp__version-hint').exists()).toBe(false)
        })

        it('says „Auf Anfrage“ on a version not available, and still offers it', () => {
            const out = { ...wide, inStock: false, enquiry: 'Anfrage zu dieser Felge' }
            const chip = mountPage({ hasVehicle: true, configs: [narrow, out] }).findAll('.pdp__variants button.pdp__version')[1]!

            expect(chip.text()).toContain('Auf Anfrage')
            expect(chip.attributes('disabled')).toBeUndefined()
        })

        it('says the chosen version in full under the chips, centre bore included', () => {
            expect(mountPage({ hasVehicle: true, configs: [narrow] }).find('.pdp__chosen').text()).toContain('8,5J × 19 · ET 35 · 5 × 120 · 72,6 mm')
        })

        it('opens the others on a link to a version the car may not have, and says so on the chip: never swapped in silence', () => {
            current.url = '/felgen/motec-mcr4?groesse=47'
            const wrapper = mountPage({ hasVehicle: true, configs: [wide, refused] })

            const struck = wrapper.findAll('.pdp__version--struck')

            expect(struck).toHaveLength(1)
            expect(struck[0]!.classes()).toContain('pdp__version--on')
            expect(wrapper.find('.pdp__version-more').exists()).toBe(false)
            expect(wrapper.find('.pdp__add').attributes('disabled')).toBeDefined()
        })

        it('keeps the version a person chose in the address, beside the car, and leaves it alone until then', async () => {
            current.url = '/felgen/motec-mcr4?fahrzeug=0005-Z46-00001'
            window.history.replaceState(null, '', '/felgen/motec-mcr4?fahrzeug=0005-Z46-00001')
            replaced.length = 0

            const wrapper = mountPage({ hasVehicle: true, configs: [narrow, wide] })

            expect(replaced).toEqual([])

            await wrapper.findAll('.pdp__variants button.pdp__version')[1]!.trigger('click')

            expect(replaced).toHaveLength(1)
            expect(replaced[0]!.url).toContain('fahrzeug=0005-Z46-00001')
            expect(replaced[0]!.url).toContain('groesse=46')
            expect(replaced[0]!.preserveState).toBe(true)
        })
    })

    /* What Back brings back: the props of the first load under the address as it was left (the interaction review of Phase 3). */
    describe('its address', () => {
        const finishes = [
            { id: 1, name: 'Graphit matt', hex: null, artFinish: 'silver', image: photo },
            { id: 2, name: 'Schwarz glänzend', hex: null, artFinish: 'black', image: photo },
        ]
        const row = (id: number, finishId: number, widthIn: number): RatedConfig =>
            config({ id, finishId, widthIn, fullLabel: `Version ${id}`, versionLabel: `Breite ${widthIn}J · ET 45 · Lochkreis 5 × 112`, price: `${id},00 €` })
        const configs = [row(1, 1, 8), row(2, 1, 8.5), row(4, 2, 8), row(5, 2, 8.5)]
        const opened = (url: string): { finish: string | undefined; version: string } => {
            current.url = url

            const wrapper = mountPage({ finishes, configs })

            return { finish: wrapper.find('.pdp__swatch--on').text(), version: wrapper.find('.pdp__chosen').text() }
        }

        it('comes back on the colour and version the address names, whatever the first load opened on', () => {
            expect(opened('/felgen/x?ausfuehrung=2&groesse=5')).toEqual({ finish: 'Schwarz glänzend', version: 'Gewählt: Version 5' })
        })

        it('reads a size before the fragment: a link to „#groessen“ opens that size', () => {
            expect(opened('/felgen/x?groesse=2#groessen')).toEqual({ finish: 'Graphit matt', version: 'Gewählt: Version 2' })
        })

        it('lets a real version name its colour, whatever else the address says', () => {
            expect(opened('/felgen/x?ausfuehrung=2&groesse=2').finish).toBe('Graphit matt')
            expect(opened('/felgen/x?ausfuehrung=999&groesse=5').finish).toBe('Schwarz glänzend')
        })

        it('opens a colour named alone, and the first load’s where the address names none of its own', () => {
            expect(opened('/felgen/x?ausfuehrung=2').finish).toBe('Schwarz glänzend')
            expect(opened('/felgen/x?ausfuehrung=999').finish).toBe('Graphit matt')
            expect(opened('/felgen/x?groesse=999').finish).toBe('Graphit matt')
        })

        it('says a lost connection at the add, and names the car the page answers for', async () => {
            const wrapper = mountPage({ finishes, configs })

            await wrapper.find('button.pdp__add').trigger('click')

            const options = post.mock.calls[0]?.[1] as { onNetworkError: () => boolean }

            expect(options.onNetworkError()).toBe(false)
            await flushPromises()
            expect(wrapper.find('.pdp__add-error').text()).toContain('Keine Verbindung')
        })

        it('keeps the address the page has while an add comes back: the last pick wins', async () => {
            const wrapper = mountPage({ finishes, configs })

            await wrapper.find('button.pdp__add').trigger('click')

            expect(post.mock.calls[0]?.[1]).toMatchObject({ preserveUrl: true, preserveScroll: true })
        })

        it('finds Komplettrad and the amount again when it comes back, per product', async () => {
            const first = mountPage({ finishes, configs: configs.map((c) => ({ ...c, amounts: AMOUNTS })) })

            await first.find('input[type="radio"][value="komplettrad"]').setValue()
            first.unmount()
            wrappers = []

            const again = mountPage({ finishes, configs: configs.map((c) => ({ ...c, amounts: AMOUNTS })) })

            expect((again.find('input[type="radio"][value="komplettrad"]').element as HTMLInputElement).checked).toBe(true)
        })
    })

    describe('a colour change', () => {
        const finishes = [
            { id: 1, name: 'Graphit matt', hex: null, artFinish: 'silver', image: photo },
            { id: 2, name: 'Silber', hex: null, artFinish: 'silver', image: photo },
        ]

        it('says what the colour does not have and what stands there instead, and that goes with the choice', async () => {
            const configs = [
                config({ id: 1, finishId: 1, widthIn: 8, fullLabel: '8J × 18 · ET 45' }),
                config({ id: 2, finishId: 1, widthIn: 8.5, fullLabel: '8,5J × 18 · ET 45' }),
                config({ id: 3, finishId: 2, widthIn: 8, fullLabel: '8J × 18 · ET 45' }),
            ]
            const wrapper = mountPage({ finishes, configs })

            expect(wrapper.find('.pdp__colour-note').exists()).toBe(false)

            await wrapper.findAll('button.pdp__version')[1]!.trigger('click')
            await wrapper.findAll('.pdp__swatch')[1]!.trigger('click')

            expect(wrapper.find('.pdp__colour-note').text()).toBe('In Silber führen wir 8,5J × 18 · ET 45 nicht. Du siehst stattdessen 8J × 18 · ET 45.')

            await wrapper.findAll('.pdp__swatch')[0]!.trigger('click')

            expect(wrapper.find('.pdp__colour-note').exists()).toBe(false)
            expect(wrapper.find('.pdp__chosen').text()).toBe('Gewählt: 8,5J × 18 · ET 45')
        })

        it('keeps the amount through a size with no amounts to offer', async () => {
            const configs = [config({ id: 1, finishId: 1, amounts: AMOUNTS }), config({ id: 2, finishId: 2, amounts: [] })]
            const wrapper = mountPage({ finishes, configs })

            await wrapper.findAll('.pdp__swatch')[1]!.trigger('click')
            await wrapper.findAll('.pdp__swatch')[0]!.trigger('click')

            expect(wrapper.find('.pdp__total').text()).toBe(AMOUNTS[3]!.text)
        })
    })

    it('comes back to this wheel and version from choosing a car: the selector is told where from', () => {
        current.url = '/felgen/motec-mcr4?ausfuehrung=2&groesse=5#groessen'

        const wrapper = mountPage({ hasVehicle: false })

        expect(wrapper.find('.pdp__fit-cta').attributes('href')).toBe(`/felgen-suchen?zurueck=${encodeURIComponent('/felgen/motec-mcr4?ausfuehrung=2&groesse=5')}`)
    })

    it('offers no „Anfrage“ on a version the car may not have: nothing to enquire about', () => {
        const refused = verdict({ status: 'NOT_PERMITTED', sellable: false, reason: 'Nicht freigegeben.' })

        current.url = '/felgen/x?groesse=12'

        const wrapper = mountPage({ hasVehicle: true, configs: [config({ id: 11, widthIn: 8, verdict: verdict() }), config({ id: 12, widthIn: 8.5, inStock: false, enquiry: 'Anfrage zur Verfügbarkeit: x', verdict: refused })] })

        expect(wrapper.find('a.pdp__enquiry').exists()).toBe(false)
    })

    it('says what the prices on the versions are, beside them (D-064, D-233)', () => {
        expect(mountPage().find('.pdp__version-terms').text()).toBe('Preise pro Felge, inkl. MwSt., zzgl. Versandkosten')
    })

    it('says "Verfügbar" for a real model that can be bought, and nothing about a demo range @admin-207', () => {
        const wrapper = mountPage()

        expect(wrapper.find('.pdp__stock').text()).toBe('Verfügbar')
        expect(wrapper.find('.pdp__stock').classes()).toContain('tag--ok')
        expect(wrapper.find('.pdp__demo').exists()).toBe(false)
    })

    // D-524 (Storefront 2.1 items 1 and 8): where the tyres wait for the car's papers the shop asks the customer for no
    // figure — the button never reads „Werte eintragen“, the page offers no form, and nothing is added.
    it('never asks for the papers’ values where the tyres wait for them, and adds nothing', async () => {
        post.mockClear()
        const owed = verdict({
            status: 'UNKNOWN', label: 'Noch nicht bestätigt', sellable: false, wheelStatus: 'CONDITIONAL', wheelLabel: 'Freigegeben mit Auflagen',
            tyre: { status: 'UNKNOWN', label: 'Noch nicht bestätigt', lines: [], thresholds: [], fromVehicleData: false, owed: ['8.1', '8.2', 'T'] },
        })
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ verdict: owed })] })
        const button = wrapper.find('button.pdp__add')

        expect(button.text()).not.toBe('Werte eintragen')
        expect(wrapper.text()).not.toContain('Werte aus der Zulassungsbescheinigung eintragen')
        expect(button.attributes('disabled')).toBeDefined()

        await button.trigger('click')

        expect(post).not.toHaveBeenCalled()

        // Not available stays not available: the figures would not change that. „Anfrage“ takes the button's place (his
        // admin item 7, D-350): the contact form with the server's subject; the tag says „Nicht verfügbar“ and the
        // sentence under it the way on.
        const ENQUIRY = 'Anfrage zur Verfügbarkeit: Demo Zehnspeiche Z-01 Platinum Silber, 8,5J × 19, ET 35'
        const goneWrapper = mountPage({ hasVehicle: true, configs: [config({ verdict: owed, inStock: false, enquiry: ENQUIRY })] })
        const enquiry = goneWrapper.find('a.pdp__enquiry')

        expect(goneWrapper.find('button.pdp__add').exists()).toBe(false)
        expect(enquiry.text()).toBe('Anfrage')
        expect(new URL(enquiry.attributes('href') ?? '', 'https://shop.test').pathname).toBe('/kontakt')
        expect(new URL(enquiry.attributes('href') ?? '', 'https://shop.test').searchParams.get('betreff')).toBe(ENQUIRY)
        expect(goneWrapper.find('.pdp__unavailable').text()).toBe('Für dein Fahrzeug ist diese Felge zurzeit in keiner anderen Größe oder Farbe verfügbar.')
        expect(enquiry.attributes('aria-describedby')).toBe('pdp-unavailable')
    })

    it('offers no „Anfrage“ for a size that can be bought @admin-207', () => {
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ inStock: true, enquiry: null })] })

        expect(wrapper.find('a.pdp__enquiry').exists()).toBe(false)
        expect(wrapper.find('button.pdp__add').text()).toBe('In den Warenkorb')
    })

    // The interaction review of Groups D/E: „Wähl eine andere Größe“ only where another size sells for the car — a size
    // struck through for it, however available, is no way on.
    it('sends to another size only where one sells for the chosen car @admin-207', async () => {
        const refused = verdict({ status: 'NOT_PERMITTED', label: 'Nicht freigegeben', sellable: false, reason: 'Nicht freigegeben.' })
        const gone = config({ id: 11, inStock: false, verdict: verdict() })
        const struck = config({ id: 12, diameterIn: 20, inStock: true, verdict: refused })
        const open = config({ id: 13, diameterIn: 18, inStock: true, verdict: verdict() })

        const onlyStruck = mountPage({ hasVehicle: true, configs: [gone, struck] })
        expect(onlyStruck.find('.pdp__unavailable').text()).toBe('Für dein Fahrzeug ist diese Felge zurzeit in keiner anderen Größe oder Farbe verfügbar.')

        const withOpen = mountPage({ hasVehicle: true, configs: [gone, struck, open] })
        // The page opens on the size that sells; the unavailable one, chosen, points to it.
        expect(withOpen.find('.pdp__unavailable').exists()).toBe(false)

        const nineteen = withOpen.findAll('.pdp__chips .chip').find((chip) => chip.text().trim() === '19')
        await nineteen!.trigger('click')
        expect(withOpen.find('.pdp__unavailable').text()).toBe('Wähl eine andere Größe oder Farbe.')

        const noCar = mountPage({ configs: [config({ inStock: false, verdict: null }), config({ id: 14, diameterIn: 20, inStock: true, verdict: null })] })
        expect(noCar.find('.pdp__unavailable').exists()).toBe(false)
    })

    // D-289: where the document does not itself limit the axle load, the rim alone sells while the tyres wait for the
    // papers — „In den Warenkorb“ adds it; only the Komplettrad waits for them.
    it('adds the rim alone where it sells while the tyres wait for the papers', async () => {
        post.mockClear()
        const rim = verdict({
            status: 'UNKNOWN', label: 'Noch nicht bestätigt', sellable: false, rimSellable: true, wheelStatus: 'PERMITTED', wheelLabel: 'Freigegeben',
            tyre: { status: 'UNKNOWN', label: 'Noch nicht bestätigt', lines: [], thresholds: [], fromVehicleData: false, owed: ['8.1', '8.2', 'T'] },
        })
        const button = mountPage({ hasVehicle: true, configs: [config({ verdict: rim })] }).find('button.pdp__add')

        expect(button.text()).toBe('In den Warenkorb')
        expect(button.attributes('disabled')).toBeUndefined()

        await button.trigger('click')

        expect(post).toHaveBeenCalledTimes(1)
    })

    it('shows a demo model as Beispielsortiment, says it cannot be ordered yet, and keeps the basket usable', async () => {
        const wrapper = mountPage({ demo: true })

        expect(wrapper.find('.pdp__stock').text()).toBe('Beispielsortiment')
        expect(wrapper.find('.pdp__stock').classes()).not.toContain('tag--ok')
        expect(wrapper.find('.pdp__stock').text()).not.toContain('Verfügbar')
        expect(wrapper.find('.pdp__demo').text()).toContain('Beispielsortiment')
        expect(wrapper.find('.pdp__demo').text()).toContain('bestellen kannst du sie noch nicht')

        const button = wrapper.find('button.pdp__add')
        expect(button.text()).toBe('In den Warenkorb')
        expect(button.attributes('disabled')).toBeUndefined()

        await button.trigger('click')

        expect(post).toHaveBeenCalledTimes(1)
        expect(post.mock.calls[0]?.[0]).toBe('/warenkorb')
    })

    it('preselects four, prices the four beside the stepper as „4 × 229,00 € = 916,00 €“, and adds exactly the amount on screen @kunde-17 @kunde-14', async () => {
        const wrapper = mountPage({ configs: [config({ priceCents: 22_900, price: `229,00${NNBSP}€`, amounts: AMOUNTS })] })
        const less = wrapper.find('button[aria-label="Anzahl verringern"]')
        const more = wrapper.find('button[aria-label="Anzahl erhöhen"]')

        expect(wrapper.find('.amt output').text()).toBe('4')
        expect(wrapper.find('.pdp__total').text()).toBe(`916,00${NNBSP}€`)
        expect(wrapper.find('.pdp__each').text()).toBe(`4 × 229,00${NNBSP}€ = 916,00${NNBSP}€, inkl. MwSt., zzgl. Versandkosten`)

        for (let i = 0; i < 3; i++) {
            await less.trigger('click')
        }

        expect(wrapper.find('.pdp__total').text()).toBe(`229,00${NNBSP}€`)
        expect(wrapper.find('.pdp__each').text()).toBe(`1 × 229,00${NNBSP}€ = 229,00${NNBSP}€, inkl. MwSt., zzgl. Versandkosten`)
        expect(less.attributes('disabled')).toBeDefined()

        await wrapper.find('button.pdp__add').trigger('click')

        expect(post).toHaveBeenCalledTimes(1)
        expect(forms.find((f) => f.kind === 'WHEEL')?.quantity).toBe(1)

        // Up to the largest amount the page offers, and no further — never capped by a count (D-299).
        for (let i = 0; i < 9; i++) {
            await more.trigger('click')
        }

        expect(wrapper.find('.amt output').text()).toBe('8')
        expect(wrapper.find('.pdp__total').text()).toBe(`1.832,00${NNBSP}€`)
        expect(more.attributes('disabled')).toBeDefined()
    })

    it('never brings the amount down to a count: a size is available or not @kunde-17 @admin-207', () => {
        const wrapper = mountPage({ configs: [config({ priceCents: 22_900, price: `229,00${NNBSP}€`, amounts: AMOUNTS })] })

        expect(wrapper.find('.amt output').text()).toBe('4')
        expect(wrapper.find('.pdp__total').text()).toBe(`916,00${NNBSP}€`)
    })

    it('never shows demo stock as sold-out stock in the positive colour', () => {
        const wrapper = mountPage({ demo: true, configs: [config({ inStock: false })] })

        expect(wrapper.find('.pdp__stock').text()).toBe('Beispielsortiment · nicht verfügbar')
        expect(wrapper.find('.pdp__stock').classes()).toContain('tag--unknown')
    })

    it('adds a Traglast row only for a verified load rating', () => {
        const without = mountPage()
        const labels = without.findAll('.spec__row dt').map((dt) => dt.text())
        expect(labels).not.toContain('Traglast')

        const withLoad = mountPage({ configs: [config({ maxLoadKg: 620 })] })
        const row = withLoad.findAll('.spec__row').find((r) => r.find('dt').text() === 'Traglast')

        expect(row).toBeDefined()
        expect(row?.find('dd').text()).toBe(`620${NNBSP}kg`)
    })

    it('names the bore plainly until a car is chosen, and as the rim\'s own once one is', () => {
        const alone = specs(mountPage())

        expect(alone['Mittenlochbohrung']).toBe('66,5 mm')
        expect(alone['Mittenlochbohrung der Felge']).toBeUndefined()
        expect(alone['Mittenlochbohrung für dein Fahrzeug']).toBeUndefined()

        // A verdict that states no bore leaves the rim's figure as the only one — and renames it,
        // so it can never be read as something the document said about this car.
        const chosen = specs(mountPage({ hasVehicle: true, configs: [config({ verdict: verdict() })] }))

        expect(chosen['Mittenlochbohrung der Felge']).toBe('66,5 mm')
        expect(chosen['Mittenlochbohrung']).toBeUndefined()
        expect(chosen['Mittenlochbohrung für dein Fahrzeug']).toBeUndefined()
    })

    it('shows the bore the document states for the chosen car above the rim\'s own, and says which is which', () => {
        const wrapper = mountPage({
            hasVehicle: true,
            configs: [config({ verdict: verdict({ centreBore: '66,6 mm', centreBoreSource: 'DOCUMENT' }) })],
        })
        const rows = specs(wrapper)

        expect(rows['Mittenlochbohrung für dein Fahrzeug']).toBe('66,6 mm')
        expect(rows['Mittenlochbohrung der Felge']).toBe('66,5 mm')

        // The document's figure comes first, is credited to the document, and is marked so a
        // page translator cannot rewrite it.
        const doc = wrapper.find('.spec__row--doc')
        expect(doc.find('.spec__hint').text()).toBe('laut Gutachten')
        expect(doc.find('dd').attributes('translate')).toBe('no')
        expect(wrapper.findAll('.spec__row').indexOf(doc)).toBeLessThan(
            wrapper.findAll('.spec__row').findIndex((r) => r.find('dt').text() === 'Mittenlochbohrung der Felge')
        )
    })

    it('names no bore for the car where the documents disagree, and says so', () => {
        const wrapper = mountPage({
            hasVehicle: true,
            configs: [config({ verdict: verdict({ centreBore: null, centreBoreSource: 'CONFLICTING' }) })],
        })

        expect(wrapper.find('.spec__row--doc').exists()).toBe(false)
        expect(specs(wrapper)['Mittenlochbohrung der Felge']).toBe('66,5 mm')
        expect(wrapper.find('.pdp__specs-note').text()).toContain(
            'Für dein Fahrzeug nennen die Gutachten unterschiedliche Mittenlochbohrungen.'
        )
    })

    it('adds a Hump row only for a record that holds a designation', () => {
        expect(specs(mountPage())['Hump']).toBe('H2')
        expect(specs(mountPage({ configs: [config({ hump: null })] }))['Hump']).toBeUndefined()
        expect(specs(mountPage({ configs: [config({ hump: undefined })] }))['Hump']).toBeUndefined()
    })

    it('fills the details with the rest of what the record holds, and nothing it does not', () => {
        const rows = specs(mountPage({ configs: [config({ weightG: 8_600, maxLoadKg: 620 })] }))

        expect(rows).toMatchObject({
            'Größe': '8,5J × 19 · ET 45',
            'Lochkreis': '5 × 112',
            'Einpresstiefe (ET)': '45\u202fmm',
            'Hump': 'H2',
            'Farbe': 'Light Grey D5',
            'Speichen': '5',
            'Gewicht pro Felge': '8,6\u202fkg',
            'Traglast': `620${NNBSP}kg`,
            'KBA-Nummer': '53810',
            'Artikelnummer': 'MO-MCR4-8519-45',
        })

        // A record that holds no weight, no load rating and no KBA number shows none of the three.
        const bare = specs(mountPage({ configs: [config({ weightG: null, maxLoadKg: null, kbaNumber: null })] }))

        expect(bare['Gewicht pro Felge']).toBeUndefined()
        expect(bare['Traglast']).toBeUndefined()
        expect(bare['KBA-Nummer']).toBeUndefined()
    })

    it('opens the main photograph large in a dialog, and Escape closes it', async () => {
        const wrapper = mountPage()

        const trigger = wrapper.find('button.pdp__zoom')
        expect(trigger.exists()).toBe(true)
        expect(trigger.attributes('aria-haspopup')).toBe('dialog')
        expect(trigger.attributes('aria-label')).toContain('Foto vergrößern')
        expect(document.querySelector('[role="dialog"]')).toBeNull()

        await trigger.trigger('click')
        await flushPromises()

        const dialog = document.querySelector('[role="dialog"]')
        expect(dialog).not.toBeNull()
        expect(dialog?.textContent).toContain('MOTEC MCR4 Ultimate in Light Grey D5')
        expect(dialog?.querySelector('img')?.getAttribute('alt')).toBe('MOTEC MCR4 Ultimate in Light Grey D5, Ansicht von vorn')
        expect(dialog?.querySelector('button[aria-label="Schließen"]')).not.toBeNull()

        document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        await nextTick()
        await flushPromises()

        expect(document.querySelector('[role="dialog"]')).toBeNull()
    })

    it('says which size the photograph is of when the size on screen carries another approval', async () => {
        // The Borbet DB8GT2's photographs show KBA 53841 on the wheel: the 18-inch. The 19-inch is ABE 55255.
        const wrapper = mountPage({
            finishes: [{ id: 1, name: 'Schwarz matt', hex: null, artFinish: 'black', image: { ...photo, stamp: '53841' } }],
            configs: [
                config({ id: 12, diameterIn: 19, sizeLabel: '8,5J × 19 · ET 35', kbaNumber: '55255' }),
                config({ id: 11, diameterIn: 18, sizeLabel: '8,5J × 18 · ET 35', kbaNumber: '53841', sku: 'BOR-18' }),
            ],
        })

        const note = () => wrapper.find('.pdp__photo-note')

        await wrapper.findAll('button[aria-pressed]').find((b) => b.text().includes('18'))?.trigger('click')
        expect(note().exists()).toBe(false)

        await wrapper.findAll('button[aria-pressed]').find((b) => b.text().includes('19'))?.trigger('click')
        expect(note().text()).toBe('Abbildung zeigt die 18-Zoll-Ausführung.')
    })

    it('says a struck-through size is not approved only where a document says so (R-07)', () => {
        const note = (status: 'NOT_PERMITTED' | 'UNKNOWN'): string =>
            mountPage({
                hasVehicle: true,
                configs: [config({ id: 12, diameterIn: 19, verdict: verdict({ status, label: status, sellable: false }) }), config({ id: 11, diameterIn: 18, sizeLabel: '8,5J × 18 · ET 45', sku: 'X-18', verdict: verdict() })],
            }).find('.pdp__note').text()

        expect(note('NOT_PERMITTED')).toBe('Durchgestrichene Größen sind für dein Fahrzeug nicht freigegeben.')
        expect(note('UNKNOWN')).toBe('Für durchgestrichene Größen liegt uns für dein Fahrzeug keine Freigabe vor.')
    })

    // Beside a Gutachten on record, „keine Freigabe“ says what no record says (D-214, D-405, R-17).
    it('says a struck-through size is unconfirmed where a paper names the car and something is open', () => {
        const sized = (...rows: Array<Partial<ConfigVerdict>>): string =>
            mountPage({
                hasVehicle: true,
                configs: [...rows.map((v, i) => config({ id: 20 + i, widthIn: 8 + i, diameterIn: 19, verdict: verdict({ sellable: false, ...v }) })), config({ id: 11, diameterIn: 18, verdict: verdict() })],
            }).find('.pdp__note').text()
        const open = { status: 'UNKNOWN' as const, reasonCode: 'TYRE_SIZES_NOT_RECORDED' }
        const none = { status: 'UNKNOWN' as const, reasonCode: 'NO_DOCUMENT' }
        const refused = { status: 'NOT_PERMITTED' as const }

        expect(sized(open)).toBe('Durchgestrichene Größen können wir für dein Fahrzeug noch nicht bestätigen.')
        expect(sized(open, refused)).toBe('Durchgestrichene Größen sind für dein Fahrzeug nicht freigegeben, oder wir können sie noch nicht bestätigen.')
        expect(sized(open, none)).toBe('Für durchgestrichene Größen liegt uns für dein Fahrzeug keine Freigabe vor, oder wir können sie noch nicht bestätigen.')
        expect(sized(open, none, refused)).toBe('Durchgestrichene Größen: für dein Fahrzeug nicht freigegeben, keine Freigabe vorliegend oder noch nicht bestätigt.')
    })

    it('draws the wheel without a zoom when there is no photograph', () => {
        const wrapper = mountPage({ finishes: [{ id: 1, name: 'Silber', hex: null, artFinish: 'silver', image: null }] })

        expect(wrapper.find('button.pdp__zoom').exists()).toBe(false)
    })

    /* ── Nur Felgen | Komplettrad (#18) ──────────────────────────────────────────────── */

    async function chooseSet(wrapper: VueWrapper): Promise<void> {
        await wrapper.find('input[name="pdp-mode"][value="komplettrad"]').setValue()
    }

    // D-487, the client's round of 18.11.2026, item 3: the rim's plain green answer is not what a Komplettrad buyer buys.
    // `hint: 'yellow'` as the server sends it for every verdict without a coded Auflage — the preview showed the box
    // while the fixture had no hint.
    it('hides the plain green RIMIFY-Check with Kompletträder, keeps its PDF and share link, and brings it back with Nur Felgen', async () => {
        sharedVehicle.value = { id: 3, label: 'BMW 3er E46 330Ci', short: 'BMW 330Ci' }

        try {
            const document = { number: '53810', issuer: 'KBA', kind: 'ABE', pdf: { url: '/storage/a.pdf#page=2', page: 2 } }
            const green = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad(), verdict: verdict({ document, hint: 'yellow' } as Partial<ConfigVerdict>) })] })

            expect(green.find('.rcheck-panel').exists()).toBe(true)

            await chooseSet(green)

            expect(green.find('.rcheck-panel').exists()).toBe(false)
            expect(green.find('[data-check-links] a').text()).toBe('Gutachten öffnen (PDF, Seite 2)')
            expect(green.find('[data-check-links] .rcb__issue').text()).toBe('RIMIFY-Check drucken oder teilen')

            await green.find('input[name="pdp-mode"][value="felgen"]').setValue()

            expect(green.find('.rcheck-panel').exists()).toBe(true)

            // Anything but plain green stays in Komplettrad mode too: an Auflage, a colour, a no.
            // The deep check of 21.11.2026 (1.4): „Noch nicht bestätigt“ too — no warning is hidden in either mode.
            for (const other of [verdict({ status: 'CONDITIONAL', conditions: ['Bördeln der Radläufe erforderlich.'] }), verdict({ status: 'CONDITIONAL', hint: 'red', conditions: ['x'] } as Partial<ConfigVerdict>), verdict({ status: 'NOT_PERMITTED', sellable: false }), verdict({ status: 'UNKNOWN', sellable: false, label: 'Noch nicht bestätigt' } as Partial<ConfigVerdict>)]) {
                const page = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad(), verdict: other })] })

                await chooseSet(page)

                expect(page.find('.rcheck-panel').exists()).toBe(true)
                expect(page.find('[data-check-links]').exists()).toBe(false)
            }
        } finally {
            sharedVehicle.value = null
        }
    })

    // The deep check of 21.11.2026 (1.3, D-494): with several PDFs the dropdown stays one press away in „Kompletträder“, where the
    // plain green box makes way.
    it('keeps the dropdown of several PDFs where the plain green box makes way', async () => {
        sharedVehicle.value = { id: 3, label: 'BMW 3er E46 330Ci', short: 'BMW 330Ci' }

        try {
            const files = [
                { label: 'Gutachten', date: '02.07.2025', url: '/storage/a.pdf#page=2', page: 2, main: true },
                { label: 'Nachtrag 1', date: '01.08.2025', url: '/storage/b.pdf', page: null, main: false },
                { label: 'Anlage', date: null, url: '/storage/c.pdf', page: null, main: false },
            ]
            const document = { number: '53810', issuer: 'KBA', kind: 'ABE', pdf: { url: '/storage/a.pdf#page=2', page: 2 }, files }
            const page = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad(), verdict: verdict({ document, hint: 'yellow' } as Partial<ConfigVerdict>) })] })

            await chooseSet(page)

            const list = page.find('[data-check-links] details[data-document-files]')
            expect(list.find('summary').text()).toBe('Gutachten öffnen (3 PDFs)')
            expect(list.findAll('a').map((a) => a.attributes('target'))).toEqual(['_blank', '_blank', '_blank'])
            expect(list.findAll('a').map((a) => a.find('span').text())).toEqual(['Gutachten', 'Nachtrag 1', 'Anlage'])
        } finally {
            sharedVehicle.value = null
        }
    })

    it('asks Nur Felgen or Komplettrad, and starts with the rims alone @kunde-18', () => {
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad() })] })
        const modes = wrapper.findAll('.bmc-tile')

        expect(wrapper.find('.pdp__mode legend').text()).toBe('Was möchtest du bestellen?')
        expect(modes.map((m) => m.find('.bmc-tile__name').text())).toEqual(['Nur Felgen', 'Kompletträder'])
        expect(modes[1]!.find('.bmc-tile__sub').text()).toMatch(/^Mit Reifen, fertig montiert\s+ab 965,00 € pro Rad$/)
        expect(modes[1]!.find('.bmc-tile__price').text()).toBe('ab 965,00 € pro Rad')
        expect((wrapper.find('input[value="felgen"]').element as HTMLInputElement).checked).toBe(true)
        // No way on to the tyres while the rims alone are chosen.
        expect(wrapper.find('.pdp__next').exists()).toBe(false)
        expect(wrapper.find('button.pdp__add').text()).toBe('In den Warenkorb')
    })

    it('leads a Komplettrad on to its steps from the size on screen, says what it starts from, and adds nothing from here @kunde-18', async () => {
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad(), amounts: AMOUNTS })] })
        await chooseSet(wrapper)

        const next = wrapper.find('.pdp__next')

        expect(next.text()).toContain('Weiter zum Komplettrad')
        expect(next.attributes('href')).toBe('/komplettraeder?groesse=11')
        expect(wrapper.find('.pdp__total').text()).toBe('ab 965,00 €')
        expect(wrapper.find('.pdp__each').text()).toBe('pro Rad, Komplettrad mit Montage, inkl. MwSt., zzgl. Versandkosten')
        expect(wrapper.text()).not.toContain('Ohne Montage und Auswuchten')
        // A set is four, chosen in the steps: no amount stepper, no tyre list, and no basket button here.
        expect(wrapper.find('.amt').exists()).toBe(false)
        expect(wrapper.find('button.pdp__add').exists()).toBe(false)
        expect(post).not.toHaveBeenCalled()
    })

    it('promises no mounting beside a fee nobody has named: the line under the price says what is left out, and nothing above contradicts it', async () => {
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad({ priceOpen: true }), amounts: AMOUNTS })] })

        await chooseSet(wrapper)

        expect(wrapper.find('.pdp__each').text()).toBe('pro Rad, Komplettrad, inkl. MwSt., zzgl. Versandkosten')
        expect(wrapper.text()).toContain('Ohne Montage und Auswuchten')
    })

    it('keeps the amount of rims when switching to Komplettrad and back, and adds rims without a tyre @kunde-18', async () => {
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ priceCents: 22_900, price: `229,00${NNBSP}€`, komplettrad: komplettrad(), amounts: AMOUNTS })] })

        await wrapper.find('button[aria-label="Anzahl verringern"]').trigger('click')
        await wrapper.find('button[aria-label="Anzahl verringern"]').trigger('click')
        await chooseSet(wrapper)
        await wrapper.find('input[name="pdp-mode"][value="felgen"]').setValue()

        expect(wrapper.find('.amt output').text()).toBe('2')
        expect(wrapper.find('.pdp__total').text()).toBe(`458,00${NNBSP}€`)

        await wrapper.find('button.pdp__add').trigger('click')
        expect(forms.find((form) => form.kind === 'WHEEL')).toMatchObject({ tyreVariantId: null, quantity: 2 })
    })

    it('shows a refusal with a route forward instead of an empty Komplettrad choice, and adds nothing @kunde-25 @kunde-18', async () => {
        const sentence =
            'Für ein Komplettrad brauchen wir zuerst dein Fahrzeug – erst dann wissen wir, welche Reifengrößen für dich freigegeben sind.'
        const wrapper = mountPage({
            configs: [config({ komplettrad: komplettrad({ refusal: sentence, refusalCode: 'NO_VEHICLE', minSentence: null, tyres: [] }) })],
        })
        await chooseSet(wrapper)

        expect(wrapper.find('.kr-refusal').text()).toContain(sentence)
        expect(wrapper.find('.kr-refusal a[href^="/felgen-suchen"]').text()).toBe('Fahrzeug wählen')
        expect(wrapper.find('.pdp__next').exists()).toBe(false)
        expect(wrapper.find('button.pdp__add').text()).toBe('Komplettrad gerade nicht möglich')
        expect(wrapper.find('button.pdp__add').attributes('disabled')).toBeDefined()
        // No link that only pointed at the page's own button (#25).
        expect(wrapper.text()).not.toContain('Nur die Felgen bestellen')
    })

    it('sends nothing of a Komplettrad with rims: no tyre, no colour, no sensors (#15) @kunde-15', async () => {
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad(), amounts: AMOUNTS })] })

        await wrapper.find('button.pdp__add').trigger('click')

        const sent = forms.find((f) => f.kind === 'WHEEL')

        expect(sent).toMatchObject({ tyreVariantId: null })
        expect(sent).not.toHaveProperty('weightColourId')
        expect(sent).not.toHaveProperty('rdks')
    })

    it('starts another choice clean: a refusal of the last add goes with the mode it was made under', async () => {
        const wrapper = mountPage({ hasVehicle: true, configs: [config({ komplettrad: komplettrad() })] })
        const form = forms.find((f) => f.kind === 'WHEEL')

        ;(form?.errors as Record<string, string>).tyreVariantId = 'Dieser Reifen ist zurzeit nicht verfügbar.'
        await nextTick()
        expect(wrapper.find('.pdp__add-error').exists()).toBe(true)

        await chooseSet(wrapper)
        expect(wrapper.find('.pdp__add-error').exists()).toBe(false)
    })

    it('starts another amount clean too: a refusal about the shelf was about the amount it was made with (PDP-09)', async () => {
        const wrapper = mountPage({ configs: [config({ amounts: AMOUNTS })] })
        const form = forms.find((f) => f.kind === 'WHEEL')

        ;(form?.errors as Record<string, string>).wheelConfigId = 'Von dieser Felge haben wir 12 Stück auf Lager, davon hast du schon 12 im Warenkorb.'
        await nextTick()
        expect(wrapper.find('.pdp__add-error').exists()).toBe(true)

        await wrapper.find('button[aria-label="Anzahl verringern"]').trigger('click')
        expect(wrapper.find('.pdp__add-error').exists()).toBe(false)
    })

    it('keeps the stock line where a Komplettrad has no price to show', async () => {
        const wrapper = mountPage({
            configs: [config({ komplettrad: komplettrad({ refusal: 'Ein Satz.', refusalCode: 'NO_TYRE_AVAILABLE', tyres: [] }) })],
        })
        await chooseSet(wrapper)

        expect(wrapper.find('.pdp__total').exists()).toBe(false)
        expect(wrapper.find('.pdp__stock').text()).toBe('Verfügbar')
    })

    it('leads on where only front and rear in different sizes stand, never a dead button or „four alike“ above them @kunde-20', async () => {
        // The E90's 19 Zoll on ABE 55255: front and rear sizes differ, the table V19 prints the pairs.
        // Each combination with the tyres its axles offer and its cheapest set, worked out on the server (D-532).
        const stocked = { tyres: { front: 1, rear: 1 }, from: { forFourCents: 388_000, forFour: '3.880,00 €' } }
        const bare = { tyres: { front: 1, rear: 0 }, from: null }
        const mischbereifung = (shelf: typeof stocked | typeof bare) => ({
            refusal: null,
            refusalCode: null,
            perAxle: 2,
            rules: null,
            sourcePage: 12,
            priceOpen: false,
            pairs: [
                { key: '1', slug: '225-35R19_255-30R19', number: 1, front: '225/35 R19', rear: '255/30 R19', minSentence: 'Vorne mindestens 88Y, hinten 92Y.', ...shelf },
            ],
        })
        const staggered = 'Vorne und hinten sind für dein Fahrzeug unterschiedliche Reifengrößen freigegeben – vier gleiche Reifen gibt es dafür nicht.'
        const page = (shelf: typeof stocked | typeof bare) => mountPage({
            hasVehicle: true,
            configs: [config({ komplettrad: komplettrad({ refusal: staggered, refusalCode: 'STAGGERED_LAYOUT', tyres: [] }), mischbereifung: mischbereifung(shelf) })],
        })
        const wrapper = page(stocked)

        await chooseSet(wrapper)

        expect(wrapper.find('.pdp__next').attributes('href')).toBe('/komplettraeder?groesse=11')
        expect(wrapper.find('.pdp__total').text()).toBe('ab 3.880,00 €')
        expect(wrapper.find('.pdp__each').text()).toContain('für 2 + 2')
        expect(wrapper.text()).not.toContain('vier gleiche Reifen gibt es dafür nicht')

        // Pairs with no tyre on the shelf: what is missing, with the way on — still not „four alike“.
        const empty = page(bare)

        await chooseSet(empty)

        expect(empty.find('.pdp__next').exists()).toBe(false)
        expect(empty.text()).not.toContain('vier gleiche Reifen gibt es dafür nicht')
        expect(empty.find('.kr-refusal').text()).toContain('Reifen')
    })

    it('prints the server\'s refusal of an add under the button', async () => {
        const wrapper = mountPage()
        const form = forms.find((f) => f.kind === 'WHEEL')

        ;(form?.errors as Record<string, string>).tyreVariantId = 'Dieser Reifen ist zurzeit nicht verfügbar.'
        await nextTick()

        expect(wrapper.find('.pdp__add-error').attributes('role')).toBe('alert')
        expect(wrapper.find('.pdp__add-error').text()).toBe('Dieser Reifen ist zurzeit nicht verfügbar.')
    })
})

describe('„Nur Felgen“: single sizes only, front and rear different as Kompletträder (D-529, Storefront 2.1 item 16)', () => {
    const nineteen = config()
    const rear = config({ id: 13, widthIn: 9.5, etMm: 40, sizeLabel: '9,5J × 19 · ET 40', versionLabel: 'Breite 9,5J · ET 40 · Lochkreis 5 × 112', fullLabel: '9,5J × 19 · ET 40 · LK 5 × 112 · 66,5 mm', onlyInSet: true, priceCents: 89_600, price: '896,00 €' })
    const set = {
        key: '11-13', frontId: 11, rearId: 13, finishId: 1, diameters: [19],
        label: 'Vorne 2 × 8,5J × 19 ET 45 · Hinten 2 × 9,5J × 19 ET 40', axles: ['Vorne 2 × 8,5J × 19 ET 45', 'Hinten 2 × 9,5J × 19 ET 40'], bolt: '5 × 112',
        frontFull: '8,5J × 19 · ET 45 · LK 5 × 112', rearFull: '9,5J × 19 · ET 40 · LK 5 × 112',
        priceCents: 338_400, price: '3.384,00 €', priceNote: 'für 4 Felgen', inStock: true, enquiry: null, verdict: null,
    }

    afterEach(() => {
        current.url = '/felgen/motec-mcr4'
        sharedVehicle.value = null
    })

    it('offers no set in Nur Felgen, says once where they are, and shows them in Kompletträder', async () => {
        const wrapper = mountPage({ configs: [nineteen, rear], wheelSets: [set] } as never)

        expect(wrapper.find('[data-wheel-sets]').exists()).toBe(false)
        expect(wrapper.find('[data-sets-hint]').text()).toBe('Vorne und hinten verschiedene Größen gibt es als Kompletträder.')

        await wrapper.find('[data-sets-hint] button').trigger('click')
        await nextTick()

        expect(wrapper.find('[data-wheel-sets]').exists()).toBe(true)
        expect(wrapper.find('[data-sets-hint]').exists()).toBe(false)
        expect(replaced.at(-1)?.url).toContain('modus=komplettrad')
    })

    it('strikes the set\'s version for one axle through, named by it, and never offers it', async () => {
        sharedVehicle.value = { id: 5, label: 'BMW 330CI' }
        const wrapper = mountPage({ configs: [nineteen, rear], wheelSets: [set], hasVehicle: true } as never)

        expect(wrapper.findAll('.pdp__versions:not(.pdp__versions--others) .pdp__version').map((v) => v.find('.pdp__version-spec').text())).toEqual(['Breite 8,5J · ET 45 · Lochkreis 5 × 112'])

        await wrapper.find('.pdp__version-more').trigger('click')

        expect(wrapper.find('.pdp__version--struck .pdp__version-why').text()).toBe('nur für die Hinterachse freigegeben')
    })

    it('says of a colour the car may have only front and rear different that it is one axle\'s, with no answer of its own and the way on', async () => {
        sharedVehicle.value = { id: 5, label: 'BMW 330CI' }
        const front = config({ id: 11, onlyInSet: true, verdict: { ...config().verdict!, tyreSizesFront: ['225/35 R19'], tyreSizesRear: [] } as never })
        const wrapper = mountPage({ configs: [front, rear], wheelSets: [set], hasVehicle: true } as never)

        expect(wrapper.find('[data-axle-only]').text()).toBe('Diese Ausführung ist für dein Fahrzeug nur für die Vorderachse freigegeben. Vorne und hinten verschieden gibt es diese Felge als Kompletträder.')
        expect(wrapper.find('[data-rimify-check]').exists()).toBe(false)
        expect(wrapper.find('.pdp__add').attributes('disabled')).toBeDefined()
        expect(wrapper.find('[data-sets-hint]').exists()).toBe(false)

        await wrapper.find('[data-axle-only] button').trigger('click')
        await nextTick()

        expect(wrapper.find('[data-axle-only]').exists()).toBe(false)
        expect(wrapper.find('[data-set-chosen]').text()).toContain('Vorne: 8,5J × 19 · ET 45')
        expect(wrapper.find('[data-rimify-check]').exists()).toBe(true)
    })

    it('opens an old link to a set on the first fitting single size, without an error', () => {
        current.url = '/felgen/motec-mcr4?ausfuehrung=1&groesse=13&satz=11-13'
        const wrapper = mountPage({ configs: [nineteen, rear], wheelSets: [set] } as never)

        expect(wrapper.find('[data-set-chosen]').exists()).toBe(false)
        expect(wrapper.find('.pdp__chosen').text()).toContain('8,5J × 19 · ET 45')
        expect(wrapper.find('.pdp__add-error').exists()).toBe(false)
    })

    it('opens a link that names Kompletträder on that mode, with the set it names', () => {
        current.url = '/felgen/motec-mcr4?ausfuehrung=1&groesse=11&satz=11-13&modus=komplettrad'
        const wrapper = mountPage({ configs: [nineteen, rear], wheelSets: [set] } as never)

        expect(wrapper.find('.pdp__mode .bmc-tile--on').text()).toContain('Kompletträder')
        expect(wrapper.find('[data-set-chosen]').text()).toContain('Hinten: 9,5J × 19 · ET 40')
    })
})

describe('A1: one dropdown of dimensions and combinations, behind the D6 switch (D-509)', () => {
    const nineteen = config()
    const eighteen = config({ id: 12, diameterIn: 18, widthIn: 8, etMm: 35, sizeLabel: '8J × 18 · ET 35', versionLabel: 'Breite 8J · ET 35 · Lochkreis 5 × 112', fullLabel: '8J × 18 · ET 35 · LK 5 × 112 · 66,5 mm', priceCents: 69_600, price: '696,00 €' })
    const rear = config({ id: 13, widthIn: 9.5, etMm: 40, sizeLabel: '9,5J × 19 · ET 40', versionLabel: 'Breite 9,5J · ET 40 · Lochkreis 5 × 112', fullLabel: '9,5J × 19 · ET 40 · LK 5 × 112 · 66,5 mm', onlyInSet: true, priceCents: 89_600, price: '896,00 €' })
    const refused = config({ id: 14, diameterIn: 20, widthIn: 9, etMm: 30, sizeLabel: '9J × 20 · ET 30', versionLabel: 'Breite 9J · ET 30 · Lochkreis 5 × 112', fullLabel: '9J × 20 · ET 30 · LK 5 × 112 · 66,5 mm', verdict: verdict({ status: 'NOT_PERMITTED', sellable: false, reason: 'Für dein Fahrzeug nicht freigegeben.' }) })
    const set = {
        key: '11-13', frontId: 11, rearId: 13, finishId: 1, diameters: [19],
        label: 'Vorne 2 × 8,5J × 19 ET 45 · Hinten 2 × 9,5J × 19 ET 40', axles: ['Vorne 2 × 8,5J × 19 ET 45', 'Hinten 2 × 9,5J × 19 ET 40'], bolt: '5 × 112',
        frontFull: '8,5J × 19 · ET 45 · LK 5 × 112', rearFull: '9,5J × 19 · ET 40 · LK 5 × 112',
        priceCents: 338_400, price: '3.384,00 €', priceNote: '2 × 796,00 € + 2 × 896,00 €', inStock: true, enquiry: null, verdict: null,
    }

    beforeEach(() => {
        sharedSwitches.value = { d6: true }
    })
    afterEach(() => {
        sharedSwitches.value = { d6: false }
    })

    const select = (wrapper: VueWrapper) => wrapper.find('[data-d6-select] select')
    type Listed = [string | undefined, { text: string; disabled: boolean }[]]
    const groups = (wrapper: VueWrapper): Listed[] =>
        select(wrapper)
            .findAll('optgroup')
            .map((g): Listed => [g.attributes('label'), g.findAll('option').map((o) => ({ text: o.text(), disabled: o.attributes('disabled') !== undefined }))])

    it('is off by default: the chips and the version tiles, no dropdown', () => {
        sharedSwitches.value = { d6: false }
        const wrapper = mountPage({ configs: [nineteen, eighteen] })

        expect(wrapper.find('[data-d6-select]').exists()).toBe(false)
        expect(wrapper.find('.pdp__chips').exists()).toBe(true)
    })

    it('lists every dimension at once for Nur Felgen, by diameter, each with its price per rim — and chooses as a chip does', async () => {
        const wrapper = mountPage({ configs: [nineteen, eighteen] })

        expect(wrapper.find('.pdp__chips').exists()).toBe(false)
        expect(wrapper.find('[data-d6-select] label').text()).toBe('Ausführung')
        expect(groups(wrapper)).toEqual([
            ['18 Zoll', [{ text: 'Breite 8J · ET 35 · Lochkreis 5 × 112 · 696,00 € pro Felge', disabled: false }]],
            ['19 Zoll', [{ text: 'Breite 8,5J · ET 45 · Lochkreis 5 × 112 · 796,00 € pro Felge', disabled: false }]],
        ])

        await select(wrapper).setValue('v:12')
        await nextTick()

        expect((select(wrapper).element as HTMLSelectElement).value).toBe('v:12')
        expect(wrapper.find('.pdp__chosen').text()).toContain('8J × 18 · ET 35')
    })

    it('lists single sizes only for Nur Felgen: the set\'s rear version struck and named by its axle, never a choice (D-529)', () => {
        const wrapper = mountPage({ configs: [nineteen, rear], wheelSets: [set] } as never)
        const listed = groups(wrapper)

        // Storefront 2.1 item 16: front and rear different only as Kompletträder.
        expect(listed.map(([label]) => label)).toEqual(['19 Zoll', 'Nicht für dein Fahrzeug'])
        expect(listed[1]?.[1]).toEqual([{ text: '19 Zoll · Breite 9,5J · ET 40 · Lochkreis 5 × 112 – nur für die Hinterachse freigegeben', disabled: true }])
        expect(JSON.stringify(listed)).not.toContain('für 4 Felgen')
    })

    it('chooses a front/rear set as one thing in Kompletträder', async () => {
        const wrapper = mountPage({ configs: [nineteen, rear], wheelSets: [set] } as never)
        const tile = wrapper.findAll('.pdp__mode label').find((b) => b.text().includes('Kompletträder'))
        await tile?.find('input').setValue(true)
        await nextTick()

        await select(wrapper).setValue('s:11-13')
        await nextTick()

        expect(wrapper.find('[data-set-chosen]').text()).toContain('Vorne: 8,5J × 19 · ET 45')
        expect(wrapper.find('[data-set-chosen]').text()).toContain('Hinten: 9,5J × 19 · ET 40')
        // Nur Felgen has nothing to say a price for while a set is chosen: it sells no set.
        expect(wrapper.find('.pdp__mode .bmc-tile').text()).not.toContain('€')
    })

    it('reads „Kombination“ for Kompletträder: four alike first, then the sets', async () => {
        const wrapper = mountPage({ configs: [nineteen, rear], wheelSets: [set] } as never)
        await wrapper.find('.pdp__mode .bmc-tile:last-child').trigger('click').catch(() => undefined)
        const tile = wrapper.findAll('.pdp__mode button, .pdp__mode [role="radio"], .pdp__mode label').find((b) => b.text().includes('Kompletträder'))
        await tile?.trigger('click')
        await nextTick()

        expect(wrapper.find('[data-d6-select] label').text()).toBe('Kombination')
        expect(groups(wrapper).map(([label]) => label)).toEqual(['19 Zoll · vier gleiche Räder', 'Vorne und hinten verschieden'])
        expect(groups(wrapper)[0]?.[1][0]?.text).toMatch(/^4 × Breite 8,5J · ET 45/)
        // One unit in one list (D-515): never „für 2 + 2“ beside „pro Rad“; a set of two versions waits for its tyres.
        const texts = groups(wrapper).flatMap(([, options]) => options.map((o) => o.text))
        expect(texts.filter((t) => /pro Rad|2 \+ 2/.test(t))).toEqual([])
        expect(groups(wrapper)[1]?.[1][0]?.text).toBe('Vorne 2 × 8,5J × 19 ET 45 · Hinten 2 × 9,5J × 19 ET 40 · Preis nach der Reifenwahl')
    })

    it('keeps a version the car may not have in the list, disabled, with its reason', () => {
        sharedVehicle.value = { id: 5, label: 'BMW 330CI' }
        const wrapper = mountPage({ configs: [nineteen, refused], hasVehicle: true })
        sharedVehicle.value = null
        const last = groups(wrapper).at(-1)

        expect(last?.[0]).toBe('Nicht für dein Fahrzeug')
        expect(last?.[1]).toEqual([{ text: '20 Zoll · Breite 9J · ET 30 · Lochkreis 5 × 112 – nicht freigegeben', disabled: true }])
    })
})

/* B4 (D-538): with no text changed in Inhalte › Texte, the page reads exactly as before the texts became editable. */
describe('B4 · the page as before, while no text is changed', () => {
    it('renders the same markup', async () => {
        expect(stableHtml(mountPage().html())).toMatchSnapshot()
    })
})
