import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'

/*
 * Inhalte › Texte (D-528, D-538): each text with its default beside it, saved one at a time, „Standard wiederherstellen“ where the
 * admin's own wording stands, and only read where the role may not write; a search across every page, and under each page what stays
 * as it is, with its reason.
 */

const put = vi.fn()
const del = vi.fn()
const inertiaProps = reactive<{ errors: Record<string, string> }>({ errors: {} })

vi.mock('@inertiajs/vue3', () => ({
    router: { put: (...args: unknown[]) => put(...args), delete: (...args: unknown[]) => del(...args) },
    usePage: () => ({ props: inertiaProps }),
}))

vi.mock('../../../Layouts/AdminLayout.vue', () => ({ default: defineComponent({ setup: (_, { slots }) => () => slots.default?.() }) }))
vi.mock('../../../Components/Admin/AdminPage.vue', () => ({
    default: defineComponent({
        props: { title: { type: String, default: '' }, context: { type: String, default: '' } },
        setup: (props, { slots }) => () => h('main', [h('h1', props.title), h('p', { class: 'context' }, props.context), slots.default?.()]),
    }),
}))

const { default: Page } = await import('./Index.vue')

const row = (key: string, label: string, def: string, own: string | null = null) => ({ key, label, default: def, own, placeholders: ['{fahrzeug}'], required: key.endsWith('titel') ? ['{fahrzeug}'] : [], max: key.endsWith('titel') ? 120 : 240 })

const GROUPS = [
    {
        key: 'check',
        page: 'RIMIFY-Check',
        view: '/felgen',
        texts: [
            row('check.freigegeben.titel', 'Freigegeben · Titel', 'Freigegeben für {fahrzeug}'),
            row('check.freigegeben.satz', 'Freigegeben · Satz', '', 'Die Felge darf an deinen {fahrzeug}.'),
        ],
        locked: [],
    },
]

const plain = (key: string, label: string, def: string, own: string | null = null) => ({ ...row(key, label, def, own), placeholders: [], required: [] })

const PAGES = [
    ...GROUPS,
    {
        key: 'warenkorb',
        page: 'Warenkorb',
        view: '/warenkorb',
        texts: [plain('warenkorb.leer.titel', 'Überschrift', 'Dein Warenkorb ist leer'), plain('warenkorb.weiter', 'Knopf', 'Weiter einkaufen')],
        locked: [
            { text: 'Zahlungspflichtig bestellen', reason: 'Gesetzlich vorgeschriebener Wortlaut (§ 312j BGB).' },
            { text: 'inkl. MwSt.', reason: 'Preisangabe nach der Preisangabenverordnung.' },
            { text: 'zzgl. Versand', reason: 'Preisangabe nach der Preisangabenverordnung.' },
            { text: 'Der Cookie-Hinweis mit allen seinen Texten', reason: 'Wie die Datenschutzerklärung.', whole: true },
        ],
    },
    {
        key: 'bestellung',
        page: 'Bestellung',
        view: null,
        texts: [plain('bestellung.danke', 'Überschrift', 'Danke für deine Bestellung', 'Vielen Dank – deine Bestellung ist da')],
        locked: [],
    },
]

describe('Admin › Texte', () => {
    it('shows each text with its default, and saves only a changed one', async () => {
        const wrapper = mount(Page, { props: { groups: GROUPS, can: { update: true } } })
        const title = wrapper.find('[data-text="check.freigegeben.titel"]')

        expect(wrapper.find('.context').text()).toBe('2 Texte auf einer Seite · jede Änderung gilt sofort')
        expect((title.find('input').element as HTMLInputElement).value).toBe('Freigegeben für {fahrzeug}')
        expect(title.text()).toContain('Standard: „Freigegeben für {fahrzeug}“')
        expect(title.findAll('button')[0]!.attributes('disabled')).toBeDefined()
        // Nothing of its own: nothing to restore.
        expect(title.findAll('button')[1]!.attributes('disabled')).toBeDefined()

        await title.find('input').setValue('Passt an deinen {fahrzeug}')
        await title.findAll('button')[0]!.trigger('click')

        expect(put).toHaveBeenCalledWith('/admin/texte/check.freigegeben.titel', { value: 'Passt an deinen {fahrzeug}' }, expect.any(Object))
    })

    it('restores the default where the admin’s own wording stands', async () => {
        const wrapper = mount(Page, { props: { groups: GROUPS, can: { update: true } } })
        const sentence = wrapper.find('[data-text="check.freigegeben.satz"]')

        expect(sentence.text()).toContain('Standard: kein Satz')
        expect(sentence.find('.tx__own').text()).toBe('Eigener Text')

        await sentence.findAll('button')[1]!.trigger('click')

        expect(del).toHaveBeenCalledWith('/admin/texte/check.freigegeben.satz', expect.any(Object))
    })

    it('only shows the texts to a role that may not write them', () => {
        const writer = mount(Page, { props: { groups: GROUPS, can: { update: true } } })
        const reader = mount(Page, { props: { groups: GROUPS, can: { update: false } } })

        // The precondition: a writer gets a field and the two buttons per text.
        expect(writer.findAll('.tx__input')).toHaveLength(2)
        expect(writer.findAll('.tx__actions button')).toHaveLength(4)

        expect(reader.find('.tx__input').exists()).toBe(false)
        expect(reader.find('button').exists()).toBe(false)
        expect(reader.find('[data-text="check.freigegeben.satz"] .tx__readonly').text()).toBe('Die Felge darf an deinen {fahrzeug}.')
        // Reading includes finding: the search stands for a reader too.
        expect(reader.find('#tx-search').exists()).toBe(true)
    })

    it('counts the texts per page and what stays as it is, with a link to the page in the shop', () => {
        const wrapper = mount(Page, { props: { groups: PAGES, can: { update: true } } })

        expect(wrapper.find('.context').text()).toBe('5 Texte auf 3 Seiten · 4 bleiben, wie sie sind · jede Änderung gilt sofort')
        expect(wrapper.find('[data-group="warenkorb"] .tx__counts').text()).toBe('2 Texte · 4 bleiben, wie sie sind')
        expect(wrapper.find('[data-group="bestellung"] .tx__counts').text()).toBe('1 Text')
        expect(wrapper.find('[data-group="warenkorb"] .tx__see').attributes('href')).toBe('/warenkorb')
        // A page with no address of its own (an order needs its number) gets no link.
        expect(wrapper.find('[data-group="bestellung"] .tx__see').exists()).toBe(false)
        // Only the first page stands open; the rest open on a click.
        expect(wrapper.find('[data-group="check"]').attributes('open')).toBeDefined()
        expect(wrapper.find('[data-group="warenkorb"]').attributes('open')).toBeUndefined()
    })

    it('lists what stays as it is under its page, gathered under each reason', () => {
        const wrapper = mount(Page, { props: { groups: PAGES, can: { update: true } } })
        const locked = wrapper.find('[data-group="warenkorb"] [data-locked]')
        const reasons = locked.findAll('.tx__reason')

        expect(locked.find('h3').text()).toBe('Bleibt, wie es ist')
        expect(reasons).toHaveLength(3)
        expect(reasons[0]!.find('.tx__why').text()).toBe('Gesetzlich vorgeschriebener Wortlaut (§ 312j BGB).')
        expect(reasons[0]!.findAll('li').map((li) => li.text())).toEqual(['„Zahlungspflichtig bestellen“'])
        expect(reasons[1]!.findAll('li').map((li) => li.text())).toEqual(['„inkl. MwSt.“', '„zzgl. Versand“'])
        // A whole component is named in words, not quoted as if it were a text.
        expect(reasons[2]!.findAll('li').map((li) => li.text())).toEqual(['Der Cookie-Hinweis mit allen seinen Texten'])
        // A page with nothing locked shows no such section.
        expect(wrapper.find('[data-group="bestellung"] [data-locked]').exists()).toBe(false)
    })

    it('finds a text by the words of its default or of the saved wording, opens its page and hides the others', async () => {
        const wrapper = mount(Page, { props: { groups: PAGES, can: { update: true } } })

        // ae stands for ä, and case does not matter.
        await wrapper.find('#tx-search').setValue('WARENKORB')

        expect(wrapper.find('#tx-search-hits').text()).toBe('1 Text gefunden')
        expect(wrapper.findAll('[data-text]').map((el) => el.attributes('data-text'))).toEqual(['warenkorb.leer.titel'])
        expect(wrapper.find('[data-group="warenkorb"]').attributes('open')).toBeDefined()
        expect(wrapper.find('[data-group="check"]').exists()).toBe(false)

        // The admin's saved wording is searched as well as the default.
        await wrapper.find('#tx-search').setValue('vielen dank')
        expect(wrapper.findAll('[data-text]').map((el) => el.attributes('data-text'))).toEqual(['bestellung.danke'])

        await wrapper.find('#tx-search').setValue('Ueberschrift leer')
        expect(wrapper.findAll('[data-text]').map((el) => el.attributes('data-text'))).toEqual(['warenkorb.leer.titel'])

        // The locked texts are found too, under their page.
        await wrapper.find('#tx-search').setValue('mwst')
        expect(wrapper.findAll('[data-text]')).toHaveLength(0)
        expect(wrapper.findAll('[data-group="warenkorb"] [data-locked] li').map((li) => li.text())).toEqual(['„inkl. MwSt.“'])

        await wrapper.find('#tx-search').setValue('Radlager')
        expect(wrapper.find('[data-no-hit]').text()).toBe('Kein Text enthält „Radlager“.')
        expect(wrapper.find('[data-group]').exists()).toBe(false)

        // Cleared, every page is back, and only the first stands open.
        await wrapper.find('#tx-search').setValue('')
        expect(wrapper.findAll('[data-group]')).toHaveLength(3)
        expect(wrapper.find('#tx-search-hits').text()).toBe('')
        expect(wrapper.find('[data-group="warenkorb"]').attributes('open')).toBeUndefined()
    })

    it('keeps a row in view while its own field is edited during a search', async () => {
        const wrapper = mount(Page, { props: { groups: PAGES, can: { update: true } } })

        await wrapper.find('#tx-search').setValue('leer')
        expect(wrapper.find('[data-text="warenkorb.leer.titel"]').exists()).toBe(true)

        await wrapper.find('[data-text="warenkorb.leer.titel"] .tx__input').setValue('Noch nichts drin')

        expect(wrapper.find('[data-text="warenkorb.leer.titel"]').exists()).toBe(true)
        expect(wrapper.find('[data-text="warenkorb.leer.titel"] .tx__actions button').attributes('disabled')).toBeUndefined()
    })

    it('gives a long text a box that shows it whole', () => {
        const long = 'Wir prüfen jede Bestellung, bevor sie das Lager verlässt: Felge, Reifen, Ventile und Schrauben gehören zusammen, und alles passt zu deinem Fahrzeug.'
        const groups = [{ key: 'kasse', page: 'Kasse', view: '/kasse', texts: [plain('kasse.hinweis', 'Satz', long), plain('kasse.knopf', 'Knopf', 'Weiter')], locked: [] }]
        const wrapper = mount(Page, { props: { groups, can: { update: true } } })

        expect(wrapper.find('[data-text="kasse.hinweis"] textarea').exists()).toBe(true)
        expect(wrapper.find('[data-text="kasse.knopf"] textarea').exists()).toBe(false)
        expect(wrapper.find('[data-text="kasse.knopf"] input').exists()).toBe(true)
    })
})
