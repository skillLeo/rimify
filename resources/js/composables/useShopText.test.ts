import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'

/*
 * The shop's standard texts (B4, D-538): a page prints its defaults while nobody changed a word, the admin's own wording where one
 * stands, and fills the values into their placeholders the way the template filled them.
 */

const props = reactive<{ shopTexts?: Record<string, string> }>({})
let inertia = true

vi.mock('@inertiajs/vue3', () => ({
    usePage: () => {
        if (!inertia) {
            throw new Error('outside an Inertia page')
        }

        return { props }
    },
}))

const { useShopText } = await import('./useShopText')

const DEFAULTS = {
    'warenkorb.titel': 'Dein Warenkorb',
    'warenkorb.anzahl': '{anzahl} Artikel für {fahrzeug}',
    'warenkorb.preis': 'Ab {betrag}',
}

function render(key: keyof typeof DEFAULTS, fill?: Record<string, unknown>) {
    return mount(
        defineComponent({
            setup() {
                const tx = useShopText(DEFAULTS)

                return () => h('p', tx(key, fill))
            },
        }),
    )
}

describe('useShopText', () => {
    it('prints the default while no own wording stands', () => {
        props.shopTexts = {}

        expect(render('warenkorb.titel').text()).toBe('Dein Warenkorb')
    })

    it('prints the admin’s own wording where one stands, and follows a change of it', async () => {
        props.shopTexts = { 'warenkorb.titel': 'Deine Auswahl' }
        const wrapper = render('warenkorb.titel')

        expect(wrapper.text()).toBe('Deine Auswahl')

        props.shopTexts = {}
        await nextTick()

        expect(wrapper.text()).toBe('Dein Warenkorb')
    })

    it('fills each value into its placeholder, and prints numbers and nothing the way a template does', () => {
        props.shopTexts = {}

        expect(render('warenkorb.anzahl', { anzahl: 4, fahrzeug: 'BMW 3er (E36)' }).text()).toBe('4 Artikel für BMW 3er (E36)')
        expect(render('warenkorb.preis', { betrag: null }).text()).toBe('Ab')
    })

    it('fills the admin’s wording too, wherever the placeholders stand in it', () => {
        props.shopTexts = { 'warenkorb.anzahl': 'Für {fahrzeug}: {anzahl} Artikel' }

        expect(render('warenkorb.anzahl', { anzahl: 2, fahrzeug: 'Golf VII' }).text()).toBe('Für Golf VII: 2 Artikel')
    })

    it('leaves a placeholder it has no value for as it stands', () => {
        props.shopTexts = {}

        expect(render('warenkorb.anzahl', { anzahl: 1 }).text()).toBe('1 Artikel für {fahrzeug}')
    })

    it('prints the defaults in a component rendered outside an Inertia page', () => {
        inertia = false

        try {
            expect(render('warenkorb.titel').text()).toBe('Dein Warenkorb')
        } finally {
            inertia = true
        }
    })
})
