import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import RimifyCheckBox from './RimifyCheckBox.vue'
import type { ConfigVerdict } from '../../types/pages'
import type { VehicleProp } from '../../types/rimify'

/* The RIMIFY-Check box under the purchase (the client's lists: Storefront 2.1 items 10 and 12; D-528). */

const vehicle: VehicleProp = {
    id: 3,
    make: 'BMW',
    model: '3er',
    variant: '330CI',
    label: 'BMW 330CI (HSN 0005 · TSN 683)',
    short: 'BMW 330CI',
    hsn: '0005',
    tsn: '683',
    keyNumbers: 'HSN 0005 · TSN 683',
    buildWindow: '01/2000–12/2006',
}

const TEXTS = {
    'freigegeben.titel': 'Freigegeben für {fahrzeug}',
    'freigegeben.satz': '',
    'auflagen.titel': 'Mit Auflagen freigegeben für {fahrzeug}',
    'auflagen.satz': '',
    'offen.titel': 'Noch nicht bestätigt für {fahrzeug}',
    'offen.satz': '',
    'nicht.titel': 'Nicht freigegeben für {fahrzeug}',
    'nicht.satz': '',
}

const DOCUMENT = { number: '53841', issuer: 'KBA', kind: 'ABE', example: false, pdf: { url: '/gutachten/7.pdf', page: 3 }, files: [], others: [], notes: [] }

function verdict(overrides: Partial<ConfigVerdict>): ConfigVerdict {
    return {
        status: 'PERMITTED',
        label: 'Freigegeben',
        sellable: true,
        requiresEntry: false,
        entryNoteDe: null,
        conditions: [],
        reason: null,
        reasonCode: null,
        document: DOCUMENT,
        tyreSizes: ['305/70 R18', '225/35 R18', '255/35 R18'],
        ...overrides,
    } as ConfigVerdict
}

const LinkStub = { props: ['href'], template: '<a :href="href"><slot /></a>' }

const box = (v: ConfigVerdict | null, over: Record<string, unknown> = {}) =>
    mount(RimifyCheckBox, { props: { vehicle, verdict: v, texts: TEXTS, configId: 11, ...over }, global: { stubs: { Link: LinkStub, BuildForm: true } } })

/* The case of the meeting of 09.12.2026: G666 for the car, A11 and B1 on combination 1, G7 on combination 2. */
const BMW_GROUPS = {
    combination: ['allg.'],
    sizes: [
        { size: '305/70 R18', axle: 'Vorder- und Hinterachse', conditions: [], entry: false },
        { size: '225/35 R18', axle: 'nur Vorderachse', conditions: [], entry: false },
        { size: '255/35 R18', axle: 'nur Hinterachse', conditions: [], entry: false },
    ],
    pairs: [
        { pair: '305/70 R18 vorn und hinten', conditions: ['Braucht eine Abnahme.', 'Nur als Test'], entry: true },
        { pair: '225/35 R18 vorn, 255/35 R18 hinten', conditions: ['225/255 comb'], entry: false },
    ],
    chosen: null,
    entry: null,
}

describe('RimifyCheckBox', () => {
    it('says „Freigegeben“ in green, in the admin’s words with the car — and nothing of halves, sizes or a tyre minimum', () => {
        const wrapper = box(verdict({ tyre: { status: 'PERMITTED', label: 'Freigegeben', lines: ['Laut Gutachten mindestens Tragfähigkeitsindex 90'], summary: 'Laut Gutachten mindestens Tragfähigkeitsindex 90, Geschwindigkeitsindex Y.', thresholds: [], fromVehicleData: false } as never }))
        const panel = wrapper.find('[data-rimify-check]')

        expect(panel.classes()).toContain('rcheck-panel--ok')
        expect(panel.attributes('data-answer')).toBe('freigegeben')
        expect(wrapper.find('h2').text()).toBe('Freigegeben für BMW 330CI (HSN 0005 · TSN 683)')
        expect(wrapper.find('[data-check-sentence]').exists()).toBe(false)
        for (const gone of ['Zulässige Reifengrößen', 'Tragfähigkeitsindex', 'Felge', 'Reifen', 'Werte aus der Zulassungsbescheinigung', 'Keine Eintragung']) {
            expect(panel.text()).not.toContain(gone)
        }
        // The paper, its PDF and the way to take the answer away.
        expect(wrapper.find('.rcb__doc').text()).toBe('KBA · 53841')
        expect(wrapper.find('.rcb__actions a').text()).toBe('Gutachten öffnen (PDF, Seite 3)')
        expect(wrapper.find('.rcb__issue').text()).toBe('RIMIFY-Check drucken oder teilen')
    })

    it('says the admin’s own title and sentence, the car filled in', () => {
        const texts = { ...TEXTS, 'freigegeben.titel': 'Passt an deinen {fahrzeug}', 'freigegeben.satz': 'Die Felge ist für {fahrzeug} freigegeben.' }
        const wrapper = mount(RimifyCheckBox, { props: { vehicle, verdict: verdict({}), texts }, global: { stubs: { Link: LinkStub } } })

        expect(wrapper.find('h2').text()).toBe('Passt an deinen BMW 330CI (HSN 0005 · TSN 683)')
        expect(wrapper.find('[data-check-sentence]').text()).toBe('Die Felge ist für BMW 330CI (HSN 0005 · TSN 683) freigegeben.')
    })

    it('lists the rim’s own Auflagen only — never a tyre combination’s — and points to where those stand', () => {
        const wrapper = box(verdict({ status: 'CONDITIONAL', label: 'Mit Auflagen', hint: 'red', wheelHint: 'green', requiresEntry: true, wheelEntry: false, conditionGroups: BMW_GROUPS as never, detail: { sections: [], fasteners: [] } as never }))

        expect(wrapper.find('h2').text()).toBe('Mit Auflagen freigegeben für BMW 330CI (HSN 0005 · TSN 683)')
        expect(wrapper.findAll('[data-check-auflagen] li').map((li) => li.text())).toEqual(['allg.'])
        for (const other of ['Braucht eine Abnahme.', 'Nur als Test', '225/255 comb', 'Abnahme durch einen Prüfer', 'Eintragung in die Fahrzeugpapiere']) {
            expect(wrapper.text()).not.toContain(other)
        }
        expect(wrapper.find('[data-tyre-bound]').text()).toBe('Für einige Reifengrößen gelten Auflagen – siehe unten.')
        expect(wrapper.find('[data-tyre-bound] a').attributes('href')).toBe('#auflagen')
        // The colour of the rim's own codes, the admin's green — not the combination's red.
        expect(wrapper.find('[data-rimify-check]').classes()).toContain('rcheck-panel--ok')
    })

    it('says the tyre line in the admin’s words, „siehe unten“ still the link to them (D-536)', () => {
        const groups = { conditionGroups: BMW_GROUPS as never, detail: { sections: [], fasteners: [] } as never }
        const own = box(verdict({ status: 'CONDITIONAL', wheelHint: 'green', ...groups }), { texts: { ...TEXTS, 'reifen.hinweis': 'Manche Reifengrößen bringen Auflagen mit – siehe unten.' } })
        const plain = box(verdict({ status: 'CONDITIONAL', wheelHint: 'green', ...groups }), { texts: { ...TEXTS, 'reifen.hinweis': 'Manche Reifengrößen bringen Auflagen mit.' } })

        expect(own.find('[data-tyre-bound]').text()).toBe('Manche Reifengrößen bringen Auflagen mit – siehe unten.')
        expect(own.find('[data-tyre-bound] a').text()).toBe('siehe unten')
        expect(plain.find('[data-tyre-bound]').text()).toBe('Manche Reifengrößen bringen Auflagen mit.')
        expect(plain.find('[data-tyre-bound] a').exists()).toBe(false)
    })

    it('says the Abnahme where the wheel itself needs it, whatever the tyres', () => {
        const wrapper = box(verdict({ status: 'CONDITIONAL', label: 'Mit Auflagen', requiresEntry: true, wheelEntry: true, conditionGroups: { ...BMW_GROUPS, combination: ['allg.'] } as never }))

        expect(wrapper.find('.rcb__entry').text()).toBe('Eintragung in die Fahrzeugpapiere erforderlich.')
    })

    it('wears the codes’ colour for „Mit Auflagen“: yellow and red, and green as the admin set it', () => {
        const tone = (wheelHint: 'green' | 'yellow' | 'red') => box(verdict({ status: 'CONDITIONAL', wheelHint, conditionGroups: BMW_GROUPS as never })).find('[data-rimify-check]').classes()

        expect(tone('green')).toContain('rcheck-panel--ok')
        expect(tone('yellow')).toContain('rcheck-panel--warn')
        expect(tone('red')).toContain('rcheck-panel--danger')
    })

    it('refuses in red with the reason, and shows the way to wheels that fit (R-09, R-17)', () => {
        const wrapper = box(verdict({ status: 'NOT_PERMITTED', label: 'Nicht freigegeben', sellable: false, reason: 'Für dein Fahrzeug ist diese Felge im Gutachten nicht aufgeführt.' }))

        expect(wrapper.find('[data-rimify-check]').classes()).toContain('rcheck-panel--danger')
        expect(wrapper.find('h2').text()).toBe('Nicht freigegeben für BMW 330CI (HSN 0005 · TSN 683)')
        expect(wrapper.find('.rcb__reason').text()).toBe('Für dein Fahrzeug ist diese Felge im Gutachten nicht aufgeführt.')
        expect(wrapper.find('a[href="/felgen?fahrzeug=3"]').text()).toBe('Felgen für BMW 330CI anzeigen')
    })

    it('says „Noch nicht bestätigt“ in grey, never as a refusal (R-07)', () => {
        const wrapper = box(verdict({ status: 'UNKNOWN', label: 'Noch nicht bestätigt', sellable: false, reason: 'Für diese Felge liegt uns für dein Fahrzeug noch kein Gutachten vor.' }))

        expect(wrapper.find('[data-rimify-check]').classes()).toContain('rcheck-panel--unknown')
        expect(wrapper.find('h2').text()).toBe('Noch nicht bestätigt für BMW 330CI (HSN 0005 · TSN 683)')
    })

    it('opens several PDFs from one list, each in its own tab', () => {
        const files = [
            { label: 'Gutachten', date: '01.02.2024', url: '/a.pdf', page: 3, main: true },
            { label: 'Nachtrag 1', date: null, url: '/b.pdf', page: null, main: false },
        ]
        const wrapper = box(verdict({ document: { ...DOCUMENT, files } as never }))
        const list = wrapper.find('details[data-document-files]')

        expect(list.find('summary').text()).toBe('Gutachten öffnen (2 PDFs)')
        expect(list.findAll('a').map((a) => a.attributes('target'))).toEqual(['_blank', '_blank'])
    })

    it('keeps only its two links where the page lets the plain green box make way (D-487)', () => {
        const wrapper = box(verdict({}), { linksOnly: true })

        expect(wrapper.find('[data-rimify-check]').exists()).toBe(false)
        expect(wrapper.find('[data-check-links] a').text()).toBe('Gutachten öffnen (PDF, Seite 3)')
        expect(wrapper.find('[data-check-links] .rcb__issue').text()).toBe('RIMIFY-Check drucken oder teilen')
    })

    it('asks for a car first where none is chosen', () => {
        const wrapper = mount(RimifyCheckBox, { props: { vehicle: null, verdict: null, texts: TEXTS }, slots: { default: '<a class="cta">Fahrzeug wählen</a>' } })

        expect(wrapper.find('h2').text()).toBe('Noch kein Fahrzeug gewählt.')
        expect(wrapper.find('.cta').text()).toBe('Fahrzeug wählen')
        expect(wrapper.find('[data-rimify-check]').classes()).toContain('rcheck-panel--unknown')
    })
})
