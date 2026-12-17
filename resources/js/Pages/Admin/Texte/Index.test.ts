import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'

/*
 * Inhalte › Texte (D-528): each text with its default beside it, saved one at a time, „Standard wiederherstellen“ where the admin's
 * own wording stands, and only read where the role may not write.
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
        page: 'RIMIFY-Check',
        texts: [
            row('check.freigegeben.titel', 'Freigegeben · Titel', 'Freigegeben für {fahrzeug}'),
            row('check.freigegeben.satz', 'Freigegeben · Satz', '', 'Die Felge darf an deinen {fahrzeug}.'),
        ],
    },
]

describe('Admin › Texte', () => {
    it('shows each text with its default, and saves only a changed one', async () => {
        const wrapper = mount(Page, { props: { groups: GROUPS, can: { update: true } } })
        const title = wrapper.find('[data-text="check.freigegeben.titel"]')

        expect(wrapper.find('.context').text()).toBe('2 Texte · jede Änderung gilt sofort')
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
        const wrapper = mount(Page, { props: { groups: GROUPS, can: { update: false } } })

        expect(wrapper.find('input').exists()).toBe(false)
        expect(wrapper.find('button').exists()).toBe(false)
        expect(wrapper.find('[data-text="check.freigegeben.satz"] .tx__readonly').text()).toBe('Die Felge darf an deinen {fahrzeug}.')
    })
})
