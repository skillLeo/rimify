import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'
import { ZERO_LABEL } from '../../../lib/zeroState'

type Form = Record<string, unknown> & { post: ReturnType<typeof vi.fn>; processing: boolean }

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

const { default: VehiclePanel } = await import('./VehiclePanel.vue')

const VEHICLE = {
    id: 3, make: 'BMW', model: '3er', variant: 'Coupé', typeDesignation: null, label: 'BMW 3er Coupé', short: 'BMW 3er',
    hsn: '0005', tsn: '582', keyNumbers: 'HSN 0005 · TSN 582', buildWindow: '01/1995–12/1999',
}

let mounted: VueWrapper[] = []

function mountPanel(props: Record<string, unknown> = {}): VueWrapper {
    const wrapper = mount(VehiclePanel, {
        props: { selector: { makes: [{ make: 'BMW', models: 3 }] }, ...props },
        global: { stubs: { DocumentScan: true, DocFacsimile: true } },
        attachTo: document.body,
    })
    mounted.push(wrapper)

    return wrapper
}

beforeEach(() => {
    current.props = { vehicle: null, garage: [], lookup: null }
    current.url = '/'
    forms.length = 0
    routerMock.delete.mockReset()
    routerMock.get.mockReset()
})

afterEach(() => {
    mounted.forEach((w) => w.unmount())
    mounted = []
    document.body.innerHTML = ''
})

/* The client's list „Storefront 2.1“, #15 (D-531): the phone's homepage selects a car as /felgen-suchen does. */
describe('VehiclePanel — without a vehicle: the shop’s vehicle selector (#15)', () => {
    it('is the /felgen-suchen selector, as tabs, with the scan as a route of its own', () => {
        const wrapper = mountPanel()

        expect(wrapper.findAll('[role="tab"]').map((t) => t.attributes('aria-label') ?? t.text())).toEqual(['Marke & Modell', 'HSN/TSN', 'Fahrzeugschein scannen'])
        expect(wrapper.find('#vsel-drill-title').text()).toBe('Marke wählen')
        expect(wrapper.findAll('.vsel__rows .row-item .vsel__label').map((r) => r.text())).toEqual(['BMW'])
        expect(wrapper.findComponent({ name: 'DocumentScan' }).exists()).toBe(true)
    })

    it('drills on the homepage itself, reloading the selector alone', async () => {
        const wrapper = mountPanel()

        await wrapper.find('.vsel__rows .row-item').trigger('click')

        expect(routerMock.get).toHaveBeenCalledWith('/', { marke: 'BMW' }, expect.objectContaining({ only: ['selector'], preserveState: true }))
    })

    it('gives each half of one car its Feld K range in the garage, on the chip and in its name, and a chip chooses it', async () => {
        const nb = String.fromCharCode(160)
        const wrapper = mountPanel({
            garage: [
                { id: 82, label: 'BMW 1er-Reihe 1K4', short: 'BMW 1er-Reihe', range: `Feld${nb}K ab${nb}*04` },
                { id: 80, label: 'BMW 1er-Reihe 1K4', short: 'BMW 1er-Reihe', range: `Feld${nb}K *00 bis${nb}*03` },
                { id: 7, label: 'BMW 320i', short: 'BMW 3er', range: null },
            ],
        })

        const chips = wrapper.find('.vpanel__garage').findAll('button')

        expect(chips.map((c) => c.text())).toEqual([`BMW 1er-Reihe · Feld${nb}K ab${nb}*04`, `BMW 1er-Reihe · Feld${nb}K *00 bis${nb}*03`, 'BMW 3er'])
        expect(chips.map((c) => c.attributes('aria-label'))).toEqual([
            `BMW 1er-Reihe 1K4 · Feld${nb}K ab${nb}*04`,
            `BMW 1er-Reihe 1K4 · Feld${nb}K *00 bis${nb}*03`,
            'BMW 320i',
        ])

        await chips[2]!.trigger('click')
        const choice = forms.filter((f) => 'fahrzeug' in f && !('zurueck' in f)).at(-1)!
        expect(choice.fahrzeug).toBe(7)
        expect(choice.post).toHaveBeenCalledWith('/fahrzeug', { preserveScroll: true })
    })

    it('says so when no car is in the shop yet, with the one way on that works', () => {
        const wrapper = mountPanel({ selector: { makes: [] } })

        expect(wrapper.get('.vsel__empty').text().replace(/\s+/g, ' ')).toBe('Hier ist noch kein Fahrzeug hinterlegt. Schreib uns, welches Auto du fährst.')
    })
})

describe('VehiclePanel — with a vehicle', () => {
    it('names the car, its count and the listing; „Fahrzeug entfernen“ takes it away', async () => {
        current.props.vehicle = VEHICLE
        const wrapper = mountPanel({ total: 1234 })

        expect(wrapper.find('.vsel').exists()).toBe(false)
        expect(wrapper.find('.vpanel__count').text()).toBe('1.234 Felgen mit Gutachten für BMW 3er Coupé')
        expect(wrapper.find('a.vpanel__go').text()).toBe('1.234 passende Felgen anzeigen')

        await wrapper.findAll('button').find((b) => b.text() === 'Fahrzeug entfernen')!.trigger('click')
        expect(routerMock.delete).toHaveBeenCalledWith('/fahrzeug', { preserveScroll: true })
    })

    it('says zero plainly — and once that the range is still empty', () => {
        current.props.vehicle = VEHICLE
        const wrapper = mountPanel({ total: 0, shopEmpty: true })

        expect(wrapper.find('.vpanel__count').text()).toBe('Noch ist keine Felge im Sortiment. Sobald die ersten mit Gutachten freigegeben sind, siehst du hier, welche an dein Auto dürfen.')
        expect(wrapper.find('a.vpanel__go').text()).toBe(ZERO_LABEL)
    })
})
