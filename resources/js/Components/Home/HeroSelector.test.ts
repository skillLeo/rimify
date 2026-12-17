import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { COUNT_DEBOUNCE_MS } from '../../composables/useFitmentCount'
import { ZERO_LABEL } from '../../lib/zeroState'
import type { VehicleProp } from '../../types/rimify'

type Form = Record<string, unknown> & { post: ReturnType<typeof vi.fn>; processing: boolean; errors: Record<string, string> }

const current: { props: Record<string, unknown>; url: string } = { props: {}, url: '/' }
const forms: Form[] = []
const routerMock = { delete: vi.fn(), post: vi.fn(), get: vi.fn() }

vi.mock('@inertiajs/vue3', () => ({
    usePage: () => current,
    useForm: (data: Record<string, unknown>) => {
        const form = reactive({ ...data, processing: false, errors: {}, post: vi.fn() }) as Form
        forms.push(form)

        return form
    },
    router: routerMock,
    Link: defineComponent({
        props: { href: { type: String, required: true } },
        setup(props, { slots }) {
            return () => h('a', { href: props.href }, slots.default?.())
        },
    }),
}))

const { default: HeroSelector } = await import('./HeroSelector.vue')

const vehicle: VehicleProp = {
    id: 3,
    make: 'BMW',
    model: '3er',
    variant: 'Coupé',
    typeDesignation: null,
    label: 'BMW 3er Coupé',
    short: 'BMW 3er',
    hsn: '0005',
    tsn: '582',
    keyNumbers: 'HSN 0005 · TSN 582',
    buildWindow: '01/1995–12/1999',
}

const MAKES = [
    { make: 'Audi', models: 2 },
    { make: 'BMW', models: 3 },
]

function count(n: number, label = 'BMW 3er Coupé', shopEmpty = false): Record<string, unknown> {
    return { count: n, permitted: n, conditional: 0, vehicle: { id: 3, label, short: 'BMW 3er' }, ambiguous: [], shopEmpty }
}

const responses: Record<string, () => Response> = {}

function respond(path: string, body: unknown, status = 200): void {
    responses[path] = () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

let mounted: VueWrapper[] = []

function mountSelector(selector: Record<string, unknown> = { makes: MAKES }): VueWrapper {
    const wrapper = mount(HeroSelector, {
        props: { selector: selector as { makes: typeof MAKES } },
        global: { stubs: { DocumentScan: true, DocFacsimile: true } },
        attachTo: document.body,
    })
    mounted.push(wrapper)

    return wrapper
}

async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, COUNT_DEBOUNCE_MS + 20))
    await flushPromises()
    await nextTick()
}

beforeEach(() => {
    current.props = { vehicle: null, garage: [], lookup: null }
    current.url = '/'
    forms.length = 0
    routerMock.delete.mockReset()
    routerMock.get.mockReset()

    for (const key of Object.keys(responses)) {
        delete responses[key]
    }

    vi.stubGlobal(
        'fetch',
        vi.fn(async (input: string | URL) => {
            const url = String(input)
            const key = Object.keys(responses).find((k) => url.startsWith(k))

            return key === undefined ? new Response('', { status: 404 }) : responses[key]!()
        })
    )
})

afterEach(() => {
    mounted.forEach((w) => w.unmount())
    mounted = []
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
})

/*
 * The client's list „Storefront 2.1“, #15 (D-531): the homepage's car selection is the one on /felgen-suchen — the same
 * component, as tabs in the hero's panel (its height is the photograph stage's, PROTECTED.md P1).
 */
describe('HeroSelector — without a vehicle: the shop’s vehicle selector (#15)', () => {
    it('is the /felgen-suchen selector, as tabs, starting on Marke & Modell with the makes', () => {
        const wrapper = mountSelector()

        expect(wrapper.findAll('[role="tab"]').map((t) => t.attributes('aria-label') ?? t.text())).toEqual(['Marke & Modell', 'HSN/TSN', 'Fahrzeugschein scannen'])
        expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('Marke & Modell')
        expect(wrapper.find('.vsel--tabs').exists()).toBe(true)
        expect(wrapper.find('#vsel-drill-title').text()).toBe('Marke wählen')
        expect(wrapper.findAll('.vsel__rows .row-item .vsel__label').map((r) => r.text())).toEqual(['Audi', 'BMW'])
    })

    it('drills on the homepage itself, reloading the selector alone and keeping the rest of the page', async () => {
        const wrapper = mountSelector()

        await wrapper.findAll('.vsel__rows .row-item')[1]!.trigger('click')

        expect(routerMock.get).toHaveBeenCalledWith('/', { marke: 'BMW' }, expect.objectContaining({ only: ['selector'], preserveState: true, preserveScroll: true }))
    })

    it('opens at the make and model the address names, and brings the chosen car back to the homepage', async () => {
        const car = {
            id: 41, variant: '316i', typeDesignation: '3/C (E36)', keyNumbers: '9901 / A01', hsn: '9901', tsn: 'A01', vsn: null,
            buildWindow: '1995 – 1999', buildKnown: true, powerKw: 75, powerPs: 102, bodyForm: 'Coupe', form: 'Coupé', number: 1,
            needsReview: false, approval: null, approvalShort: null,
        }
        const wrapper = mountSelector({ makes: MAKES, models: [{ model: '3er Reihe', variants: 1 }], variants: [car], selectedMake: 'BMW', selectedModel: '3er Reihe' })

        expect(wrapper.find('#vsel-drill-title').text()).toBe('Variante wählen')
        await wrapper.find('.vsel__rows .row-item').trigger('click')

        const choice = forms.filter((f) => 'fahrzeug' in f).at(-1)!
        expect(choice).toMatchObject({ fahrzeug: 41, zurueck: '/' })
        expect(choice.post).toHaveBeenCalledWith('/fahrzeug', { preserveScroll: true })
    })

    it('shows the key-number route at once when an answer to it needs the customer', () => {
        current.props.lookup = { status: 'not_found', hsn: '9999', tsn: 'ZZZ' }
        const wrapper = mountSelector()

        expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('HSN/TSN')
        expect(wrapper.find('.vsel__miss').exists()).toBe(true)
    })

    it('moves between the tabs with the arrow keys', async () => {
        const wrapper = mountSelector()

        await wrapper.find('[role="tab"][aria-selected="true"]').trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('HSN/TSN')

        await wrapper.find('[role="tab"][aria-selected="true"]').trigger('keydown', { key: 'End' })
        expect(wrapper.find('[role="tab"][aria-selected="true"]').attributes('aria-label')).toBe('Fahrzeugschein scannen')

        await wrapper.find('[role="tab"][aria-selected="true"]').trigger('keydown', { key: 'ArrowRight' })
        expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('Marke & Modell')
    })

    it('offers the garage as chips that choose a car in one tap', async () => {
        current.props.garage = [
            { id: 21, label: 'VW Golf VII 2.0 TDI', short: 'VW Golf' },
            { id: 22, label: 'Audi A4 Avant', short: 'Audi A4' },
        ]
        const wrapper = mountSelector()

        expect(wrapper.find('.sel__garage .label').text()).toBe('Zuletzt gewählt:')
        const chips = wrapper.findAll('.sel__garage .chip')
        expect(chips.map((c) => c.text())).toEqual(['VW Golf', 'Audi A4'])

        await chips[1]!.trigger('click')
        const choice = forms.filter((f) => 'fahrzeug' in f && !('zurueck' in f)).at(-1)!
        expect(choice.fahrzeug).toBe(22)
        expect(choice.post).toHaveBeenCalledWith('/fahrzeug', expect.objectContaining({ preserveScroll: true }))
    })
})

describe('HeroSelector — with a vehicle: the live count (PROTECTED.md P8)', () => {
    it('names the car, counts for it and leads to the listing', async () => {
        current.props.vehicle = vehicle
        respond('/api/v1/fitment/count?fahrzeug=3', count(147))
        const wrapper = mountSelector()

        expect(wrapper.text()).toContain('Dein Fahrzeug')
        expect(wrapper.find('.sel__vehicle').text()).toBe('BMW 3er Coupé')
        expect(wrapper.text()).toContain('HSN 0005 · TSN 582 · 01/1995–12/1999')
        expect(wrapper.find('.vsel').exists()).toBe(false)

        await settle()
        const go = wrapper.find('a.btn')
        expect(go.attributes('href')).toBe('/felgen')
        expect(go.text()).toBe('147 passende Felgen anzeigen')
        expect(wrapper.find('.sel__count').text()).toBe('147 Felgen mit Gutachten für BMW 3er Coupé')

        const change = wrapper.findAll('a').find((a) => a.text() === 'Fahrzeug ändern')!
        expect(change.attributes('href')).toBe('/felgen-suchen')

        await wrapper.findAll('button').find((b) => b.text() === 'Fahrzeug entfernen')!.trigger('click')
        expect(routerMock.delete).toHaveBeenCalledWith('/fahrzeug', expect.objectContaining({ preserveScroll: true }))
    })

    it('says zero plainly, on the line and on the button — and once that the range is still empty', async () => {
        current.props.vehicle = vehicle
        respond('/api/v1/fitment/count?fahrzeug=3', count(0, 'BMW 3er Coupé', true))
        const wrapper = mountSelector()
        await settle()

        expect(wrapper.find('.sel__count').text()).toBe('Noch ist keine Felge im Sortiment. Sobald die ersten mit Gutachten freigegeben sind, siehst du hier, welche an dein Auto dürfen.')
        expect(wrapper.find('a.btn').text()).toBe(ZERO_LABEL)
    })

    it('keeps the button when the count cannot be loaded', async () => {
        current.props.vehicle = vehicle
        respond('/api/v1/fitment/count?fahrzeug=3', {}, 500)
        const wrapper = mountSelector()
        await settle()

        expect(wrapper.find('.sel__count').text()).toBe('Die Anzahl lässt sich gerade nicht laden.')
        expect(wrapper.find('a.btn').text()).toBe('Passende Felgen anzeigen')
    })
})
