import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { BasketLine, BasketTotals } from '../../types/rimify'
import { stableHtml } from '../../texts/stableHtml'

/*
 * The basket (ACCURACY.md D4, D7; findings #38, #39): no carrier, shipping named and left out of
 * the total while no price is configured, a demo line marked, and the way to the Kasse left open
 * so the flow can be reviewed.
 */

vi.mock('@inertiajs/vue3', () => ({
    Head: defineComponent({ setup: () => () => null }),
    Link: defineComponent({
        props: { href: { type: String, required: true } },
        setup: (props, { slots }) => () => h('a', { href: props.href }, slots.default?.()),
    }),
    usePage: () => ({ props: { vehicle: null } }),
    router: { patch: () => undefined, delete: () => undefined },
}))

const { default: Warenkorb } = await import('./Index.vue')

type Line = BasketLine & { demo?: boolean }
type Totals = BasketTotals & { shippingConfigured?: boolean }

function line(overrides: Partial<Line> = {}): Line {
    return {
        key: 'wheel:11',
        kind: 'WHEEL',
        title: 'MCR4 Ultimate',
        subtitle: 'Light Grey D5',
        brandName: 'MOTEC',
        sizeLabel: '8,5J × 19 · ET 45',
        art: { kind: 'wheel', finish: 'silver', spokes: 5 },
        quantity: 4,
        unitPrice: '199,00 €',
        lineTotal: '796,00 €',
        lineTotalCents: 79_600,
        inStock: true,
        slug: 'motec-mcr4-ultimate',
        demo: true,
        verdict: null,
        ...overrides,
    }
}

function totals(overrides: Partial<Totals> = {}): Totals {
    return {
        subtotal: '796,00 €',
        shipping: 'wird noch festgelegt',
        shippingCents: 0,
        freeShipping: false,
        tax: '127,09 €',
        total: '796,00 €',
        totalCents: 79_600,
        count: 4,
        shippingConfigured: false,
        ...overrides,
    }
}

let wrappers: VueWrapper[] = []

function mountBasket(props: { lines?: Line[]; totals?: Totals; orderWait?: string | null } = {}): VueWrapper {
    const wrapper = mount(Warenkorb, { props: { lines: props.lines ?? [line()], totals: props.totals ?? totals(), orderWait: props.orderWait ?? null } })
    wrappers.push(wrapper)

    return wrapper
}

afterEach(() => {
    wrappers.forEach((w) => w.unmount())
    wrappers = []
})

describe('Warenkorb', () => {
    it('names no carrier and leaves unconfigured shipping out of the total', () => {
        const wrapper = mountBasket()

        expect(wrapper.text()).not.toContain('DHL')
        expect(wrapper.find('.sum__open').text()).toBe('wird noch festgelegt')
        expect(wrapper.text()).toContain('Versandkosten werden noch festgelegt')
        expect(wrapper.text()).not.toContain('MwSt. und Versand')
    })

    it('prices shipping once a price is configured', () => {
        const wrapper = mountBasket({
            lines: [line({ demo: false })],
            totals: totals({ shippingConfigured: true, shipping: '9,90 €', shippingCents: 990, total: '805,90 €' }),
        })

        expect(wrapper.find('.sum__open').exists()).toBe(false)
        expect(wrapper.find('.sum').text()).toContain('9,90 €')
        expect(wrapper.text()).toContain('MwSt. und Versand')
        expect(wrapper.find('.cart__demo').exists()).toBe(false)
    })

    // HQ-27: what holds every order until the shop is set up is said here, not first at the Kasse's third step.
    it('says before the Kasse what holds every order, and keeps the way there open', () => {
        const wait = 'Der Preis für Montage und Auswuchten steht noch nicht fest. Solange kannst du Kompletträder noch nicht bestellen – dein Warenkorb bleibt gespeichert.'
        const wrapper = mountBasket({ lines: [line({ demo: false })], orderWait: wait })

        expect(wrapper.find('[role="status"].cart__demo').text()).toBe(wait)
        expect(wrapper.find('a.cart__go').attributes('href')).toBe('/kasse')
        expect(mountBasket({ lines: [line({ demo: false })] }).find('.cart__demo').exists()).toBe(false)
    })

    it('marks a demo line, says it cannot be ordered yet, and keeps the way to the Kasse open', () => {
        const wrapper = mountBasket()

        expect(wrapper.find('.bl__flags').text()).toContain('Beispielsortiment')
        expect(wrapper.find('.cart__demo').text()).toContain('bestellen kannst du sie noch nicht')

        const go = wrapper.find('a.cart__go')
        expect(go.exists()).toBe(true)
        expect(go.attributes('href')).toBe('/kasse')
    })

    // D-526 (the client's lists, Storefront 2.1 items 7, 9, 11): the basket repeats nothing of the Gutachten — no label of a line
    // that sells, no Auflage, no Eintragung, no rim-alone sentence. The product page said them before the add; the order's
    // confirmation, its mail and its page keep them.
    it('says nothing of the Gutachten on a line that sells', () => {
        const note = 'Die Felge ist für dein Fahrzeug nur mit Reifen der Größe 235/45 R19 zulässig. Welche Reifen dein Fahrzeug genau braucht, konnten wir nicht bestätigen: Bei der Prüfung fehlte uns Feld T deiner Zulassungsbescheinigung Teil I.'
        const wrapper = mountBasket({
            lines: [line({
                demo: false,
                verdict: {
                    status: 'CONDITIONAL', label: 'Freigegeben mit Auflagen', sellable: true, requiresEntry: false,
                    conditions: ['Nur mit den angegebenen Radschrauben zulässig.'],
                    sentence: 'Für dein Fahrzeug freigegeben, nur mit einer der zulässigen Reifengrößen und mit 1 Auflage.',
                    rimAloneNote: note,
                },
            })],
        })

        const text = wrapper.find('.bl__line').text()

        expect(wrapper.find('[data-rim-alone]').exists()).toBe(false)
        expect(wrapper.find('[data-auflagen]').exists()).toBe(false)
        for (const said of [note, 'Nur mit den angegebenen Radschrauben zulässig.', 'Freigegeben mit Auflagen', 'Mit Auflagen', 'Auflagen', 'Gutachten', 'Eintragung', 'Tragfähigkeitsindex']) {
            expect(text).not.toContain(said)
        }
    })

    // What stops the order stays marked, with its label: the way out is the point (R-09).
    it('still marks a line that may not be ordered for the car', () => {
        const wrapper = mountBasket({
            lines: [line({ demo: false, verdict: { status: 'NOT_PERMITTED', label: 'Nicht freigegeben', sellable: false, requiresEntry: false, conditions: [] } })],
        })

        expect(wrapper.find('.bl__flags').text()).toContain('Nicht freigegeben')
        expect(wrapper.find('.bl__blocked').text()).toContain('Diese Felge ist für dein aktuelles Fahrzeug nicht mehr freigegeben.')
    })

    // D-335: a set per axle is 2 + 2 — its amount said, never stepped — and a combination of the Gutachten says so.
    it('says a combination\'s amount as fixed, with no stepper, and names the combination @admin-208', () => {
        const mixed = {
            setKey: 'wheel:11:tyre:7:rear:8', axle: 'FRONT' as const, axleLabel: 'Vorderachse', size: '225/40 R18', partnerSize: '245/35 R18',
            pairing: 2, listed: true, combinationId: 702, fixed: true, frontTyreId: 7, rearTyreId: 8, sourcePage: 5, rulesDe: null,
            minLoadIndex: 84, minSpeedSymbol: 'W', axleLoadKg: 880, bindingAxle: 'REAR' as const, minimumSentence: null,
        }
        const wrapper = mountBasket({
            lines: [
                line({ key: 'wheel:11:tyre:7:rear:8:axle:FRONT', demo: false, quantity: 2, isSet: true, mixed }),
                line({ key: 'wheel:11:tyre:7:rear:8:axle:REAR', demo: false, quantity: 2, isSet: true, mixed: { ...mixed, axle: 'REAR', axleLabel: 'Hinterachse', size: '245/35 R18', partnerSize: '225/40 R18' } }),
            ],
        })

        expect(wrapper.find('.bl__stepper').exists()).toBe(false)
        expect(wrapper.findAll('[data-fixed]').map((f) => f.text())).toEqual(['2 Stück', '2 Stück'])

        // Each line names its partner — neutrally, never by its number in the Gutachten nor with the tyres' minimum (D-526); what
        // holds for the whole set is said once, under its second line — one block.
        const [front, rear] = wrapper.findAll('.bl__mixed')
        expect(front!.text()).toContain('Satz mit 245/35 R18 auf der Hinterachse.')
        expect(front!.text()).not.toContain('Kombination Nr.')
        expect(front!.text()).not.toContain('Tragfähigkeitsindex')
        expect(front!.text()).not.toContain('Zwei Kompletträder je Achse')
        expect(rear!.text()).toContain('Satz mit 225/40 R18 auf der Vorderachse.')
        expect(rear!.text()).toContain('Zwei Kompletträder je Achse, die Anzahl ist fest. Mit „Entfernen“ nimmst du alle vier Räder aus dem Warenkorb.')
        expect(wrapper.findAll('.bl__line')[1]!.classes()).toContain('bl__line--set-rear')
    })

    // D-335: a set per axle is removed, loses its tyres and takes its Wuchtgewichte colour as one — so each is asked once,
    // under its second line beside the sentence that says so, and the tyres' removal names both axles.
    it('asks a set\'s Wuchtgewichte and offers its removals once, under its second line @admin-208', () => {
        const mixed = {
            setKey: 'wheel:11:tyre:7:rear:8', axle: 'FRONT' as const, axleLabel: 'Vorderachse', size: '225/40 R18', partnerSize: '245/35 R18',
            pairing: 2, listed: true, combinationId: 702, fixed: true, frontTyreId: 7, rearTyreId: 8, sourcePage: 5, rulesDe: null,
            minLoadIndex: 84, minSpeedSymbol: 'W', axleLoadKg: 880, bindingAxle: 'REAR' as const, minimumSentence: null,
        }
        const parts = {
            components: [
                { key: 'rim', label: 'Felge', quantity: 2, unitPrice: '379,00 €', lineTotal: '758,00 €', open: false },
                { key: 'tyre', label: 'Reifen', quantity: 2, unitPrice: '129,90 €', lineTotal: '259,80 €', open: false },
            ],
            weightOptions: [
                { id: 1, name: 'Silber', swatchHex: '#c0c0c0', surcharge: '0,00 €', surchargeCents: 0 },
                { id: 2, name: 'Schwarz', swatchHex: '#111111', surcharge: '0,00 €', surchargeCents: 0 },
            ],
            weights: { colourId: 1 },
        } as unknown as Partial<Line>
        const wrapper = mountBasket({
            lines: [
                line({ key: 'wheel:11:tyre:7:rear:8:axle:FRONT', demo: false, quantity: 2, isSet: true, mixed, ...parts }),
                line({ key: 'wheel:11:tyre:7:rear:8:axle:REAR', demo: false, quantity: 2, isSet: true, mixed: { ...mixed, axle: 'REAR', axleLabel: 'Hinterachse', size: '245/35 R18', partnerSize: '225/40 R18' }, ...parts }),
                // A Komplettrad of four keeps its own.
                line({ key: 'wheel:12:tyre:9', demo: false, quantity: 4, isSet: true, ...parts }),
            ],
        })
        const [front, rear, four] = wrapper.findAll('.bl__line')

        // Both lines still itemise their own parts; the choice and the actions stand once, on the second.
        expect(front!.find('.bl__parts').exists()).toBe(true)
        expect(front!.find('.bl__weights').exists()).toBe(false)
        expect(front!.find('.bl__actions').exists()).toBe(false)
        expect(rear!.find('.bl__weights').exists()).toBe(true)
        expect(rear!.find('.bl__remove').text()).toBe('Entfernen')
        expect(rear!.find('.bl__remove-tyre').text()).toBe('Reifen beider Achsen entfernen')
        expect(four!.find('.bl__weights').exists()).toBe(true)
        expect(four!.find('.bl__remove-tyre').text()).toBe('Reifen entfernen')
        expect(wrapper.findAll('.bl__weights')).toHaveLength(2)
    })

    it('shows the way to the set beside a refusal only where the line has one (D-425)', () => {
        const refused = 'Für dein Fahrzeug ist diese Ausführung nur zusammen mit einer anderen für die zweite Achse freigegeben.'
        const wrapper = mountBasket({
            lines: [
                line({ key: 'wheel:11', demo: false, blockReasons: [refused], setHref: '/felgen/beispiel?ausfuehrung=1&satz=11-12' }),
                line({ key: 'wheel:13', demo: false, blockReasons: [refused], setHref: null }),
            ],
        })
        const [withSet, without] = wrapper.findAll('.bl__line')

        expect(withSet!.find('.bl__reason').text()).toBe(refused)
        expect(withSet!.find('[data-go-set]').attributes('href')).toBe('/felgen/beispiel?ausfuehrung=1&satz=11-12')
        expect(withSet!.find('[data-go-set]').text()).toBe('Zum Satz')
        expect(without!.find('.bl__reason').text()).toBe(refused)
        expect(without!.find('[data-go-set]').exists()).toBe(false)
    })
})

/* B4 (D-538): with no text changed in Inhalte › Texte, the page reads exactly as before the texts became editable. */
describe('B4 · the page as before, while no text is changed', () => {
    it('renders the same markup', async () => {
        expect(stableHtml(mountBasket().html())).toMatchSnapshot()
        expect(stableHtml(mountBasket({ lines: [] }).html())).toMatchSnapshot()
    })
})
