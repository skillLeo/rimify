<script setup lang="ts">
/**
 * Inhalte › Texte (the client's lists: Storefront 2.1 items 12 and 17; D-528, D-538): the shop's standard texts, grouped by the page
 * they stand on — the RIMIFY-Check's answers first, then the pages in the order a customer walks them. Each text shows its default;
 * a save is live at once, an emptied text and „Standard wiederherstellen“ put the default back. A search finds a text by its words,
 * the admin's or the default's. Under each page stands what stays as it is, and why. The server checks every wording and refuses a
 * save without the rights.
 */

import { router, usePage } from '@inertiajs/vue3'
import { computed, reactive, ref } from 'vue'
import AdminPage from '../../../Components/Admin/AdminPage.vue'
import AdminLayout from '../../../Layouts/AdminLayout.vue'

defineOptions({ layout: AdminLayout, inheritAttrs: false })

interface TextRow {
    key: string
    label: string
    default: string
    own: string | null
    placeholders: string[]
    required: string[]
    max: number
}

interface LockedRow {
    text: string
    reason: string
    /** A whole component that stays as it is: `text` says in words which one. */
    whole?: boolean
}

interface Group {
    key: string
    page: string
    view: string | null
    texts: TextRow[]
    locked: LockedRow[]
}

const props = defineProps<{
    groups: Group[]
    can: { update: boolean }
}>()

const page = usePage()

const count = computed(() => props.groups.reduce((sum, group) => sum + group.texts.length, 0))
const lockedCount = computed(() => props.groups.reduce((sum, group) => sum + group.locked.length, 0))
const context = computed(() =>
    [
        `${count.value === 1 ? '1 Text' : `${count.value} Texte`} auf ${props.groups.length === 1 ? 'einer Seite' : `${props.groups.length} Seiten`}`,
        ...(lockedCount.value > 0 ? [`${lockedCount.value} bleiben, wie sie sind`] : []),
        'jede Änderung gilt sofort',
    ].join(' · '),
)

/* What stands in each field: the admin's wording, or the default where there is none — the field shows what the shop says. */
const drafts = reactive<Record<string, string>>(Object.fromEntries(props.groups.flatMap((g) => g.texts.map((t) => [t.key, t.own ?? t.default]))))
const busy = ref<string | null>(null)
const failedKey = ref<string | null>(null)

const shown = (row: TextRow): string => row.own ?? row.default
const dirty = (row: TextRow): boolean => drafts[row.key]!.trim() !== shown(row).trim()
const length = (row: TextRow): number => [...drafts[row.key]!.trim()].length
/* A text longer than a line gets a box that shows it whole; it still saves as one line. */
const long = (row: TextRow): boolean => row.default.length > 90 || row.max > 240

const error = computed(() => {
    const errors = page.props.errors as Record<string, string> | undefined

    return errors?.value ?? null
})

/* The search: words of the default, of the saved wording or of the label, any case, ä and ae alike — not of what is being typed,
   so a row never vanishes under the admin's hands. */
const query = ref('')
const fold = (value: string): string => value.toLocaleLowerCase('de-DE').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
const terms = computed(() => fold(query.value.trim()).split(/\s+/).filter(Boolean))
const matches = (row: TextRow): boolean => {
    if (terms.value.length === 0) {
        return true
    }

    const haystack = fold(`${row.default} ${row.own ?? ''} ${row.label}`)

    return terms.value.every((term) => haystack.includes(term))
}
const lockedMatches = (row: LockedRow): boolean => terms.value.length === 0 || terms.value.every((term) => fold(`${row.text} ${row.reason}`).includes(term))

const visible = computed(() =>
    props.groups
        .map((group) => ({ ...group, texts: group.texts.filter(matches), locked: group.locked.filter(lockedMatches) }))
        .filter((group) => terms.value.length === 0 || group.texts.length > 0 || group.locked.length > 0),
)
const hits = computed(() => visible.value.reduce((sum, group) => sum + group.texts.length, 0))

/* A page's section opens by itself while a search runs, and the RIMIFY-Check's stands open; the rest on a click. What the admin
   opened stays open after a search, and only that. */
const opened = reactive<Record<string, boolean>>(Object.fromEntries(props.groups.map((g, i) => [g.key, i === 0])))
const isOpen = (group: Group): boolean => terms.value.length > 0 || opened[group.key] === true
function toggle(group: Group, event: Event): void {
    if (terms.value.length === 0) {
        opened[group.key] = (event.target as HTMLDetailsElement).open
    }
}

/* The locked texts of a page, gathered under their reason: one reason, its texts. A text stands in quotes; a whole component is
   named in words. */
function byReason(rows: LockedRow[]): { reason: string; texts: string[] }[] {
    const gathered = new Map<string, string[]>()

    for (const row of rows) {
        gathered.set(row.reason, [...(gathered.get(row.reason) ?? []), row.whole ? row.text : `„${row.text}“`])
    }

    return [...gathered].map(([reason, texts]) => ({ reason, texts }))
}

function save(row: TextRow): void {
    busy.value = row.key
    failedKey.value = null
    router.put(`/admin/texte/${row.key}`, { value: drafts[row.key] }, {
        preserveScroll: true,
        onError: () => (failedKey.value = row.key),
        onSuccess: () => {
            const next = props.groups.flatMap((g) => g.texts).find((t) => t.key === row.key)
            drafts[row.key] = next ? shown(next) : drafts[row.key]!
        },
        onFinish: () => (busy.value = null),
    })
}

function restore(row: TextRow): void {
    busy.value = row.key
    failedKey.value = null
    router.delete(`/admin/texte/${row.key}`, {
        preserveScroll: true,
        onSuccess: () => (drafts[row.key] = row.default),
        onFinish: () => (busy.value = null),
    })
}

const id = (row: TextRow): string => `tx-${row.key.replace(/[^a-z0-9-]/gi, '-')}`
</script>

<template>
    <AdminPage title="Texte" :context="context">
        <p class="adm-note tx__rule">
            Hier stehen die festen Texte des Shops, nach Seiten geordnet: Überschriften, Sätze, Knöpfe und Hinweise. Ein leeres Feld
            zeigt im Shop wieder den Standardtext. Wörter in geschweiften Klammern wie {fahrzeug} oder {anzahl} setzt der Shop ein;
            sie müssen im Text bleiben. Was ein Gutachten erlaubt, die Antworten des RIMIFY-Checks und die Rechtstexte stehen unter
            jeder Seite bei „Bleibt, wie es ist“ – mit dem Grund. Sätze, die eine Seite erst beim Anzeigen aus Werten zusammensetzt,
            etwa mit einer Zahl, stehen noch nicht hier. Die Farbe der RIMIFY-Check-Box folgt der Antwort, nicht dem Text.
        </p>

        <div class="tx__search">
            <label class="form-field__label" for="tx-search">Texte durchsuchen</label>
            <input id="tx-search" v-model="query" class="input tx__search-input" type="search" autocomplete="off" spellcheck="false" placeholder="Ein Wort aus dem Text, etwa „Warenkorb“" aria-describedby="tx-search-hits">
            <p id="tx-search-hits" class="adm-note tx__hits" role="status">
                <template v-if="terms.length">{{ hits === 1 ? '1 Text gefunden' : `${hits} Texte gefunden` }}</template>
            </p>
        </div>

        <p v-if="terms.length && visible.length === 0" class="adm-note" data-no-hit>Kein Text enthält „{{ query.trim() }}“.</p>

        <details
            v-for="group in visible"
            :key="group.key"
            class="adm-panel tx__group"
            :open="isOpen(group)"
            :data-group="group.key"
            @toggle="toggle(group, $event)"
        >
            <summary class="tx__summary">
                <span class="tx__page">{{ group.page }}</span>
                <span class="adm-note tx__counts">{{ group.texts.length === 1 ? '1 Text' : `${group.texts.length} Texte` }}<template v-if="group.locked.length"> · {{ group.locked.length }} bleiben, wie sie sind</template></span>
            </summary>

            <a v-if="group.view" class="link tx__see" :href="group.view" target="_blank" rel="noopener">{{ group.page }} im Shop ansehen</a>

            <ul v-if="group.texts.length" class="tx__list">
                <li v-for="row in group.texts" :key="row.key" class="tx__row" :data-text="row.key">
                    <label class="form-field__label" :for="id(row)">{{ row.label }}</label>
                    <template v-if="can.update">
                        <textarea
                            v-if="long(row)"
                            :id="id(row)"
                            v-model="drafts[row.key]"
                            class="input tx__input tx__input--long"
                            rows="3"
                            :maxlength="row.max + 20"
                            :aria-describedby="`${id(row)}-hint${failedKey === row.key && error ? ` ${id(row)}-err` : ''}`"
                            :aria-invalid="failedKey === row.key && error ? 'true' : undefined"
                            @keydown.enter.prevent
                        />
                        <input
                            v-else
                            :id="id(row)"
                            v-model="drafts[row.key]"
                            class="input tx__input"
                            type="text"
                            :maxlength="row.max + 20"
                            :aria-describedby="`${id(row)}-hint${failedKey === row.key && error ? ` ${id(row)}-err` : ''}`"
                            :aria-invalid="failedKey === row.key && error ? 'true' : undefined"
                        >
                    </template>
                    <p v-else :id="id(row)" class="tx__readonly">{{ shown(row) || '–' }}</p>

                    <p :id="`${id(row)}-hint`" class="adm-note tx__hint">
                        <span>Standard: {{ row.default === '' ? 'kein Satz' : `„${row.default}“` }}</span>
                        <span v-if="row.placeholders.length"> · Platzhalter: {{ row.placeholders.join(', ') }}</span>
                        <span> · {{ length(row) }} von höchstens {{ row.max }} Zeichen</span>
                        <span v-if="row.own !== null" class="adm-tag tx__own">Eigener Text</span>
                    </p>
                    <p v-if="failedKey === row.key && error" :id="`${id(row)}-err`" class="adm-alert tx__err" role="alert">{{ error }}</p>

                    <div v-if="can.update" class="tx__actions">
                        <button class="btn btn--primary" type="button" :disabled="busy !== null || !dirty(row)" :aria-busy="busy === row.key ? 'true' : undefined" @click="save(row)">Speichern</button>
                        <button class="btn btn--secondary" type="button" :disabled="busy !== null || row.own === null" @click="restore(row)">Standard wiederherstellen</button>
                    </div>
                </li>
            </ul>

            <section v-if="group.locked.length" class="tx__locked" :aria-labelledby="`tx-locked-${group.key}`" data-locked>
                <h3 :id="`tx-locked-${group.key}`" class="tx__locked-title">Bleibt, wie es ist</h3>
                <div v-for="item in byReason(group.locked)" :key="item.reason" class="tx__reason">
                    <p class="tx__why">{{ item.reason }}</p>
                    <ul class="tx__fixed">
                        <li v-for="text in item.texts" :key="text">{{ text }}</li>
                    </ul>
                </div>
            </section>
        </details>
    </AdminPage>
</template>

<style scoped>
.tx__rule {
    max-width: 72ch;
}

.tx__search {
    display: grid;
    gap: var(--space-2);
    max-width: 48ch;
}

.tx__search-input {
    width: 100%;
}

.tx__hits {
    min-height: 1lh;
    margin: 0;
}

.tx__group {
    display: grid;
    gap: var(--space-4);
}

.tx__summary {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--space-2) var(--space-3);
    cursor: pointer;
}

.tx__page {
    font-weight: 600;
}

.tx__counts {
    margin: 0;
}

.tx__see {
    justify-self: start;
    margin-top: var(--space-3);
}

.tx__list {
    display: grid;
    gap: var(--space-5);
    margin: var(--space-4) 0 0;
    padding: 0;
    list-style: none;
}

.tx__row {
    display: grid;
    gap: var(--space-2);
    max-width: 72ch;
}

.tx__input {
    width: 100%;
}

.tx__input--long {
    resize: vertical;
}

.tx__readonly {
    margin: 0;
}

.tx__hint {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
    margin: 0;
}

.tx__own {
    margin-left: var(--space-2);
}

.tx__err {
    margin: 0;
}

.tx__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
}

.tx__locked {
    display: grid;
    gap: var(--space-3);
    max-width: 72ch;
    margin-top: var(--space-5);
    padding-top: var(--space-4);
    border-top: 1px solid var(--c-line);
}

.tx__locked-title {
    margin: 0;
    font-size: var(--fs-body);
    font-weight: 600;
}

.tx__reason {
    display: grid;
    gap: var(--space-1);
}

.tx__why {
    margin: 0;
    color: var(--c-ink-2);
}

.tx__fixed {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding-left: var(--space-4);
    overflow-wrap: anywhere;
}
</style>
