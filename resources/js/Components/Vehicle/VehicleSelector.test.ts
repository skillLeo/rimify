import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'
import type { LookupResult } from '../../types/pages'
import type { ContactProp } from '../../types/rimify'
import { stableHtml } from '../../texts/stableHtml'

const current: { props: Record<string, unknown>; url: string } = { props: {}, url: '/felgen-suchen' }
const forms: Array<Record<string, unknown> & { post: ReturnType<typeof vi.fn> }> = []
const get = vi.fn()

vi.mock('@inertiajs/vue3', () => ({
    usePage: () => current,
    useForm: (data: Record<string, unknown>) => {
        const form = reactive({ ...data, processing: false, errors: {}, post: vi.fn() })
        forms.push(form)

        return form
    },
    router: { get: (...args: unknown[]) => get(...args) },
    Link: defineComponent({
        props: { href: { type: String, required: true } },
        setup: (props, { slots }) => () => h('a', { href: props.href }, slots.default?.()),
    }),
}))

const { default: VehicleSelector } = await import('./VehicleSelector.vue')

/* The scan reads a photo on the device (tesseract): its own tests; here it only hands over what it read. */
const STUBS = { DocFacsimile: true, DocumentScan: true }

/* The search over the whole list answers from the server: this stands in for it, and says what it was asked. */
function serverAnswers(body: Record<string, unknown>): ReturnType<typeof vi.fn> {
    const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ total: 0, cars: [], groups: [], moreGroups: false, ...body }) }))
    vi.stubGlobal('fetch', fetch)

    return fetch
}

/* Past the pause the search waits for while the customer types. */
async function typed(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 300))
    await flushPromises()
}

// Fixtures only — the shop's address lives in config/rimify.php; this is a reserved example domain.
const CONTACT: ContactProp = { email: 'service@example.com', phone: null, phoneIntl: null, whatsapp: null, hours: 'Mo–Fr 9:00–17:00 Uhr' }
const MISS: LookupResult = { status: 'not_found', hsn: '9999', tsn: 'ZZZ' }

let mounted: VueWrapper[] = []

function mountSelector(props: Record<string, unknown>): VueWrapper {
    current.props = props
    const wrapper = mount(VehicleSelector, {
        props: { makes: [{ make: 'BMW', models: 3 }], models: [], variants: [], selectedMake: null, selectedModel: null },
        global: { stubs: STUBS },
    })
    mounted.push(wrapper)

    return wrapper
}

afterEach(() => {
    mounted.forEach((w) => w.unmount())
    mounted = []
    vi.unstubAllGlobals()
    current.url = '/felgen-suchen'
})

describe('VehicleSelector — a key-number miss (R-09)', () => {
    it('offers three ways forward, the third the contact form with the key numbers already in its subject (#26)', () => {
        current.url = '/felgen-suchen?hsn=9999&tsn=ZZZ'
        const wrapper = mountSelector({ lookup: MISS, contact: CONTACT })
        const routes = wrapper.find('.vsel__miss-actions').findAll('a, button')

        expect(routes.map((r) => r.text())).toEqual(['Schlüsselnummern prüfen', 'Stattdessen Marke wählen', 'Bei uns nachfragen'])

        const href = routes[2]!.attributes('href') ?? ''
        const query = new URLSearchParams(href.split('?')[1] ?? '')

        expect(href.startsWith('/kontakt?')).toBe(true)
        expect(query.get('betreff')).toBe('Fahrzeug nicht gefunden: HSN 9999 · TSN ZZZ')
        expect(query.get('von')).toBe('/felgen-suchen?hsn=9999&tsn=ZZZ')
        expect(wrapper.find('.vsel__miss-note').text()).toBe('Deine HSN und TSN stehen dann schon im Betreff.')
        expect(wrapper.html()).not.toContain('mailto:')
    })

    it('still offers three ways forward if the contact details were ever missing', () => {
        const wrapper = mountSelector({ lookup: MISS })
        const routes = wrapper.find('.vsel__miss-actions').findAll('a, button')

        expect(routes).toHaveLength(3)
        expect(routes[2]!.attributes('href')).toMatch(/^\/kontakt\?/)
    })

    it('shows no miss panel without a miss', () => {
        const wrapper = mountSelector({ contact: CONTACT })

        expect(wrapper.find('.vsel__miss').exists()).toBe(false)
    })
})

// An emptied test environment: no car at all is not a miss the visitor caused — and a real miss still says so.
describe('VehicleSelector — no car in the shop yet', () => {
    it('says no car is there yet, with a way to ask, and only calls it a miss once something is typed', async () => {
        current.props = {}
        current.url = '/rimify-check'
        const wrapper = mount(VehicleSelector, {
            props: { makes: [], models: [], variants: [], selectedMake: null, selectedModel: null },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)

        expect(wrapper.get('.vsel__empty').text().replace(/\s+/g, ' ')).toBe('Hier ist noch kein Fahrzeug hinterlegt. Schreib uns, welches Auto du fährst.')
        expect(new URLSearchParams(wrapper.get('.vsel__empty a').attributes('href')?.split('?')[1] ?? '').get('betreff')).toBe('Mein Fahrzeug ist nicht dabei')

        serverAnswers({ total: 0 })
        await wrapper.get('input[type="search"]').setValue('Porsche')
        await typed()

        expect(wrapper.get('.vsel__empty').text()).toBe('Kein Treffer. Prüfe die Schreibweise oder nutze die Schlüsselnummern.')
    })
})

// The live sweep of 01.10.2026: „0005/582“ pasted into the HSN left „/58“ in the TSN. One rule everywhere (splitKeys).
describe('VehicleSelector — a pair of key numbers in the HSN field', () => {
    const field = (wrapper: VueWrapper, placeholder: string) => wrapper.find<HTMLInputElement>(`input[placeholder="${placeholder}"]`)

    it('fills both fields from a pasted pair, with a slash or a space between them', async () => {
        const wrapper = mountSelector({ contact: CONTACT })

        for (const pair of ['0005/582', '0005 582']) {
            await field(wrapper, '0005').trigger('paste', { clipboardData: { getData: () => pair } })

            expect(field(wrapper, '0005').element.value, pair).toBe('0005')
            expect(field(wrapper, '582').element.value, pair).toBe('582')
        }
    })

    it('fills both fields from a pair the keyboard inserts, and shows the HSN as kept', async () => {
        const wrapper = mountSelector({ contact: CONTACT })

        expect(field(wrapper, '0005').attributes('maxlength')).toBeUndefined()

        await field(wrapper, '0005').setValue('0005-582')

        expect(field(wrapper, '0005').element.value).toBe('0005')
        expect(field(wrapper, '582').element.value).toBe('582')
    })
})

/*
 * On the RIMIFY-Check (#28) the selector keeps the page's wheel in every drill step's address, and sends the visitor back
 * to the question once the car is chosen — by the drill and by key numbers alike.
 */
describe('VehicleSelector — on a page that wants the visitor back', () => {
    const QUESTION = '/rimify-check?hersteller=borbet&felge=borbet-db8gt2&groesse=110'

    function mountOnCheck(props: Record<string, unknown> = {}, page: Record<string, unknown> = {}): VueWrapper {
        current.props = { contact: CONTACT, ...page }
        forms.length = 0
        get.mockReset()
        const wrapper = mount(VehicleSelector, {
            props: {
                makes: [{ make: 'BMW', models: 3 }], models: [], variants: [], selectedMake: null, selectedModel: null,
                basePath: '/rimify-check', baseQuery: { hersteller: 'borbet', felge: 'borbet-db8gt2', groesse: 110 }, returnTo: QUESTION,
                ...props,
            },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)

        return wrapper
    }

    it('keeps the wheel in the address of every drill step', async () => {
        const wrapper = mountOnCheck()

        await wrapper.find('.row-item').trigger('click')

        expect(get).toHaveBeenCalledWith('/rimify-check', { hersteller: 'borbet', felge: 'borbet-db8gt2', groesse: 110, marke: 'BMW' }, expect.objectContaining({ preserveScroll: true }))
    })

    it('ignores the second press of a double-click and the rows while a step loads (CHECK-03)', async () => {
        const wrapper = mountOnCheck()
        const row = wrapper.find('.row-item')

        await row.trigger('click', { detail: 2 })
        expect(get).not.toHaveBeenCalled()

        await row.trigger('click', { detail: 1 })
        expect(get).toHaveBeenCalledTimes(1)
        expect(row.attributes('disabled')).toBeDefined()

        await row.trigger('click', { detail: 1 })
        expect(get).toHaveBeenCalledTimes(1)
    })

    it('sends the return address with a variant picked and with key numbers', async () => {
        const variant = {
            id: 127, variant: 'xDrive30d', typeDesignation: 'G01', keyNumbers: '0005 / CKT', hsn: '0005', tsn: 'CKT', vsn: null,
            buildWindow: '2017–2021', buildKnown: true, powerPs: 265, bodyForm: null, needsReview: false, approval: null,
        }
        const wrapper = mountOnCheck({ selectedMake: 'BMW', selectedModel: 'X3', variants: [variant] })
        const [keys, choice] = forms

        await wrapper.find('.row-item').trigger('click')
        expect(choice).toMatchObject({ fahrzeug: 127, zurueck: QUESTION })
        expect(choice?.post).toHaveBeenCalledWith('/fahrzeug', { preserveScroll: true })

        await wrapper.find('form').trigger('submit')
        expect(keys).toMatchObject({ zurueck: QUESTION })
        expect(keys?.post).toHaveBeenCalledWith('/fahrzeug/schluesselnummern', { preserveScroll: true })
    })

    it('starts the make step again after a key-number miss without losing the wheel', () => {
        current.url = QUESTION
        const wrapper = mountOnCheck({}, { lookup: MISS })
        const restart = wrapper.findAll('.vsel__miss-actions a').find((a) => a.text() === 'Stattdessen Marke wählen')

        expect(restart?.attributes('href')).toBe(QUESTION)
    })
})

/*
 * A Gutachten splits the BMW 1K4 at extension 03/04 of its EG type approval; the halves carry different bolt
 * sets. Without key numbers and a build window both read „1K4“ — Feld K tells them apart.
 */
describe('VehicleSelector — the halves of one car', () => {
    it('names Feld K under a variant that has no key numbers, never squeezed beside an unknown build window', () => {
        const nb = String.fromCharCode(160)
        const row = (id: number, approval: string) => ({
            id, variant: '1K4', typeDesignation: '1K4', keyNumbers: 'HSN/TSN noch nicht hinterlegt', hsn: '', tsn: '', vsn: null,
            buildWindow: 'Bauzeitraum unbekannt', buildKnown: false, powerPs: null, bodyForm: null, needsReview: false, approval,
        })
        current.props = {}
        const wrapper = mount(VehicleSelector, {
            props: {
                makes: [], models: [], selectedMake: 'BMW', selectedModel: '1er-Reihe',
                variants: [row(80, `Feld${nb}K: e1*2007/46*0283, *00 bis${nb}*03`), row(82, `Feld${nb}K: e1*2007/46*0283, ab${nb}*04`)],
            },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)

        // Its own line under the name — never squeezed beside it, where the name gave way to „…“.
        expect(wrapper.findAll('.vsel__main .vsel__sub').map((n) => n.text())).toEqual([
            `Feld${nb}K: e1*2007/46*0283, *00 bis${nb}*03`,
            `Feld${nb}K: e1*2007/46*0283, ab${nb}*04`,
        ])
        // Beside Feld K an unknown build window says nothing: left out, so the number has the row's width.
        expect(wrapper.findAll('.vsel__note')).toHaveLength(0)
    })
})

/*
 * No vehicle dataset yet (KeyNumberSearch, the operator's brief of 05.10.2026, §8): the key-number column says so in one
 * sentence; Marke & Modell beside it is the way that works.
 */
describe('VehicleSelector — no vehicle dataset yet', () => {
    const CLOSED = 'Die Suche nach Schlüsselnummern ist erst möglich, wenn unsere Fahrzeugdaten hinterlegt sind – bis dahin findest du dein Auto über Marke & Modell.'

    it('says so in place of the key-number form', () => {
        const wrapper = mountSelector({ keyNumbersClosed: CLOSED })

        expect(wrapper.find('.vsel__closed').text()).toBe(CLOSED)
        expect(wrapper.find('.vsel__col--keys form').exists()).toBe(false)
    })

    it('shows the form once the search is open', () => {
        const wrapper = mountSelector({ keyNumbersClosed: null })

        expect(wrapper.find('.vsel__closed').exists()).toBe(false)
        expect(wrapper.find('.vsel__col--keys form').exists()).toBe(true)
    })
})
/*
 * „Fahrzeug wählen“ (the client's message of 26.11.2026, D-517, D-519): Marke → Modell → Fahrzeugform → Fahrzeugname →
 * the records, each with HSN, TSN, VSN and the period; a level with one entry is skipped; two records that read the same
 * in every line carry the dataset's number.
 */
describe('VehicleSelector — a model’s cars by form, by name, then the records', () => {
    const car = (id: number, over: Record<string, unknown>) => ({
        id, variant: '316Ci', typeDesignation: 'E46', keyNumbers: '0005 / 582', hsn: '0005', tsn: '582', vsn: '001',
        buildWindow: '12/1999 – 01/2004', buildKnown: true, powerKw: 85, powerPs: 116, bodyForm: 'Coupe', form: 'Coupe',
        number: 1000 + id, needsReview: false, approval: null, approvalShort: null, ...over,
    })
    const variants = [
        car(1, {}),
        car(2, {}),
        car(3, { vsn: '005', buildWindow: '12/2004 – 01/2007' }),
        car(4, { variant: '318Ci', vsn: '002' }),
        car(5, { variant: '320d', form: 'Kombi', bodyForm: 'Kombi', tsn: '600', vsn: null, buildWindow: 'seit 2020' }),
    ]

    function inModel(list = variants): VueWrapper {
        current.props = {}
        const wrapper = mount(VehicleSelector, {
            props: { makes: [], models: [], variants: list, selectedMake: 'BMW', selectedModel: '3er' },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)

        return wrapper
    }

    const labels = (w: VueWrapper) => w.findAll('.vsel__rows .row-item .vsel__label').map((r) => r.text())

    it('asks for the form first, in the data’s own words, then the name, then shows the records with what tells them apart', async () => {
        const wrapper = inModel()

        expect(wrapper.find('#vsel-drill-title').text()).toBe('Fahrzeugform wählen')
        expect(labels(wrapper)).toEqual(['Coupe', 'Kombi'])

        await wrapper.findAll('.vsel__rows .row-item')[0]!.trigger('click')
        expect(wrapper.find('#vsel-drill-title').text()).toBe('Fahrzeugname wählen')
        expect(labels(wrapper)).toEqual(['316Ci', '318Ci'])
        expect(wrapper.find('.vsel__back').text()).toBe('3er')

        await wrapper.findAll('.vsel__rows .row-item')[0]!.trigger('click')
        expect(wrapper.find('#vsel-drill-title').text()).toBe('Variante wählen')

        const rows = wrapper.findAll('.vsel__rows .row-item')
        expect(rows).toHaveLength(3)
        expect(rows[0]!.find('.vsel__sub').text()).toBe('HSN 0005 · TSN 582 · VSN 001 · 85 kW (116 PS)')
        expect(rows[2]!.find('.vsel__note').text()).toBe('12/2004 – 01/2007')
        // The two that read the same in every line carry the dataset's number; the one told apart by its VSN does not.
        expect(rows.map((r) => r.find('.vsel__number').exists() ? r.find('.vsel__number').text() : null)).toEqual(['Datensatz-Nr. 1001', 'Datensatz-Nr. 1002', null])

        // Back: the names, then the forms.
        await wrapper.find('.vsel__back').trigger('click')
        expect(wrapper.find('#vsel-drill-title').text()).toBe('Fahrzeugname wählen')
        await wrapper.find('.vsel__back').trigger('click')
        expect(wrapper.find('#vsel-drill-title').text()).toBe('Fahrzeugform wählen')
    })

    it('chooses a name with one record at once — its period already on the line', async () => {
        const wrapper = inModel()
        await wrapper.findAll('.vsel__rows .row-item')[0]!.trigger('click')

        const one = wrapper.findAll('.vsel__rows .row-item')[1]!
        expect(one.find('.vsel__note').text()).toBe('12/1999 – 01/2004')
        await one.trigger('click')

        const choice = forms.filter((f) => 'fahrzeug' in f).at(-1)!
        expect(choice.fahrzeug).toBe(4)
        expect(choice.post).toHaveBeenCalledWith('/fahrzeug', expect.anything())
    })

    it('skips a level with one entry: one form goes straight to the names, one record to the record', () => {
        const coupes = variants.filter((v) => v.form === 'Coupe')

        expect(inModel(coupes).find('#vsel-drill-title').text()).toBe('Fahrzeugname wählen')
        expect(inModel([variants[4]!]).find('#vsel-drill-title').text()).toBe('Variante wählen')
    })
})

describe('VehicleSelector — the key-number chooser', () => {
    it('gives each attribute of a candidate its own item, so none runs into the next (D-517)', () => {
        const lookup: LookupResult = {
            status: 'ambiguous', hsn: '1742', tsn: 'AAZ',
            distinction: {
                required: true, indistinguishable: false, attributes: ['build_period', 'power'], labels: { build_period: 'Bauzeitraum', power: 'Leistung' },
                rows: [
                    { id: 1, label: 'Alfa Romeo 2.9 V6 (952)', vsn: '00001', values: { build_period: '06/2016 – 05/2023', power: '375 kW' }, number: null },
                    { id: 2, label: 'Alfa Romeo 2.9 V6 (952)', vsn: '00001', values: { build_period: 'seit 06/2016', power: '375 kW' }, number: null },
                ],
            },
        }
        const wrapper = mountSelector({ lookup })
        const first = wrapper.findAll('.vsel__candidate')[0]!

        expect(first.findAll('.vsel__candidate-value').map((v) => v.text())).toEqual(['Bauzeitraum: 06/2016 – 05/2023', 'Leistung: 375 kW', 'VSN 00001'])
    })
})

/*
 * The client's list „Storefront 2.1“, #15 (D-531): Marke › Modell › Form › Typ › Name, and a search that finds a car by
 * Hersteller, Modell, Form, Typ, Name, HSN and TSN — „E36“ stands in the Typ, never in the model. Made-up key numbers.
 */
describe('VehicleSelector — the Typ between the form and the name (#15)', () => {
    const car = (id: number, over: Record<string, unknown> = {}) => ({
        id, variant: '316i', typeDesignation: '3/C (E36)', keyNumbers: `9901 / A0${id}`, hsn: '9901', tsn: `A0${id}`, vsn: null,
        buildWindow: '09/1990 – 08/1998', buildKnown: true, powerKw: 75, powerPs: 102, bodyForm: 'Coupe', form: 'Coupé',
        number: 2000 + id, needsReview: false, approval: null, approvalShort: null, ...over,
    })
    const threes = [
        car(1),
        car(2, { variant: '318is' }),
        car(3, { typeDesignation: '3/L (E46)', buildWindow: '04/1998 – 02/2005' }),
        car(4, { form: 'Limousine', bodyForm: 'Limousine', typeDesignation: '3/B (E36)' }),
        car(5, { form: 'Limousine', bodyForm: 'Limousine', typeDesignation: null, variant: '320i' }),
    ]

    function inModel(list = threes): VueWrapper {
        current.props = {}
        forms.length = 0
        const wrapper = mount(VehicleSelector, {
            props: { makes: [], models: [], variants: list, selectedMake: 'BMW', selectedModel: '3er Reihe' },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)

        return wrapper
    }

    const title = (w: VueWrapper) => w.find('#vsel-drill-title').text()
    const labels = (w: VueWrapper) => w.findAll('.vsel__rows .row-item .vsel__label').map((r) => r.text())
    const notes = (w: VueWrapper) => w.findAll('.vsel__rows .row-item .vsel__note').map((r) => r.text())
    const row = (w: VueWrapper, label: string) => w.findAll('.vsel__rows .row-item').find((r) => r.find('.vsel__label').text() === label)!

    it('asks for the form, then the Typ, then the name — a car without a Typ under „Ohne Typangabe“', async () => {
        const wrapper = inModel()

        expect(title(wrapper)).toBe('Fahrzeugform wählen')
        expect(labels(wrapper)).toEqual(['Coupé', 'Limousine'])

        await row(wrapper, 'Coupé').trigger('click')
        expect(title(wrapper)).toBe('Typ wählen')
        expect(labels(wrapper)).toEqual(['3/C (E36)', '3/L (E46)'])
        expect(notes(wrapper)).toEqual(['2 Fahrzeuge', '1 Fahrzeug'])
        expect(wrapper.find('.vsel__back').text()).toBe('3er Reihe')

        await row(wrapper, '3/C (E36)').trigger('click')
        expect(title(wrapper)).toBe('Fahrzeugname wählen')
        expect(labels(wrapper)).toEqual(['316i', '318is'])
        expect(wrapper.find('.vsel__back').text()).toBe('Coupé')

        // Back: the types, then the forms.
        await wrapper.find('.vsel__back').trigger('click')
        expect(title(wrapper)).toBe('Typ wählen')
        await wrapper.find('.vsel__back').trigger('click')
        expect(title(wrapper)).toBe('Fahrzeugform wählen')

        await row(wrapper, 'Limousine').trigger('click')
        expect(labels(wrapper)).toEqual(['3/B (E36)', 'Ohne Typangabe'])
    })

    it('skips the Typ where the form holds one, and opens where the address says — never at a form the model lacks', () => {
        expect(title(inModel(threes.filter((v) => v.typeDesignation === '3/C (E36)')))).toBe('Fahrzeugname wählen')

        current.url = '/felgen-suchen?marke=BMW&modell=3er%20Reihe&form=Coup%C3%A9&typ=3%2FC%20(E36)'
        const opened = inModel()
        expect(title(opened)).toBe('Fahrzeugname wählen')
        expect(labels(opened)).toEqual(['316i', '318is'])

        current.url = '/felgen-suchen?marke=BMW&modell=3er%20Reihe&form=Cabrio'
        expect(title(inModel())).toBe('Fahrzeugform wählen')
    })

    it('narrows the tree inside a model to what matches, case and spaces ignored, and keeps the search while drilling', async () => {
        const wrapper = inModel()
        const search = wrapper.get('input[type="search"]')

        expect(search.attributes('placeholder')).toBe('In 3er Reihe suchen')

        await search.setValue('E 36')
        expect(labels(wrapper)).toEqual(['Coupé', 'Limousine'])
        expect(notes(wrapper)).toEqual(['2 Fahrzeuge', '1 Fahrzeug'])

        await row(wrapper, 'Coupé').trigger('click')
        // The E46 holds no match: its row is gone.
        expect(labels(wrapper)).toEqual(['3/C (E36)'])
        expect((search.element as HTMLInputElement).value).toBe('E 36')

        await search.setValue('316i e36')
        await row(wrapper, '3/C (E36)').trigger('click')
        expect(labels(wrapper)).toEqual(['316i'])

        // The one match under the name is chosen at once.
        await row(wrapper, '316i').trigger('click')
        const choice = forms.filter((f) => 'fahrzeug' in f).at(-1)!
        expect(choice.fahrzeug).toBe(1)
    })

    it('finds by the key numbers too, and says so when nothing matches', async () => {
        const wrapper = inModel()
        const search = wrapper.get('input[type="search"]')

        await search.setValue('9901 a05')
        expect(labels(wrapper)).toEqual(['Limousine'])

        await search.setValue('e92')
        expect(labels(wrapper)).toEqual([])
        expect(wrapper.get('.vsel__empty').text()).toBe('Kein Treffer. Prüfe die Schreibweise oder nutze die Schlüsselnummern.')
    })
})

describe('VehicleSelector — the search over the whole list (#15)', () => {
    const hit = (id: number, model: string, type: string, variant: string, form = 'Coupé') => ({
        id, make: 'BMW', model, variant, typeDesignation: type, keyNumbers: `9901 / B0${id}`, hsn: '9901', tsn: `B0${id}`, vsn: null,
        buildWindow: '1995 – 2002', buildKnown: true, powerKw: 85, powerPs: 116, bodyForm: form, form, number: 3000 + id,
        needsReview: false, approval: null, approvalShort: null,
    })

    it('asks the server from two characters and lists the cars under where they stand; a car chosen is written', async () => {
        const fetch = serverAnswers({
            total: 3,
            cars: [hit(1, '3er Reihe', '3/C (E36)', '316i'), hit(2, '3er Reihe', '3/C (E36)', '318is'), hit(3, 'Z3', 'R/C', 'Z3 1.8 Roadster (E36/7)', 'Cabrio')],
        })
        forms.length = 0
        const wrapper = mountSelector({})
        const search = wrapper.get('input[type="search"]')

        expect(search.attributes('placeholder')).toBe('Suchen, z. B. 3er E36 oder 0005 683')

        await search.setValue('e')
        await typed()
        expect(fetch).not.toHaveBeenCalled()

        await search.setValue('E36')
        await typed()
        expect(fetch).toHaveBeenCalledTimes(1)
        expect(fetch.mock.calls[0]![0]).toBe('/api/v1/vehicles/search?q=E36')

        expect(wrapper.get('.vsel__found-line').text()).toBe('3 Fahrzeuge gefunden.')
        expect(wrapper.findAll('.vsel__found-head').map((n) => n.text())).toEqual(['BMW 3er Reihe · Coupé · 3/C (E36)', 'BMW Z3 · Cabrio · R/C'])
        expect(wrapper.findAll('.vsel__found .vsel__label').map((n) => n.text())).toEqual(['316i', '318is', 'Z3 1.8 Roadster (E36/7)'])
        // „BMW“ holds no „E36“ in its name: the make's own row is not offered.
        expect(wrapper.findAll('.vsel__rows > .row-item')).toHaveLength(0)

        await wrapper.findAll('.vsel__found .row-item')[2]!.trigger('click')
        const choice = forms.filter((f) => 'fahrzeug' in f).at(-1)!
        expect(choice.fahrzeug).toBe(3)
        expect(choice.post).toHaveBeenCalledWith('/fahrzeug', { preserveScroll: true })
    })

    it('above a page of hits, offers where they stand; a place opens the tree there, the search going along', async () => {
        serverAnswers({
            total: 3131,
            groups: [
                { make: 'BMW', model: '3er Reihe', form: 'Coupé', type: '3/C (E36)', count: 29 },
                { make: 'BMW', model: 'Z3', form: null, type: null, count: 2 },
            ],
        })
        get.mockReset()
        const wrapper = mountSelector({})

        await wrapper.get('input[type="search"]').setValue('bmw')
        await typed()

        // The make whose name matched first, then the places.
        expect(wrapper.findAll('.vsel__rows > .row-item .vsel__label').map((n) => n.text())).toEqual(['BMW'])
        expect(wrapper.get('.vsel__found-line').text()).toBe('3.131 Fahrzeuge gefunden – wähl, wo deins steht, oder such genauer, zum Beispiel „316i E36“.')
        const places = wrapper.findAll('.vsel__found .row-item')
        expect(places.map((p) => [p.find('.vsel__label').text(), p.find('.vsel__sub').text(), p.find('.vsel__note').text()])).toEqual([
            ['BMW 3er Reihe', 'Coupé · 3/C (E36)', '29 Fahrzeuge'],
            ['BMW Z3', 'Ohne Angabe · Ohne Typangabe', '2 Fahrzeuge'],
        ])

        await places[0]!.trigger('click')
        expect(get).toHaveBeenCalledWith(
            '/felgen-suchen',
            { marke: 'BMW', modell: '3er Reihe', form: 'Coupé', typ: '3/C (E36)', suche: 'bmw' },
            expect.objectContaining({ preserveScroll: true }),
        )
    })

    it('searches inside the chosen make', async () => {
        const fetch = serverAnswers({ total: 0 })
        current.props = {}
        const wrapper = mount(VehicleSelector, {
            props: { makes: [], models: [{ model: '3er Reihe', variants: 829 }, { model: 'Z3', variants: 30 }], variants: [], selectedMake: 'BMW', selectedModel: null },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)

        expect(wrapper.get('input[type="search"]').attributes('placeholder')).toBe('In BMW suchen, z. B. E36')
        await wrapper.get('input[type="search"]').setValue('3ER')
        await typed()

        expect(fetch.mock.calls[0]![0]).toBe('/api/v1/vehicles/search?q=3ER&marke=BMW')
        expect(wrapper.findAll('.vsel__rows > .row-item .vsel__label').map((n) => n.text())).toEqual(['3er Reihe'])
    })

    it('says so when the search cannot be asked, and leaves the makes', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, json: async () => ({}) })))
        const wrapper = mountSelector({})

        await wrapper.get('input[type="search"]').setValue('bm')
        await typed()

        expect(wrapper.get('.vsel__found-line').text()).toBe('Die Suche lässt sich gerade nicht laden. Wähl die Marke aus der Liste oder nutze die Schlüsselnummern.')
        expect(wrapper.findAll('.vsel__rows > .row-item .vsel__label').map((n) => n.text())).toEqual(['BMW'])
        expect(wrapper.find('.vsel__empty').exists()).toBe(false)
    })
})

describe('VehicleSelector — the scan and the homepage (#15)', () => {
    it('asks with the two numbers the scan read and the customer confirmed', async () => {
        forms.length = 0
        const wrapper = mountSelector({})
        const [keys] = forms

        wrapper.findComponent({ name: 'DocumentScan' }).vm.$emit('confirm', { hsn: '0005', tsn: '683' })
        await flushPromises()

        expect(keys).toMatchObject({ hsn: '0005', tsn: '683' })
        expect(keys?.post).toHaveBeenCalledWith('/fahrzeug/schluesselnummern', { preserveScroll: true })
    })

    it('offers no scan while the key numbers cannot be searched', () => {
        const wrapper = mountSelector({ keyNumbersClosed: 'Noch nicht möglich.' })

        expect(wrapper.findComponent({ name: 'DocumentScan' }).exists()).toBe(false)
    })

    it('reloads only its own props on a page with more on it, keeping the page as it is', async () => {
        get.mockReset()
        current.props = {}
        const wrapper = mount(VehicleSelector, {
            props: { makes: [{ make: 'BMW', models: 3 }], models: [], variants: [], selectedMake: null, selectedModel: null, basePath: '/', returnTo: '/', reloadOnly: ['selector'] },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)

        await wrapper.find('.row-item').trigger('click')

        expect(get).toHaveBeenCalledWith('/', { marke: 'BMW' }, expect.objectContaining({ only: ['selector'], preserveState: true, preserveScroll: true }))
    })

    it('as tabs, scrolls its panel to the answer the key numbers bring — at the hero\'s height the form fills it', async () => {
        const scrolled = vi.fn()
        HTMLElement.prototype.scrollTo = scrolled as unknown as typeof HTMLElement.prototype.scrollTo
        current.props = { lookup: MISS, contact: CONTACT }
        const wrapper = mount(VehicleSelector, {
            props: { makes: [{ make: 'BMW', models: 3 }], models: [], variants: [], selectedMake: null, selectedModel: null, layout: 'tabs' },
            global: { stubs: STUBS },
        })
        mounted.push(wrapper)
        await flushPromises()

        expect(wrapper.find('[role="tab"][aria-selected="true"]').text()).toBe('HSN/TSN')
        expect(wrapper.find('.vsel__miss').exists()).toBe(true)
        expect(scrolled).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }))
        expect(scrolled.mock.contexts[0]).toBe(wrapper.find('.vsel__col--keys').element)
    })
})

/* B4 (D-538): with no text changed in Inhalte › Texte, the page reads exactly as before the texts became editable. */
describe('B4 · the page as before, while no text is changed', () => {
    it('renders the same markup', async () => {
        expect(stableHtml(mountSelector({}).html())).toMatchSnapshot()
    })
})
