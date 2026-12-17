import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { BasketLine, BasketMixed, BasketTotals, ContactProp, ShippingOption } from '../../types/rimify'
import { stableHtml } from '../../texts/stableHtml'

/*
 * The checkout (ACCURACY.md D4, D7; findings #38, #41, #68; Block G): every step can be walked,
 * nothing names a carrier, a delivery time is named only as the operator wrote it, unconfigured
 * shipping is named and kept out of the total, and the final button is disabled with the server's
 * reason while no order can be placed. When one can, the button asks the server, which decides.
 *
 * Block G: §312j Abs. 2 and 3 BGB (the goods, the total, shipping and delivery directly above a
 * button that says „Zahlungspflichtig bestellen“), checks on leaving a field and never while
 * typing, what was typed kept in the tab, the Ort from the PLZ, and paying with Stripe — a decline
 * answered on the page with everything still typed, a second press doing nothing.
 */

type Options = { onError?: (errors: Record<string, string>) => void; onFinish?: () => void }

const post = vi.fn<(url: string, data: Record<string, unknown>, options: Options) => void>()
const reload = vi.fn()
const patch = vi.fn<(url: string, data: Record<string, unknown>, options: Options) => void>()

vi.mock('@inertiajs/vue3', () => ({
    Head: defineComponent({ setup: () => () => null }),
    Link: defineComponent({
        props: { href: { type: String, required: true } },
        setup: (props, { slots }) => () => h('a', { href: props.href }, slots.default?.()),
    }),
    usePage: () => ({ props: { vehicle: null } }),
    router: {
        post: (...args: [string, Record<string, unknown>, Options]) => post(...args),
        reload: (...args: unknown[]) => reload(...args),
        patch: (...args: [string, Record<string, unknown>, Options]) => patch(...args),
    },
}))

/* Stripe.js, as the page sees it: Elements that mount and say they are ready, a submit, a confirmation. */
type Handler = (event: Record<string, unknown>) => void

const stripe = {
    handlers: {} as Record<string, Handler>,
    submit: vi.fn(async () => ({})),
    confirmPayment: vi.fn(async (_options: Record<string, unknown>) => ({ error: { message: 'Deine Karte wurde abgelehnt.' } })),
}

vi.mock('../../composables/useStripe', () => ({
    loadStripe: async () => () => ({
        elements: () => ({
            create: (type: string) => ({
                mount: () => undefined,
                destroy: () => undefined,
                on: (event: string, handler: Handler) => {
                    stripe.handlers[`${type}:${event}`] = handler
                },
            }),
            submit: stripe.submit,
            update: () => undefined,
        }),
        confirmPayment: stripe.confirmPayment,
    }),
    stripeAppearance: () => ({}),
    xsrfToken: () => 'token',
}))

const { default: Kasse } = await import('./Index.vue')

type Line = BasketLine & { demo?: boolean }
type Totals = BasketTotals & { shippingConfigured?: boolean }

const REFUSAL = 'In deinem Warenkorb liegen Felgen aus unserem Beispielsortiment.'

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
        verdict: { status: 'CONDITIONAL', label: 'Freigegeben mit Auflagen', sellable: true, requiresEntry: true, conditions: [] },
        ...overrides,
    }
}

const UNPRICED: ShippingOption = { id: null, name: 'Standardversand', description: null, priceCents: null, price: null, free: false, freeFrom: null, deliveryTime: null, demo: false }
const STANDARD: ShippingOption = { id: 1, name: 'Standard', description: null, priceCents: 3000, price: '30,00 €', free: false, freeFrom: null, deliveryTime: '3–10 Werktage', demo: false }
const EXPRESS: ShippingOption = { id: 2, name: 'Express', description: 'Versichert, mit Sendungsverfolgung', priceCents: 4900, price: '49,00 €', free: false, freeFrom: '1.500,00 €', deliveryTime: '1–2 Werktage', demo: true }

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
        // As the server sends it while no shipping price is given: the `.env`'s one method, unpriced (Shipping::view).
        shippingMethod: UNPRICED,
        shippingMethods: [UNPRICED],
        ...overrides,
    }
}

const contact: ContactProp = { email: 'info@example.com', phone: null, phoneIntl: null, whatsapp: null, hours: 'Mo–Fr 9:00–17:00 Uhr' }

let wrappers: VueWrapper[] = []

type MountProps = {
    lines?: Line[]
    totals?: Totals
    orderRefusal?: string | null
    deliveryTime?: string | null
    payment?: { publishableKey: string; testMode: boolean } | null
}

function mountKasse(props: MountProps = {}): VueWrapper {
    const wrapper = mount(Kasse, {
        props: {
            lines: props.lines ?? [line()],
            totals: props.totals ?? totals(),
            contact,
            orderRefusal: props.orderRefusal === undefined ? REFUSAL : props.orderRefusal,
            deliveryTime: props.deliveryTime ?? null,
            payment: props.payment ?? null,
            shown: 'aaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbb',
        },
        attachTo: document.body,
    })
    wrappers.push(wrapper)

    return wrapper
}

/** Fills the address step and walks to the payment step. */
async function toPayment(wrapper: VueWrapper): Promise<void> {
    await wrapper.find('#ko-mail').setValue('kunde@beispiel.de')
    await wrapper.find('#ko-name').setValue('Erika Mustermann')
    await wrapper.find('#ko-street').setValue('Hauptstraße')
    await wrapper.find('#ko-nr').setValue('12')
    await wrapper.find('#ko-zip').setValue('50667')
    await wrapper.find('#ko-city').setValue('Köln')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    await wrapper.find('form').trigger('submit')
    await flushPromises()
}

/** The server's answers: the PLZ lookup, and the payment endpoint as a test sets it. */
let payAnswer: { status: number; body: Record<string, unknown> } = { status: 200, body: {} }
const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
    if (url.startsWith('/api/v1/plz/')) {
        const places: Record<string, string[]> = { '50667': ['Köln'], '59969': ['Bromskirchen', 'Hallenberg'] }

        return new Response(JSON.stringify({ places: places[url.slice(-5)] ?? [] }), { status: 200 })
    }

    return new Response(JSON.stringify(payAnswer.body), { status: payAnswer.status })
})

beforeEach(() => {
    post.mockReset()
    patch.mockReset()
    reload.mockReset()
    fetchMock.mockClear()
    stripe.submit.mockClear()
    stripe.confirmPayment.mockClear()
    stripe.handlers = {}
    vi.stubGlobal('fetch', fetchMock)
    window.sessionStorage.clear()
})

afterEach(() => {
    wrappers.forEach((w) => w.unmount())
    wrappers = []
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
})

describe('Kasse', () => {
    describe('the sensors, already answered on the way here', () => {
        const tpms = (choice: 'ja' | 'nein' | null, available = true) => ({ applicable: true, quantity: 4, available, makeLabel: 'BMW', unitPriceCents: 4_900, unitPrice: '49,00 €', line: '4 × 49,00 €', choice, totalCents: choice === 'ja' ? 19_600 : 0, total: choice === 'ja' ? '196,00 €' : '0,00 €', yesTotal: '196,00 €', yesTotalCents: 19_600, notice: available ? null : 'Kein Preis.' })
        const toOptions = async (wrapper: VueWrapper): Promise<void> => {
            await wrapper.find('#ko-mail').setValue('kunde@beispiel.de')
            await wrapper.find('#ko-name').setValue('Erika Mustermann')
            await wrapper.find('#ko-street').setValue('Hauptstraße')
            await wrapper.find('#ko-nr').setValue('12')
            await wrapper.find('#ko-zip').setValue('50667')
            await wrapper.find('#ko-city').setValue('Köln')
            await wrapper.find('form').trigger('submit')
            await flushPromises()
        }

        it('asks no second time: it says what was answered, and offers to change it', async () => {
            const wrapper = mountKasse({ totals: totals({ tpms: tpms('nein') } as never) })

            await toOptions(wrapper)

            expect(wrapper.find('input[name="rdks"]').exists()).toBe(false)
            expect(wrapper.find('[data-rdks-answered]').text()).toContain('Ohne RDKS-Sensoren')

            await wrapper.find('[data-rdks-answered] button').trigger('click')

            expect(wrapper.findAll('input[name="rdks"]')).toHaveLength(2)
        })

        it('asks where no answer applies, such as a car changed after the add', async () => {
            const wrapper = mountKasse({ totals: totals({ tpms: tpms(null) } as never) })

            await toOptions(wrapper)

            expect(wrapper.findAll('input[name="rdks"]')).toHaveLength(2)
            expect(wrapper.find('[data-rdks-answered]').exists()).toBe(false)
        })

        it('asks where a „Ja“ has lost its price: the order would be refused on it', async () => {
            const wrapper = mountKasse({ totals: totals({ tpms: tpms('ja', false) } as never) })

            await toOptions(wrapper)

            expect(wrapper.find('[data-rdks-answered]').exists()).toBe(false)
            expect(wrapper.find('input[name="rdks"]').exists()).toBe(true)
        })
    })

    it('names no carrier, no delivery time and no payment provider on any step', async () => {
        const wrapper = mountKasse()

        await wrapper.find('#ko-mail').setValue('kunde@beispiel.de')
        await wrapper.find('#ko-name').setValue('Erika Mustermann')
        await wrapper.find('#ko-street').setValue('Hauptstraße')
        await wrapper.find('#ko-nr').setValue('12')
        await wrapper.find('#ko-zip').setValue('50667')
        await wrapper.find('#ko-city').setValue('Köln')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.find('.ko__option-name').text()).toBe('Standardversand')

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        for (const banned of ['DHL', 'Werktage', 'Stripe', 'Kartendaten', 'Es entstehen keine weiteren Kosten']) {
            expect(wrapper.text()).not.toContain(banned)
        }
    })

    // D-449: the customer chooses the method before „Zahlungspflichtig bestellen“, with its price and its delivery time.
    it('offers every method that ships the basket, with price and delivery time, the chosen one checked, and sends a choice to the server', async () => {
        const wrapper = mountKasse({
            totals: totals({ shippingConfigured: true, shipping: '30,00 €', shippingCents: 3000, shippingMethod: STANDARD, shippingMethods: [STANDARD, EXPRESS] }),
        })
        await wrapper.find('#ko-mail').setValue('kunde@beispiel.de')
        await wrapper.find('#ko-name').setValue('Erika Mustermann')
        await wrapper.find('#ko-street').setValue('Hauptstraße')
        await wrapper.find('#ko-nr').setValue('12')
        await wrapper.find('#ko-zip').setValue('50667')
        await wrapper.find('#ko-city').setValue('Köln')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        const options = wrapper.findAll('[data-key="versandart"] .ko__option')

        expect(options.map((o) => o.find('.ko__option-name').text())).toEqual(['Standard', 'Express'])
        expect(options[0]?.text()).toContain('Lieferzeit 3–10 Werktage')
        expect(options[0]?.find('.ko__option-price').text()).toBe('30,00 €')
        expect(options[1]?.text()).toContain('Versichert, mit Sendungsverfolgung')
        expect(options[1]?.text()).toContain('Versandkostenfrei ab 1.500,00 €')
        expect((options[0]?.find('input').element as HTMLInputElement).checked).toBe(true)
        expect(patch).not.toHaveBeenCalled()

        await options[1]?.find('input').setValue(true)

        expect(patch).toHaveBeenCalledTimes(1)
        expect(patch.mock.calls[0]?.[0]).toBe('/kasse/versand')
        expect(patch.mock.calls[0]?.[1]).toEqual({ versandart: 2 })
    })

    it('names the chosen method and its delivery time beside the price before the order button', async () => {
        const wrapper = mountKasse({
            totals: totals({ shippingConfigured: true, shipping: '49,00 €', shippingCents: 4900, total: '845,00 €', shippingMethod: EXPRESS, shippingMethods: [STANDARD, EXPRESS] }),
            deliveryTime: '1–2 Werktage',
            orderRefusal: null,
        })
        await toPayment(wrapper)

        const final = wrapper.find('.ko__terms')

        expect(final.text()).toContain('Versand (Express)')
        expect(final.text()).toContain('49,00 €')
        expect(final.text()).toContain('1–2 Werktage')
        expect(wrapper.find('.ko__recap').text()).toContain('Express · 49,00 € · 1–2 Werktage')
    })

    it('names unconfigured shipping and keeps it out of the total', () => {
        const wrapper = mountKasse()

        expect(wrapper.find('.sum').text()).toContain('wird noch festgelegt')
        expect(wrapper.text()).toContain('Versandkosten werden noch festgelegt')
        expect(wrapper.text()).not.toContain('MwSt. und Versand')
    })

    // D-490, the client's review of 19.11.2026: „Optionen & Versand“ asks about sensors and shipping alone, its way on on the right
    // of „Zurück“. Since D-526 (the client's lists, Storefront 2.1 items 7, 9, 11) no step says a verdict or an Auflage.
    it('says no verdict and no Auflagen on any step, and puts „Zurück“ first', async () => {
        const wrapper = mountKasse()

        expect(wrapper.find('.ko__sum .ko__verdict').exists()).toBe(false)
        expect(wrapper.find('.ko__sum').text()).not.toContain('Auflagen lesen')
        // D-499: the first step's buttons in the same order — its way back goes to the Warenkorb.
        expect(wrapper.findAll('.ko__actions .btn').map((b) => b.text())).toEqual(['Zurück', 'Weiter zu Optionen & Versand'])
        expect(wrapper.find('.ko__actions a.btn').attributes('href')).toBe('/warenkorb')

        await wrapper.find('#ko-mail').setValue('kunde@beispiel.de')
        await wrapper.find('#ko-name').setValue('Erika Mustermann')
        await wrapper.find('#ko-street').setValue('Hauptstraße')
        await wrapper.find('#ko-nr').setValue('12')
        await wrapper.find('#ko-zip').setValue('50667')
        await wrapper.find('#ko-city').setValue('Köln')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.find('[data-step-title]').text()).toBe('Optionen & Versand')
        expect(wrapper.find('.ko__sum .ko__verdict').exists()).toBe(false)
        expect(wrapper.find('.ko__sum .ko__auflagen').exists()).toBe(false)
        expect(wrapper.findAll('.ko__actions .btn').map((b) => b.text())).toEqual(['Zurück', 'Weiter zur Zahlung'])

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.find('.ko__verdict').exists()).toBe(false)
        expect(wrapper.text()).not.toContain('Auflagen lesen')
    })

    // D-526: the demo line is marked; the Gutachten's Eintragung is not repeated in the Kasse — the order's confirmation says it.
    it('marks a demo line on the line itself, and names the car without „Geprüft“', () => {
        const wrapper = mountKasse()
        const item = wrapper.find('.ko__line')

        expect(item.text()).toContain('Beispielsortiment')
        expect(item.text()).not.toContain('Eintragung in die Fahrzeugpapiere erforderlich.')
        expect(wrapper.text()).not.toContain('Geprüft für')
    })

    it('reads each line of the summary with its spaces, as step 3 does: „4 × MOTEC …“, „2 × Felge Vorderachse Borbet …“ (D-457)', () => {
        // Vue drops a space that ends a <template> and a line break between two tags: the summary read „4 ×MOTEC“ and
        // „VorderachseBorbet“ on the preview (the client's review of 11.11, F).
        const front: BasketMixed = { setKey: 'set:1', axle: 'FRONT', axleLabel: 'Vorderachse', size: '225/35 R18', partnerSize: '255/35 R18', pairing: 2, sourcePage: 3, rulesDe: null, minLoadIndex: null, minSpeedSymbol: null, axleLoadKg: null, bindingAxle: null, minimumSentence: null }
        const wrapper = mountKasse({
            lines: [line(), line({ key: 'wheel:12', brandName: 'Borbet', title: 'DB8GT2', quantity: 2, setLabel: 'Felge Vorderachse', mixed: front })],
        })

        expect(wrapper.findAll('.ko__line-name').map((name) => name.text())).toEqual(['4 × MOTEC MCR4 Ultimate', '2 × Felge Vorderachse Borbet DB8GT2'])
    })

    it('shows the refusal above a disabled final button and posts nothing', async () => {
        const wrapper = mountKasse()
        await toPayment(wrapper)

        expect(wrapper.find('#ko-refusal').text()).toBe(REFUSAL)

        const pay = wrapper.find('button.ko__pay')
        expect(pay.text()).toBe('Zahlungspflichtig bestellen')
        expect(pay.attributes('disabled')).toBeDefined()
        expect(pay.attributes('aria-describedby')).toBe('ko-refusal')
        // D-526: no word about the Abnahme's fees under the button.
        expect(wrapper.text()).not.toContain('Die Gebühren für die Abnahme')
        // The total is not the whole amount while shipping is open.
        expect(wrapper.text()).not.toContain('Von uns kommen keine weiteren Kosten dazu.')

        await wrapper.find('form').trigger('submit')
        expect(post).not.toHaveBeenCalled()
    })

    it('asks the server when nothing stands in the way, and shows its answer', async () => {
        const wrapper = mountKasse({
            lines: [line({ demo: false, verdict: null })],
            totals: totals({ shippingConfigured: true, shipping: '9,90 €', shippingCents: 990, total: '805,90 €' }),
            orderRefusal: null,
        })
        await toPayment(wrapper)

        expect(wrapper.find('#ko-refusal').exists()).toBe(false)
        expect(wrapper.text()).toContain('Von uns kommen keine weiteren Kosten dazu.')
        expect(wrapper.text()).toContain('MwSt. und Versand')

        const pay = wrapper.find('button.ko__pay')
        expect(pay.attributes('disabled')).toBeUndefined()

        await wrapper.find('form').trigger('submit')

        expect(post).toHaveBeenCalledTimes(1)
        const [url, data, options] = post.mock.calls[0]!
        expect(url).toBe('/kasse')
        expect(data.email).toBe('kunde@beispiel.de')

        options.onError?.({ order: 'Bestellen ist in dieser Vorschau noch nicht möglich.' })
        await flushPromises()

        expect(wrapper.find('[role="alert"]').text()).toBe('Bestellen ist in dieser Vorschau noch nicht möglich.')
    })

    it('§312j Abs. 2 and 3: the goods, shipping, delivery time and total directly above „Zahlungspflichtig bestellen“ — no verdict (D-526)', async () => {
        const wrapper = mountKasse({
            lines: [line({ demo: false, verdict: { status: 'CONDITIONAL', label: 'Freigegeben mit Auflagen', sellable: true, requiresEntry: false, conditions: ['Nur mit den angegebenen Radschrauben zulässig.'], sentence: 'Für dein Fahrzeug freigegeben, mit 1 Auflage.' } })],
            totals: totals({ shippingConfigured: true, shipping: '9,90 €', shippingCents: 990, total: '805,90 €' }),
            orderRefusal: null,
            deliveryTime: '3–5 Werktage',
        })
        await toPayment(wrapper)

        const block = wrapper.find('section.ko__final')
        const text = block.text()

        expect(text).toContain('4 × Felge MOTEC MCR4 Ultimate')
        expect(text).toContain('8,5J × 19 · ET 45')
        // No verdict, label or Auflage of the Gutachten above the button (D-526).
        expect(text).not.toContain('Für dein Fahrzeug freigegeben, mit 1 Auflage.')
        expect(text).not.toContain('Freigegeben mit Auflagen')
        expect(text).not.toContain('Nur mit den angegebenen Radschrauben zulässig.')
        expect(block.find('details.ko__auflagen').exists()).toBe(false)
        expect(block.find('.ko__terms').text()).toContain('Versand')
        expect(block.find('.ko__terms').text()).toContain('9,90 €')
        expect(block.find('.ko__terms').text()).toContain('Lieferzeit')
        expect(block.find('.ko__terms').text()).toContain('3–5 Werktage')
        expect(block.find('.ko__terms').text()).toContain('805,90 €')
        expect(text).toContain('inkl. 127,09 € MwSt. und Versand')

        // The button is the block's own, after all of it — and says exactly this.
        const pay = block.find('button.ko__pay')
        expect(pay.text()).toBe('Zahlungspflichtig bestellen')
        const order = [...block.element.querySelectorAll('.ko__essentials, .ko__terms, .price-legal, button.ko__pay')]
        expect(order.map((el) => el.className.split(' ')[0])).toEqual(['ko__essentials', 'ko__terms', 'price-legal', 'btn'])
    })

    it('links the AGB, the Widerrufsbelehrung and the Muster-Widerrufsformular from the payment step', async () => {
        const wrapper = mountKasse({ orderRefusal: null })
        await toPayment(wrapper)

        const hrefs = wrapper.findAll('.ko__legal-links a').map((a) => a.attributes('href'))
        expect(hrefs).toEqual(['/rechtliches/agb', '/rechtliches/widerrufsbelehrung', '/rechtliches/widerrufsformular', '/rechtliches/datenschutz'])
    })

    it('checks a field when it is left, never while typing', async () => {
        const wrapper = mountKasse()
        const mail = wrapper.find('#ko-mail')

        await mail.setValue('kunde-ohne-at')
        expect(wrapper.find('#ko-mail-err').text()).toBe('')

        await mail.trigger('blur')
        expect(wrapper.find('#ko-mail-err').text()).toBe('Diese E-Mail-Adresse ist unvollständig – sie braucht ein @ und eine Domain.')

        await mail.setValue('kunde@beispiel.de')
        await mail.trigger('blur')
        expect(wrapper.find('#ko-mail-err').text()).toBe('')
    })

    it('offers the number pad for PLZ and Hausnummer, and letters for the Hausnummer one tap away', async () => {
        const wrapper = mountKasse()

        expect(wrapper.find('#ko-zip').attributes('inputmode')).toBe('numeric')
        expect(wrapper.find('#ko-nr').attributes('inputmode')).toBe('numeric')

        await wrapper.find('.ko__letters').trigger('click')
        expect(wrapper.find('#ko-nr').attributes('inputmode')).toBe('text')
        expect(document.activeElement?.id).toBe('ko-nr')
    })

    it('moves a house number an autofill wrote into the street into its own field', async () => {
        const wrapper = mountKasse()

        await wrapper.find('#ko-street').setValue('Hauptstraße 12a')
        await wrapper.find('#ko-street').trigger('blur')

        expect((wrapper.find('#ko-street').element as HTMLInputElement).value).toBe('Hauptstraße')
        expect((wrapper.find('#ko-nr').element as HTMLInputElement).value).toBe('12a')
    })

    it('fills Ort from a PLZ with one place, offers the choice for several, and never overwrites what was typed', async () => {
        const wrapper = mountKasse()

        await wrapper.find('#ko-zip').setValue('50667')
        await flushPromises()
        expect((wrapper.find('#ko-city').element as HTMLInputElement).value).toBe('Köln')

        await wrapper.find('#ko-city').setValue('')
        await wrapper.find('#ko-zip').setValue('59969')
        await flushPromises()
        const places = wrapper.findAll('.ko__place').map((b) => b.text())
        expect(places).toEqual(['Bromskirchen', 'Hallenberg'])
        expect(wrapper.find('.ko__source').text()).toContain('GeoNames')

        await wrapper.findAll('.ko__place')[1]!.trigger('click')
        expect((wrapper.find('#ko-city').element as HTMLInputElement).value).toBe('Hallenberg')

        await wrapper.find('#ko-city').setValue('Mein Dorf')
        await wrapper.find('#ko-zip').setValue('50667')
        await flushPromises()
        expect((wrapper.find('#ko-city').element as HTMLInputElement).value).toBe('Mein Dorf')
    })

    it('moves an autofilled street’s number even when the street was never left (PAY-02)', async () => {
        const wrapper = mountKasse()

        // Autofill writes every field without focusing them; the street is never left.
        await wrapper.find('#ko-mail').setValue('kunde@beispiel.de')
        await wrapper.find('#ko-name').setValue('Erika Mustermann')
        await wrapper.find('#ko-street').setValue('Musterstraße 12')
        await wrapper.find('#ko-zip').setValue('50667')
        await wrapper.find('#ko-city').setValue('Köln')
        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.find('.ko__recap').text()).toContain('Musterstraße 12,')
        expect(wrapper.find('.ko__recap').text()).not.toContain('12 12')
    })

    it('never fills Ort while the customer is typing in it (PAY-05)', async () => {
        const wrapper = mountKasse()

        await wrapper.find('#ko-zip').setValue('50667')
        ;(wrapper.find('#ko-city').element as HTMLInputElement).focus()
        await flushPromises()

        expect((wrapper.find('#ko-city').element as HTMLInputElement).value).toBe('')
    })

    it('shows the billing address in the recap before paying (PAY-06)', async () => {
        const wrapper = mountKasse()

        await wrapper.find('#ko-mail').setValue('kunde@beispiel.de')
        await wrapper.find('#ko-name').setValue('Erika Mustermann')
        await wrapper.find('#ko-street').setValue('Hauptstraße')
        await wrapper.find('#ko-nr').setValue('12')
        await wrapper.find('#ko-zip').setValue('50667')
        await wrapper.find('#ko-city').setValue('Köln')
        await wrapper.find('.ko__check input').setValue(true)
        await wrapper.find('#ko-b-name').setValue('Firma Muster GmbH')
        await wrapper.find('#ko-b-street').setValue('Werkweg')
        await wrapper.find('#ko-b-nr').setValue('3')
        await wrapper.find('#ko-b-zip').setValue('10115')
        await wrapper.find('#ko-b-city').setValue('Berlin')
        // Its errors are announced like the delivery address's.
        expect(wrapper.find('#ko-b-name').attributes('aria-describedby')).toBe('ko-b-name-err')

        await wrapper.find('form').trigger('submit')
        await flushPromises()

        expect(wrapper.find('.ko__recap').text()).toContain('Rechnung: Firma Muster GmbH, Werkweg 3')
    })

    it('keeps what was typed in this tab: a reload finds it again', async () => {
        const first = mountKasse()
        await first.find('#ko-mail').setValue('kunde@beispiel.de')
        await first.find('#ko-street').setValue('Hauptstraße')
        await flushPromises()
        first.unmount()
        wrappers = wrappers.filter((w) => w !== first)

        const again = mountKasse()
        await flushPromises()

        expect((again.find('#ko-mail').element as HTMLInputElement).value).toBe('kunde@beispiel.de')
        expect((again.find('#ko-street').element as HTMLInputElement).value).toBe('Hauptstraße')
    })

    it('puts the billing address behind an unchecked box', async () => {
        const wrapper = mountKasse()
        const box = wrapper.find('.ko__check input')

        expect((box.element as HTMLInputElement).checked).toBe(false)
        expect(wrapper.find('.ko__check').text()).toBe('Andere Rechnungsadresse')
        expect(wrapper.find('#ko-b-name').exists()).toBe(false)

        await box.setValue(true)
        expect(wrapper.find('#ko-b-name').exists()).toBe(true)
    })

    it('says Testmodus while Stripe runs in test mode', () => {
        const wrapper = mountKasse({ payment: { publishableKey: 'pk_test_fakeKey', testMode: true } })

        expect(wrapper.find('.ko__testmode').text()).toBe('Testmodus – es wird kein Geld abgebucht.')
    })

    describe('with Stripe', () => {
        const ready = async (wrapper: VueWrapper): Promise<void> => {
            await toPayment(wrapper)
            await flushPromises()
            stripe.handlers['payment:ready']?.({})
            await flushPromises()
        }

        const stripeKasse = (): VueWrapper =>
            mountKasse({
                lines: [line({ demo: false })],
                totals: totals({ shippingConfigured: true, shipping: '9,90 €', shippingCents: 990, total: '805,90 €' }),
                orderRefusal: null,
                deliveryTime: '3–5 Werktage',
                payment: { publishableKey: 'pk_test_fakeKey', testMode: true },
            })

        it('reserves the Express place above the Payment Element, and waits for Stripe before the button works', async () => {
            const wrapper = stripeKasse()
            await toPayment(wrapper)
            await flushPromises()

            const methods = wrapper.find('.ko__pay-methods')
            expect(methods.element.firstElementChild?.classList.contains('ko__express')).toBe(true)
            expect(wrapper.find('button.ko__pay').attributes('disabled')).toBeDefined()

            stripe.handlers['payment:ready']?.({})
            await flushPromises()
            expect(wrapper.find('button.ko__pay').attributes('disabled')).toBeUndefined()
        })

        it('answers a declined card on the page, keeps everything typed, and never posts the form', async () => {
            payAnswer = { status: 200, body: { order: 'RMF-2026-0001', clientSecret: 'pi_1_secret_x', returnUrl: '/bestellung/RMF-2026-0001' } }
            const wrapper = stripeKasse()
            await ready(wrapper)

            await wrapper.find('form').trigger('submit')
            await flushPromises()

            const calls = fetchMock.mock.calls.filter(([url]) => url === '/kasse/zahlung')
            expect(calls).toHaveLength(1)
            const body = JSON.parse(String(calls[0]![1]?.body)) as Record<string, unknown>
            expect(body.email).toBe('kunde@beispiel.de')
            expect(body.shown).toBe('aaaaaaaaaaaaaaaa.bbbbbbbbbbbbbbbb')
            expect(stripe.confirmPayment).toHaveBeenCalledWith(expect.objectContaining({ clientSecret: 'pi_1_secret_x' }))
            expect(wrapper.find('.ko__refusal--bad').text()).toBe('Deine Karte wurde abgelehnt.')
            expect(post).not.toHaveBeenCalled()

            // Back to the address: everything is still there.
            await wrapper.find('.ko__change').trigger('click')
            expect((wrapper.find('#ko-mail').element as HTMLInputElement).value).toBe('kunde@beispiel.de')
        })

        it('does nothing on a second press while the first is on its way', async () => {
            payAnswer = { status: 200, body: { order: 'RMF-2026-0001', clientSecret: 'pi_1_secret_x', returnUrl: '/bestellung/RMF-2026-0001' } }
            let release: () => void = () => undefined
            stripe.submit.mockImplementationOnce(() => new Promise((resolve) => (release = () => resolve({}))))
            const wrapper = stripeKasse()
            await ready(wrapper)

            await wrapper.find('form').trigger('submit')
            await wrapper.find('form').trigger('submit')
            expect(wrapper.find('button.ko__pay').attributes('aria-busy')).toBe('true')
            release()
            await flushPromises()

            expect(stripe.submit).toHaveBeenCalledTimes(1)
            expect(fetchMock.mock.calls.filter(([url]) => url === '/kasse/zahlung')).toHaveLength(1)
        })

        it('shows the server’s sentence and the basket afresh when what was shown changed', async () => {
            payAnswer = { status: 409, body: { refusal: 'Seit du die Kasse geöffnet hast, hat sich ein Preis in deiner Bestellung geändert.', reload: true } }
            const wrapper = stripeKasse()
            await ready(wrapper)

            await wrapper.find('form').trigger('submit')
            await flushPromises()

            expect(wrapper.find('.ko__refusal--after').text()).toContain('hat sich ein Preis in deiner Bestellung geändert')
            expect(reload).toHaveBeenCalledTimes(1)
            expect(stripe.confirmPayment).not.toHaveBeenCalled()
        })
    })
})

/* B4 (D-538): with no text changed in Inhalte › Texte, the page reads exactly as before the texts became editable. */
describe('B4 · the page as before, while no text is changed', () => {
    it('renders the same markup', async () => {
        expect(stableHtml(mountKasse().html())).toMatchSnapshot()
    })
})
