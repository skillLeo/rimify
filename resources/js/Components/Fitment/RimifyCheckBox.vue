<script setup lang="ts">
/**
 * The RIMIFY-Check box (the client's lists: Storefront 2.1 items 10 and 12; D-528) — one component for the product page and, from
 * Release B, the Komplettrad's tyre step. Under the purchase, the page's full width: the admin's title naming the car and its
 * sentence (Inhalte › Texte), coloured by the answer — green for „Freigegeben“, the codes' colours for „Mit Auflagen“ (D-439), grey
 * for „Noch nicht bestätigt“, red for „Nicht freigegeben“ —, the rim's own Auflagen (the vehicle-general codes only, never a tyre
 * combination's: A1, D-523), the paper, its PDF and „RIMIFY-Check drucken oder teilen“. No rows per half, no tyre minimum, no list
 * of sizes: the section below says what the Gutachten asks with which tyres.
 *
 * In the tyre step (`combination`, D-532) it speaks of the tyre sizes chosen — a combination per axle, or one size on all four: its
 * Auflagen in full under each axle's name, or „Keine Auflagen.“ (the client's lists: Storefront 2.1 items 3 and 5), only that
 * combination's (A1, D-523), the Eintragung where a code asks for it, the colour the admin gave its codes and the paper. No tyre
 * minimum, no papers to type in (D-524), nothing to print: the answer for the wheel stands on the product page.
 *
 * What CLAUDE.md asks of an open answer stays: the reason where we refuse or do not know (R-17), the tyres' open half with the
 * fields it waits for (R-03), the question where the answer waits for the car's build, the way to other wheels (R-09).
 */

import { Link, router } from '@inertiajs/vue3'
import { computed, ref } from 'vue'
import { tyreUnconfirmed } from '../../composables/useConfigurator'
import { ENTRY_REQUIRED, ABNAHME_REQUIRED, entryLine as requiredLine } from '../../fitment/papers'
import type { IconName } from '../../art'
import { LINE_ROOM, countedDe, fitsWhole } from '../../fitment/auflagen'
import type { ConfigVerdict } from '../../types/pages'
import type { ConditionGroupsView, VehicleProp } from '../../types/rimify'
import Icon from '../Art/Icon.vue'
import ConditionGroups from './ConditionGroups.vue'
import ValueText from '../Ui/ValueText.vue'
import BuildForm from '../Product/BuildForm.vue'

export type CheckTexts = Record<string, string>

const props = withDefaults(
    defineProps<{
        verdict: ConfigVerdict | null
        vehicle: VehicleProp | null
        /** The admin's words per answer: `freigegeben.titel`, `freigegeben.satz`, … (Inhalte › Texte). */
        texts: CheckTexts
        /** The size shown: „RIMIFY-Check drucken oder teilen“ freezes the answer for it and this car. */
        configId?: number | null
        /** Where a customer asks us about the tyres by hand: the contact form, the wheel as its subject. */
        askHref?: string | null
        /** Kompletträder with a plain green answer (D-487): the box makes way, its two links stay. Warnings never go. */
        linksOnly?: boolean
        /**
         * The tyre step (D-532): the answer for the tyre sizes chosen — a combination per axle, or one size on all four — and those
         * sizes as one line. The box then speaks of them alone.
         */
        combination?: { answer: ConditionGroupsView; sizes: string } | null
    }>(),
    { configId: null, askHref: null, linksOnly: false, combination: null }
)

const notesOnly = computed(() => props.vehicle !== null && props.verdict?.status === 'CONDITIONAL' && props.verdict.notesOnly === true)
const tyreOpen = computed(() => tyreUnconfirmed(props.verdict))
const tyreNotGranted = computed(() => props.verdict?.tyre?.status === 'UNKNOWN' || props.verdict?.tyre?.status === 'NOT_PERMITTED')
const owed = computed(() => (tyreOpen.value ? props.verdict?.tyre?.owed ?? [] : []))
const missing = computed(() => props.verdict?.missing ?? [])

/* Which of the admin's four answers this is. */
const answer = computed<'freigegeben' | 'auflagen' | 'offen' | 'nicht'>(() => {
    if (notesOnly.value) {
        return 'freigegeben'
    }

    switch (props.verdict?.status) {
        case 'PERMITTED':
            return 'freigegeben'
        case 'CONDITIONAL':
            return 'auflagen'
        case 'NOT_PERMITTED':
            return 'nicht'
        default:
            return 'offen'
    }
})

/* The colour is the answer's, never a text's: a refusal never wears an approval's green (CLAUDE.md §2). „Mit Auflagen“ wears the
   colour the admin gave the codes behind it — the rim's own codes where they make it conditional (D-439, D-528). */
const tone = computed<{ cls: string; icon: IconName }>(() => {
    if (props.vehicle === null || props.verdict === null) {
        return { cls: 'rcheck-panel--unknown', icon: 'info' }
    }

    switch (answer.value) {
        case 'freigegeben':
            return { cls: 'rcheck-panel--ok', icon: 'check-circle' }
        case 'auflagen': {
            const hint = props.verdict.wheelHint ?? props.verdict.hint ?? 'yellow'

            return hint === 'green' ? { cls: 'rcheck-panel--ok', icon: 'check-circle' } : hint === 'red' ? { cls: 'rcheck-panel--danger', icon: 'warning' } : { cls: 'rcheck-panel--warn', icon: 'warning' }
        }
        case 'nicht':
            return { cls: 'rcheck-panel--danger', icon: 'close' }
        default:
            return { cls: 'rcheck-panel--unknown', icon: 'info' }
    }
})

const fill = (text: string | undefined): string => (text ?? '').replaceAll('{fahrzeug}', props.vehicle?.label ?? '').trim()

/* An answer that waits for something the car's papers or its build would settle keeps its own words: they say which half is open. */
const special = computed(() => props.verdict?.status === 'UNKNOWN' && (missing.value.length > 0 || tyreOpen.value))

const title = computed(() => {
    if (props.vehicle === null) {
        return 'Noch kein Fahrzeug gewählt.'
    }

    if (props.verdict === null) {
        return `Prüfung für ${props.vehicle.label}`
    }

    if (missing.value.length > 0 && props.verdict.status === 'UNKNOWN') {
        return `Noch offen für ${props.vehicle.label}`
    }

    if (tyreOpen.value) {
        const wheel = props.verdict.wheelStatus === 'CONDITIONAL' ? 'Felge freigegeben mit Auflagen' : 'Felge freigegeben'

        return `${wheel} · ${owed.value.length > 0 ? 'Reifen' : 'Reifengröße'} noch nicht bestätigt`
    }

    return fill(props.texts[`${answer.value}.titel`]) || `Prüfung für ${props.vehicle.label}`
})

const sentence = computed(() => (props.vehicle === null || props.verdict === null || special.value ? '' : fill(props.texts[`${answer.value}.satz`])))

/* The tyres' open half (R-03, finding 103): which half is approved and which is not, before anything else. */
const openLead = computed(() => {
    if (!tyreOpen.value || props.vehicle === null) {
        return null
    }

    const approved = `Die Felge selbst ist für ${props.vehicle.label}${props.verdict?.wheelStatus === 'CONDITIONAL' ? ' mit Auflagen' : ''} freigegeben`

    return props.verdict?.rimSellable === true
        ? `${approved} – nur mit einer der zulässigen Reifengrößen. Die Reifen dazu können wir noch nicht bestätigen. Die Felge allein kannst du schon bestellen.`
        : `${approved}. ${owed.value.length > 0 ? 'Die Reifen' : 'Die Reifengröße'} dazu können wir noch nicht bestätigen.`
})

/* The Abnahme or Eintragung the wheel itself asks for (D-528) — a tyre combination's is said with it — never a „keine“ (D-486). */
const sayable = computed(() => props.verdict !== null && (props.verdict.status === 'PERMITTED' || props.verdict.status === 'CONDITIONAL' || tyreOpen.value))
const entry = computed(() => {
    if (!sayable.value || props.verdict === null) {
        return null
    }

    const line = requiredLine(props.verdict.wheelEntry ?? props.verdict.requiresEntry, props.verdict.papersExempt === true)
    const note = props.verdict.entryNoteDe ?? null

    // The admin's note on the Eintragung says it more exactly („… durch eine amtlich anerkannte Prüfstelle …“): it stands in its place.
    return line !== null && note !== null && /eintragung|abnahme/i.test(note) ? note : line
})

/* The rim's own Auflagen: the vehicle-general codes (D-523), in full sentences (R-15), the papers' line not said twice. */
const conditions = computed(() => {
    const verdict = props.verdict

    if (verdict === null || !(verdict.status === 'CONDITIONAL' || tyreOpen.value)) {
        return []
    }

    const said = [entry.value ?? '', ENTRY_REQUIRED, ABNAHME_REQUIRED]

    return (verdict.conditionGroups?.combination ?? []).filter((condition) => !said.includes(condition))
})

/* Auflagen a tyre size or a tyre combination brings: not the rim's, said in the section below with their tyres — and never the
   box's colour (D-536). One neutral line says so, in the admin's words (Inhalte › Texte), „siehe unten“ a link to them. */
const TYRE_LINE = 'Für einige Reifengrößen gelten Auflagen – siehe unten.'
const LINK = 'siehe unten'
const tyreLine = computed(() => {
    const text = fill(props.texts['reifen.hinweis']) || TYRE_LINE
    const at = text.indexOf(LINK)

    return at === -1 ? { before: text, link: '', after: '' } : { before: text.slice(0, at), link: LINK, after: text.slice(at + LINK.length) }
})
/* Whether any tyre size or tyre combination brings Auflagen of its own. */
const tyreBound = computed(() => {
    const groups = props.verdict?.conditionGroups

    return groups !== undefined && groups !== null && props.verdict?.detail != null && (groups.sizes.some((size) => size.conditions.length > 0) || (groups.pairs ?? []).length > 0)
})

const reason = computed(() => {
    const verdict = props.verdict

    if (verdict === null || !verdict.reason || missing.value.length > 0 || sayable.value) {
        return null
    }

    return (verdict.tyre?.lines ?? []).includes(verdict.reason) || verdict.reason === verdict.tyre?.summary ? null : verdict.reason
})

const documentLine = computed(() => {
    const document = props.verdict?.document

    if (!document) {
        return null
    }

    const line = [document.issuer, document.number].filter((part): part is string => typeof part === 'string' && part.trim() !== '').join(' · ') || null
    const others = document.others ?? []

    return others.length === 0 ? line : [line, ...others].filter((part): part is string => part !== null).join(' und ')
})

/* Where this wheel is no answer for the car, the wheels that are (finding 117, R-09). */
const elsewhere = computed(() => {
    const verdict = props.verdict

    if (props.vehicle === null || verdict === null || tyreOpen.value || missing.value.length > 0) {
        return null
    }

    return verdict.status === 'NOT_PERMITTED' || verdict.status === 'UNKNOWN' ? `/felgen?fahrzeug=${props.vehicle.id}` : null
})

const files = computed(() => props.verdict?.document?.files ?? [])

/* ── The tyre step: the sizes chosen (D-532) ─────────────────────────────────── */

const standing = computed(() => {
    const answer = props.combination?.answer

    return answer?.standing ?? (answer && (answer.combination.length > 0 || answer.sizes.some((size) => size.conditions.length > 0)) ? 'auflagen' : 'keine')
})
const comboKey = computed(() => (standing.value === 'auflagen' ? 'auflagen' : 'freigegeben'))
/* The admin's colour for the codes behind it (D-439), loudest first; an Auflage without a colour of its own is the yellow caution. */
const comboTone = computed<{ cls: string; icon: IconName }>(() => {
    if (standing.value !== 'auflagen') {
        return { cls: 'rcheck-panel--ok', icon: 'check-circle' }
    }

    const hint = props.combination?.answer.hint

    return hint === 'red' ? { cls: 'rcheck-panel--danger', icon: 'warning' } : hint === 'green' ? { cls: 'rcheck-panel--ok', icon: 'check-circle' } : { cls: 'rcheck-panel--warn', icon: 'warning' }
})
const comboTitle = computed(() => {
    const label = props.vehicle?.label ?? ''

    return fill(props.texts[`${comboKey.value}.titel`]) || (comboKey.value === 'auflagen' ? `Mit Auflagen freigegeben für ${label}` : `Freigegeben für ${label}`)
})
const comboSentence = computed(() => fill(props.texts[`${comboKey.value}.satz`]))
const comboEntry = computed(() => (props.combination?.answer.entry === true ? requiredLine(true, props.verdict?.papersExempt === true) : null))
/* A real Gutachten's sentences run to paragraphs (D-197): long, they fold, and the tyres stay near. */
const comboSentences = computed(() => (props.combination ? [...props.combination.answer.combination, ...props.combination.answer.sizes.flatMap((size) => size.conditions)] : []))
const comboFolded = computed(() => !fitsWhole(comboSentences.value, LINE_ROOM))

/* „RIMIFY-Check drucken oder teilen“: the answer frozen whole on the server, then its printable page. */
const issuing = ref(false)

function issueCheck(): void {
    if (props.configId == null || issuing.value) {
        return
    }

    issuing.value = true
    router.post('/rimify-check/ergebnis', { wheelConfigId: props.configId }, { onFinish: () => (issuing.value = false) })
}

/* „weiter unten“ scrolls to the Gutachten's section without a history entry, as the old panel's link did (D-01, D-12). */
function toDetail(event: MouseEvent): void {
    const section = document.getElementById('auflagen')

    if (section === null || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return
    }

    event.preventDefault()
    document.getElementById('fdt-h')?.focus({ preventScroll: true })
    section.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}
</script>

<template>
    <section v-if="combination && vehicle" class="rcheck-panel rcb" :class="comboTone.cls" aria-labelledby="rcb-combo-title" data-rimify-check data-combination :data-answer="comboKey">
        <p class="rcheck-panel__head"><Icon :name="comboTone.icon" :size="20" /> RIMIFY-Check</p>
        <h3 id="rcb-combo-title" class="rcheck-panel__vehicle rcb__title">{{ comboTitle }}</h3>
        <p v-if="comboSentence" class="rcb__sentence" data-check-sentence>{{ comboSentence }}</p>
        <p class="rcb__sizes">mit <span class="data" translate="no">{{ combination.sizes }}</span></p>
        <p v-if="comboEntry" class="rcb__entry">{{ comboEntry }}</p>

        <p v-if="standing === 'keine'" class="rcb__none" data-none>Keine Auflagen.</p>
        <p v-else-if="standing === 'hinweise'" class="rcb__quiet">Mit Hinweisen aus dem Gutachten – nichts davon musst du tun.</p>

        <template v-if="standing !== 'keine'">
            <details v-if="comboFolded" class="rcb__fold">
                <summary class="rcb__sum-toggle">{{ countedDe(comboSentences.length) }} anzeigen</summary>
                <ConditionGroups :groups="combination.answer" :omit="comboEntry ? [comboEntry] : []" />
            </details>
            <ConditionGroups v-else :groups="combination.answer" :omit="comboEntry ? [comboEntry] : []" />
        </template>

        <p v-if="verdict?.document?.pdf" class="rcb__link">
            <a class="link" :href="verdict.document.pdf.url" target="_blank" rel="noopener">
                Gutachten öffnen (<template v-if="verdict.document.example">Beispiel, </template>PDF<template v-if="verdict.document.pdf.page">, Seite {{ verdict.document.pdf.page }}</template>)
            </a>
        </p>
    </section>

    <div v-else-if="linksOnly && verdict" class="rcb-links" data-check-links>
        <details v-if="files.length > 1" class="rcb__files" data-document-files>
            <summary class="link rcb__files-toggle">Gutachten öffnen ({{ files.length }} PDFs)</summary>
            <ul class="rcb__files-list">
                <li v-for="file in files" :key="file.url">
                    <a class="link rcb__files-link" :href="file.url" target="_blank" rel="noopener">
                        <span>{{ file.label }}</span>{{ ' ' }}<span v-if="file.date || file.page" class="rcb__files-meta">{{ [file.date, file.page ? `Seite ${file.page}` : null].filter(Boolean).join(' · ') }}</span>
                    </a>
                </li>
            </ul>
        </details>
        <p v-else-if="verdict.document?.pdf" class="rcb__link">
            <a class="link" :href="verdict.document.pdf.url" target="_blank" rel="noopener">
                Gutachten öffnen (<template v-if="verdict.document.example">Beispiel, </template>PDF<template v-if="verdict.document.pdf.page">, Seite {{ verdict.document.pdf.page }}</template>)
            </a>
        </p>
        <p v-if="vehicle && configId" class="rcb__link">
            <button class="link rcb__issue" type="button" :disabled="issuing" :aria-busy="issuing ? 'true' : undefined" @click="issueCheck">RIMIFY-Check drucken oder teilen</button>
        </p>
    </div>

    <section v-else class="rcheck-panel rcb" :class="tone.cls" aria-labelledby="rcb-title" data-rimify-check :data-answer="vehicle && verdict ? answer : null">
        <p class="rcheck-panel__head"><Icon :name="tone.icon" :size="20" /> RIMIFY-Check</p>
        <h2 id="rcb-title" class="rcheck-panel__vehicle rcb__title">{{ title }}</h2>
        <p v-if="sentence" class="rcb__sentence" data-check-sentence>{{ sentence }}</p>
        <slot />

        <template v-if="verdict">
            <p v-if="openLead" class="rcb__open" data-open="tyre">{{ openLead }}</p>
            <p v-if="notesOnly" class="rcb__quiet">Mit Hinweisen aus dem Gutachten – nichts davon musst du tun.</p>
            <p v-if="entry" class="rcb__entry">{{ entry }}</p>

            <BuildForm v-if="vehicle && missing.length" :key="`build-${vehicle.id}`" :vehicle-id="vehicle.id" :build="vehicle.build ?? null" :missing="missing" />

            <!-- The tyres refused or unconfirmed: the reason and its figures, open where we say no (R-03, R-17). -->
            <template v-if="verdict.tyre?.summary && tyreNotGranted">
                <p class="rcb__tyre"><ValueText :text="verdict.tyre.summary" /></p>
                <p v-if="verdict.tyre.basis" class="rcb__quiet">{{ verdict.tyre.basis }}</p>
                <details v-if="verdict.tyre.lines.length" class="rcb__sum" :open="verdict.tyre.open || undefined">
                    <summary class="rcb__sum-toggle">So haben wir gerechnet</summary>
                    <ul class="rcb__lines">
                        <li v-for="line in verdict.tyre.lines" :key="line"><ValueText :text="line" /></li>
                    </ul>
                </details>
            </template>
            <ul v-else-if="!verdict.tyre?.summary && verdict.tyre?.lines.length && tyreOpen" class="rcb__lines">
                <li v-for="line in verdict.tyre.lines" :key="line"><ValueText :text="line" /></li>
            </ul>
            <p v-if="tyreOpen && askHref" class="rcb__quiet" data-open="next">
                <template v-if="!owed.length">Wenn du deine Wunschreifen nennst, prüfen wir sie vorab von Hand. </template>
                <Link class="link" :href="askHref">{{ owed.length ? 'Schreib uns' : 'Wunschreifen nennen' }}</Link>
            </p>

            <ul v-if="conditions.length" class="rcb__conditions" data-check-auflagen>
                <li v-for="condition in conditions" :key="condition">{{ condition }}</li>
            </ul>
            <p v-if="tyreBound" class="rcb__quiet" data-tyre-bound>
                {{ tyreLine.before }}<a v-if="tyreLine.link" class="link" href="#auflagen" @click="toDetail">{{ tyreLine.link }}</a>{{ tyreLine.after }}
            </p>

            <p v-if="reason" class="rcb__reason">{{ reason }}</p>

            <p v-if="documentLine" class="rcb__doc"><Icon name="document" :size="20" /><span class="data">{{ documentLine }}</span></p>
            <p v-if="verdict.document?.example" class="rcb__quiet">
                <span class="tag tag--unknown">Beispieldaten</span>
                Dieses Gutachten ist bei uns nur als Beispiel hinterlegt – eine Freigabe daraus ist hier kein Nachweis für dein Fahrzeug.
            </p>
            <p v-for="note in verdict.document?.notes ?? []" :key="note" class="rcb__quiet">{{ note }}</p>

            <div class="rcb__actions">
                <details v-if="files.length > 1" class="rcb__files" data-document-files>
                    <summary class="link rcb__files-toggle">Gutachten öffnen ({{ files.length }} PDFs)</summary>
                    <ul class="rcb__files-list">
                        <li v-for="file in files" :key="file.url">
                            <a class="link rcb__files-link" :href="file.url" target="_blank" rel="noopener">
                                <span>{{ file.label }}<template v-if="verdict.document?.example && file.main"> (Beispiel)</template></span>{{ ' ' }}<span v-if="file.date || file.page" class="rcb__files-meta">{{ [file.date, file.page ? `Seite ${file.page}` : null].filter(Boolean).join(' · ') }}</span>
                            </a>
                        </li>
                    </ul>
                </details>
                <p v-else-if="verdict.document?.pdf" class="rcb__link">
                    <a class="link" :href="verdict.document.pdf.url" target="_blank" rel="noopener">
                        Gutachten öffnen (<template v-if="verdict.document.example">Beispiel, </template>PDF<template v-if="verdict.document.pdf.page">, Seite {{ verdict.document.pdf.page }}</template>)
                    </a>
                </p>
                <p v-if="elsewhere && vehicle" class="rcb__link"><Link class="link" :href="elsewhere">Felgen für {{ vehicle.short }} anzeigen</Link></p>
                <p v-if="vehicle && configId" class="rcb__link">
                    <button class="link rcb__issue" type="button" :disabled="issuing" :aria-busy="issuing ? 'true' : undefined" @click="issueCheck">RIMIFY-Check drucken oder teilen</button>
                </p>
            </div>
        </template>
    </section>
</template>

<style scoped>
.rcb {
    display: grid;
    gap: var(--sp-8);
}

.rcb > * {
    margin: 0;
}

.rcb__title {
    margin: 0;
    text-wrap: balance;
}

.rcb__sentence,
.rcb__open,
.rcb__entry,
.rcb__tyre {
    max-width: calc(64 * var(--ch-text, 1ch));
    font-size: var(--fs-body);
    line-height: var(--lh-body);
    color: var(--c-ink);
}

.rcb__entry,
.rcb__tyre {
    font-weight: 500;
}

.rcb__sizes {
    margin: 0;
    color: var(--c-ink-2);
    font-size: var(--fs-small);
}

.rcb__none {
    margin: 0;
    color: var(--c-ink);
    font-weight: 600;
}

.rcb__quiet,
.rcb__reason {
    max-width: calc(64 * var(--ch-text, 1ch));
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    color: var(--c-ink-2);
}

.rcb__reason {
    font-size: var(--fs-body);
    line-height: var(--lh-body);
}

.rcb__conditions,
.rcb__lines {
    display: grid;
    gap: var(--sp-4);
    max-width: calc(64 * var(--ch-text, 1ch));
    padding-left: var(--sp-20);
    font-size: var(--fs-body);
    line-height: var(--lh-body);
    color: var(--c-ink);
}

.rcb__lines {
    font-size: var(--fs-small);
    line-height: var(--lh-small);
}

.rcb__sum-toggle {
    cursor: pointer;
    font-size: var(--fs-small);
    color: var(--c-blue);
    text-decoration: underline;
    text-underline-offset: 2px;
}

.rcb__doc {
    display: flex;
    align-items: center;
    gap: var(--sp-8);
    color: var(--c-ink-2);
}

.rcb__actions,
.rcb-links {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--sp-4) var(--sp-24);
}

.rcb__link {
    margin: 0;
    font-size: var(--fs-small);
}

.rcb__link .link,
.rcb__issue {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
}

.rcb__files-toggle {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-size: var(--fs-small);
    cursor: pointer;
    list-style-position: inside;
}

.rcb__files-toggle:focus-visible,
.rcb__sum-toggle:focus-visible {
    outline: 2px solid var(--c-blue);
    outline-offset: 2px;
}

.rcb__files-list {
    display: grid;
    gap: var(--sp-4);
    margin: var(--sp-4) 0 0;
    padding: var(--sp-8);
    list-style: none;
    border: 1px solid var(--c-line);
    border-radius: var(--r-control);
    background: var(--c-surface);
}

.rcb__files-link {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: var(--sp-4) var(--sp-12);
    min-height: 44px;
}

.rcb__files-meta {
    color: var(--c-ink-2);
    font-size: var(--fs-small);
    font-variant-numeric: tabular-nums;
}
</style>
