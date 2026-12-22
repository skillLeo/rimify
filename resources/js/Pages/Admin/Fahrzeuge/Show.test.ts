import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

const sent: string[] = []
const deleted: string[] = []

vi.mock('@inertiajs/vue3', async () => {
    const { defineComponent, h, reactive } = await import('vue')

    return {
        Link: defineComponent({ props: { href: { type: String, required: true } }, setup: (props, { slots }) => () => h('a', { href: props.href }, slots.default?.()) }),
        router: {
            delete: (url: string, options?: { onFinish?: () => void }) => {
                deleted.push(url)
                options?.onFinish?.()
            },
        },
        usePage: () => ({ props: { errors: {} } }),
        useForm: (initial: Record<string, unknown>) => {
            const form = reactive({
                ...initial,
                errors: {},
                processing: false,
                isDirty: true,
                put(url: string) {
                    sent.push(url)
                },
                data() {
                    return { ...initial }
                },
                clearErrors() {},
                setError() {},
            })

            return form
        },
    }
})

vi.mock('../../../Layouts/AdminLayout.vue', () => ({ default: {} }))

const { default: Show } = await import('./Show.vue')

type Props = InstanceType<typeof Show>['$props']

const vehicle = {
    id: 9, name: 'BMW 1er 187', keys: '0005 · 123', vsn: null, typeDesignation: '187', window: '09/2004 – 08/2011', power: '100 kW',
    bodyForm: null, axleFront: 1100, axleRear: 1100, maxSpeed: null, needsReview: true, complete: false,
}

function page(overrides: Partial<Props> = {}) {
    return mount(Show, {
        props: { vehicle, rows: [], topSpeed: { needed: false, released: 0, documents: [] }, owed: [], can: { edit: true }, ...overrides } as Props,
        global: { stubs: { AdminPage: { template: '<div><slot /></div>' }, AdminConfirm: { props: ['open', 'title', 'body'], emits: ['confirm'], template: '<div v-if="open" data-confirm><p class="confirm-title">{{ title }}</p><p class="confirm-body">{{ body }}</p><button type="button" class="confirm-yes" @click="$emit(\'confirm\')">Ja</button></div>' } } },
    })
}

/*
 * D-287 (the operator's answers of 18.10.2026): field T is asked only where a released Gutachten for this car needs it,
 * and the page names each with what is recorded; elsewhere it is optional, and the page says why.
 */
describe('Fahrzeuge › Show', () => {
    it('asks for T where a released Gutachten needs it, naming each and why, and says what the shop waits for', () => {
        const wrapper = page({
            topSpeed: {
                needed: true,
                released: 2,
                documents: [{ id: 4, label: 'ABE 55255', href: '/admin/gutachten/4', why: 'Laut den Angaben druckt das Gutachten eine Tabelle zur Tragfähigkeit bei hoher Geschwindigkeit.' }],
            },
            owed: ['T'],
        })

        expect(wrapper.find('label[for="fs-speed"]').text()).toBe('Höchstgeschwindigkeit in km/h (Feld T)')
        expect(wrapper.find('[data-speed-why] p').text()).toBe('Für die Reifen nötig:')
        expect(wrapper.find('[data-speed-why] li').text()).toBe('ABE 55255: Laut den Angaben druckt das Gutachten eine Tabelle zur Tragfähigkeit bei hoher Geschwindigkeit.')
        expect(wrapper.find('[data-speed-why] a').attributes('href')).toBe('/admin/gutachten/4')
        expect(wrapper.find('#fs-speed').attributes('aria-describedby')).toBe('fs-speed-why fs-speed-err')
        expect(wrapper.find('.fs-warn').text()).toBe(
            'Diesem Fahrzeug fehlt die Höchstgeschwindigkeit (Feld T). Solange sie fehlt, kann der Shop die Reifen dafür nicht bestätigen – Kunden fragt er nicht danach.'
        )
    })

    it('says where the list of rows is cut, and counts them all (the admin audit’s F-37)', () => {
        const rows = Array.from({ length: 3 }, (_, i) => ({ id: i + 1, documentId: 4, document: 'ABE 55255', documentHref: '/admin/gutachten/4', wheel: 'Borbet Y', size: '8J × 18 ET 35', status: 'published', requiresEntry: false, conditions: 0 }))

        expect(page({ rows, rowsTotal: 1_204 }).find('.fs-cut').text()).toBe('Hier stehen die ersten 3 von 1.204 Zeilen, nach Gutachten geordnet. Die übrigen stehen auf der Seite ihres Gutachtens.')
        expect(page({ rows, rowsTotal: 3 }).find('.fs-cut').exists()).toBe(false)
    })

    it('corrects a car typed by hand that nothing refers to, and says why another stays as it is (the admin audit’s F-17)', async () => {
        const values = { make: 'Prüfwerk', model: 'Größe Eins', variant: '1.6 Limousine', type_designation: 'PW1', hsn: '0005', tsn: 'ZZ8', eg_number: 'e1*2007/46*0999*02', power_kw: '90', build_from: '03.2019', build_to: '', body_form: '', drive_axle: '' }
        const open = page({ identity: { kind: 'manuell', correctable: true, why: null, form: values, stamp: 'id-1' }, bodyForms: ['Limousine'], drives: ['Allrad'] })

        expect(open.find('.fs-rule').text()).toBe('Von Hand angelegt. Du kannst die Angaben korrigieren oder das Fahrzeug entfernen, solange kein freigegebenes Gutachten und keine Bestellung darauf beruht.')
        await open.findAll('button').find((b) => b.text() === 'Angaben korrigieren')!.trigger('click')
        expect((open.find('#fk-make').element as HTMLInputElement).value).toBe('Prüfwerk')
        expect(open.find('label[for="fk-kw"]').text()).toContain('(Feld P.2)')

        sent.length = 0
        await open.find('form.fk-form').trigger('submit')
        expect(sent).toEqual(['/admin/fahrzeuge/9/angaben'])

        const why = 'Dieses Fahrzeug steht im Gutachten ABE 55255. Seine Angaben bleiben deshalb, wie sie sind, und es lässt sich nicht entfernen. Was ein Gutachten über das Fahrzeug sagt, änderst du über „Neue Fassung anlegen“ auf der Seite des Gutachtens.'
        const kept = page({
            identity: { kind: 'manuell', correctable: false, why, form: null, stamp: null, removable: false, removeWhy: null, documents: [{ id: 4, label: 'ABE 55255', href: '/admin/gutachten/4' }], drafts: [] },
            can: { edit: true, remove: true },
        })
        expect(kept.findAll('button').some((b) => b.text() === 'Angaben korrigieren' || b.text() === 'Fahrzeug entfernen')).toBe(false)
        expect(kept.find('.fs-rule').text()).toBe(why)
        // Where to change what the Gutachten says: its own page, „Neue Fassung anlegen“ (D-537).
        expect(kept.find('.fs-docs a').attributes('href')).toBe('/admin/gutachten/4')
    })

    /*
     * B3 (the client's list Admin 2.1, item 3; D-537): a car a person added is removed softly, after a question that says what
     * happens; a car a draft still names says which draft to take it out of; a car from the vehicle list stays as delivered.
     */
    it('removes a car a person added after asking, and says what happens to it', async () => {
        const wrapper = page({ identity: { kind: 'gutachten', correctable: true, why: null, form: {}, stamp: 'id-1', removable: true, removeWhy: null, documents: [], drafts: [] }, can: { edit: true, remove: true } })

        expect(wrapper.find('.fs-rule').text()).toBe('Aus einem Gutachten angelegt. Du kannst die Angaben korrigieren oder das Fahrzeug entfernen, solange kein freigegebenes Gutachten und keine Bestellung darauf beruht.')
        expect(wrapper.find('[data-confirm]').exists()).toBe(false)

        await wrapper.find('[data-remove-vehicle]').trigger('click')
        expect(wrapper.find('.confirm-title').text()).toBe('Fahrzeug entfernen?')
        expect(wrapper.find('.confirm-body').text()).toBe('BMW 1er 187 verschwindet aus der Fahrzeugauswahl im Shop und aus dieser Liste. Im Protokoll bleibt es stehen, und der nächste Import holt es nicht zurück.')

        deleted.length = 0
        await wrapper.find('.confirm-yes').trigger('click')
        expect(deleted).toEqual(['/admin/fahrzeuge/9'])
    })

    it('offers no removal without the right, and names the draft a car must leave first', () => {
        const identity = { kind: 'manuell' as const, correctable: true, why: null, form: {}, stamp: 'id-1', removable: false, removeWhy: 'Das Fahrzeug steht noch im Entwurf ABE 1. Nimm es dort zuerst heraus – dann lässt es sich entfernen.', documents: [], drafts: [{ id: 7, label: 'ABE 1', href: '/admin/gutachten/7' }] }
        const draft = page({ identity, can: { edit: true, remove: true } })

        expect(draft.find('[data-remove-vehicle]').exists()).toBe(false)
        expect(draft.find('[data-vehicle-remove-why]').text()).toBe('Das Fahrzeug steht noch im Entwurf ABE 1. Nimm es dort zuerst heraus – dann lässt es sich entfernen.')
        expect(draft.findAll('.fs-docs a').map((a) => a.attributes('href'))).toEqual(['/admin/gutachten/7'])

        const noRight = page({ identity: { ...identity, removable: true, removeWhy: null, drafts: [] }, can: { edit: true, remove: false } })
        expect(noRight.find('[data-remove-vehicle]').exists()).toBe(false)
        expect(noRight.findAll('button').some((b) => b.text() === 'Angaben korrigieren')).toBe(true)
    })

    it('corrects a car from the vehicle list too, a year alone where the month is not known, and names the fields corrected (D-546)', async () => {
        const values = { make: 'BMW', model: '1er', variant: '118i', type_designation: '187', hsn: '0005', tsn: '123', eg_number: '', power_kw: '', build_from: '2004', build_to: '', body_form: '', drive_axle: '', source_page: '' }
        const wrapper = page({ identity: { kind: 'liste', correctable: true, why: null, form: values, stamp: 'id-1', removable: true, removeWhy: null, documents: [], drafts: [], locked: false, lockLine: null, corrected: ['Leistung', 'Bauzeitraum'] }, can: { edit: true, remove: true }, bodyForms: [], drives: [] })

        expect(wrapper.find('[data-vehicle-rule]').text()).toBe('Aus der Fahrzeugliste. Was du korrigierst, überschreibt der nächste Import nicht ohne Rückfrage. Du kannst die Angaben korrigieren oder das Fahrzeug entfernen, solange kein freigegebenes Gutachten und keine Bestellung darauf beruht.')
        expect(wrapper.find('[data-vehicle-corrected]').text()).toBe('Manuell korrigiert Leistung, Bauzeitraum')

        await wrapper.findAll('button').find((b) => b.text() === 'Angaben korrigieren')!.trigger('click')
        expect(wrapper.find('#fk-from').attributes('placeholder')).toBe('MM.JJJJ oder JJJJ')
        expect(wrapper.find('label[for="fk-kw"]').text()).toBe('Leistung in kW (Feld P.2, optional)')
        // Nothing rests on it: saved at once.
        sent.length = 0
        await wrapper.find('form.fk-form').trigger('submit')
        expect(sent).toEqual(['/admin/fahrzeuge/9/angaben'])
    })

    it('on a car a released Gutachten names, shows what the change moves and asks a reason before it saves (D-546)', async () => {
        const values = { make: 'BMW', model: '1er', variant: '118i', type_designation: '187', hsn: '0005', tsn: '123', eg_number: '', power_kw: '100', build_from: '09.2004', build_to: '', body_form: '', drive_axle: '', source_page: '' }
        const lockLine = 'Dieses Fahrzeug steht im Gutachten ABE 55255. Eine Korrektur ändert die Antworten im Shop – vor dem Speichern siehst du, wie viele, und gibst einen kurzen Grund an.'
        const asked: string[] = []
        const fetchMock = vi.fn(async (url: string) => {
            asked.push(url)

            return new Response(JSON.stringify({ answers: 3, pairs: 4, documents: [{ id: 4, label: 'ABE 55255', href: '/admin/gutachten/4' }], orders: 1, needsReason: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
        })
        vi.stubGlobal('fetch', fetchMock)

        const wrapper = page({ identity: { kind: 'liste', correctable: true, why: null, form: values, stamp: 'id-1', removable: false, removeWhy: 'Dieses Fahrzeug steht im Gutachten ABE 55255. Es lässt sich deshalb nicht entfernen.', documents: [{ id: 4, label: 'ABE 55255', href: '/admin/gutachten/4' }], drafts: [], locked: true, lockLine, corrected: [] }, can: { edit: true, remove: true }, bodyForms: [], drives: [] })

        expect(wrapper.find('[data-vehicle-rule]').text()).toBe(lockLine)
        expect(wrapper.find('[data-remove-vehicle]').exists()).toBe(false)

        await wrapper.findAll('button').find((b) => b.text() === 'Angaben korrigieren')!.trigger('click')
        const submit = wrapper.find('.fk-actions button[type="submit"]')
        expect(submit.text()).toBe('Weiter: Auswirkung prüfen')

        // First the effect, nothing saved.
        sent.length = 0
        await wrapper.find('form.fk-form').trigger('submit')
        await new Promise((resolve) => setTimeout(resolve, 0))
        await wrapper.vm.$nextTick()

        expect(asked).toEqual(['/admin/fahrzeuge/9/angaben/folgen'])
        expect(sent).toEqual([])
        expect(wrapper.find('[data-correction-impact] .fk-impact__lead').text()).toBe('Diese Änderung ändert 3 Antworten im Shop.')
        expect(wrapper.find('[data-correction-impact]').text()).toContain('Das Fahrzeug steht im Gutachten ABE 55255.')
        expect(wrapper.find('[data-correction-impact]').text()).toContain('Es steht in einer Bestellung. Bestellungen behalten die Angaben vom Kauf.')
        expect(wrapper.find('label[for="fk-reason"]').text()).toBe('Warum korrigierst du die Angaben? (kommt ins Protokoll)')
        expect(wrapper.find('.fk-actions button[type="submit"]').text()).toBe('Korrektur speichern')

        // Then the save, with its reason.
        await wrapper.find('#fk-reason').setValue('Tippfehler im Hersteller')
        await wrapper.find('form.fk-form').trigger('submit')
        expect(sent).toEqual(['/admin/fahrzeuge/9/angaben'])

        vi.unstubAllGlobals()
    })

    it('asks a car typed from a Gutachten for what the document names and the page — never for key numbers', async () => {
        const values = { make: 'BMW', model: '3er-Reihe', variant: '', type_designation: '3C', eg_number: 'e1*2001/116*0447*11', body_form: '', drive_axle: '', source_page: '3' }
        const wrapper = page({ identity: { kind: 'gutachten', correctable: true, why: null, form: values, stamp: 'id-1', removable: true, removeWhy: null, documents: [], drafts: [] }, bodyForms: [], drives: [] })

        await wrapper.findAll('button').find((b) => b.text() === 'Angaben korrigieren')!.trigger('click')
        expect((wrapper.find('#fk-page').element as HTMLInputElement).value).toBe('3')
        expect(wrapper.find('#fk-hsn').exists()).toBe(false)
        expect(wrapper.find('#fk-kw').exists()).toBe(false)
        expect(wrapper.find('#fk-from').exists()).toBe(false)
        expect(wrapper.find('label[for="fk-type"]').text()).toBe('Fahrzeugtyp (wie im Gutachten)')
    })

    // D-291: each axle on its own, as the shop asks the customer.
    it('names the one axle that is missing, and both where both are', () => {
        expect(page({ owed: ['8.2'] }).find('.fs-warn').text()).toBe(
            'Diesem Fahrzeug fehlt die Achslast hinten (Feld 8.2). Solange sie fehlt, kann der Shop die Reifen dafür nicht bestätigen – Kunden fragt er nicht danach.'
        )
        expect(page({ owed: ['8.1', '8.2', 'T'] }).find('.fs-warn').text()).toBe(
            'Diesem Fahrzeug fehlen die Achslasten (Felder 8.1 und 8.2) und die Höchstgeschwindigkeit (Feld T). Solange sie fehlen, kann der Shop die Reifen dafür nicht bestätigen – Kunden fragt er nicht danach.'
        )
    })

    it('says why T is not needed where nothing needs it — no warning over a figure nothing asks for', () => {
        const wrapper = page({ topSpeed: { needed: false, released: 1, documents: [] } })

        expect(wrapper.find('label[for="fs-speed"]').text()).toBe('Höchstgeschwindigkeit in km/h (Feld T)')
        expect(wrapper.find('[data-speed-why]').text()).toContain('Für die Reifen nicht nötig')
        expect(wrapper.find('.fs-warn').exists()).toBe(false)

        const none = page()

        // D-483: no Gutachten needs it, released or not — the tyres rest on what the paper gives beside each size.
        expect(none.find('[data-speed-why]').text()).toContain('Für die Reifen nicht nötig')
        expect(none.find('[data-speed-why]').text()).not.toContain('Lastindex')
        // Read only, without the edit right: never „fehlt“ beside a top speed nothing needs.
        expect(page({ topSpeed: { needed: false, released: 1, documents: [] }, can: { edit: false } }).text()).toContain('nicht eingetragen – für die Reifen nicht nötig')
    })

    it('asks first before taking away a value the shop’s answers rest on — and not for a top speed nothing needs', async () => {
        const complete = { ...vehicle, maxSpeed: 250, needsReview: false, complete: true }
        const optional = page({ vehicle: complete, topSpeed: { needed: false, released: 1, documents: [] } })

        await optional.find('#fs-speed').setValue('')
        await optional.find('form').trigger('submit')

        expect(optional.find('[data-confirm]').exists()).toBe(false)
        expect(sent.at(-1)).toBe('/admin/fahrzeuge/9')

        const needed = page({ vehicle: complete, topSpeed: { needed: true, released: 1, documents: [] } })
        const before = sent.length

        await needed.find('#fs-speed').setValue('')
        await needed.find('form').trigger('submit')

        expect(needed.find('[data-confirm]').exists()).toBe(true)
        expect(sent).toHaveLength(before)
    })
})
