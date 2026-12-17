<script setup lang="ts">
/**
 * Inhalte › Texte (the client's lists: Storefront 2.1 items 12 and 17; D-528): the shop's standard texts, grouped by the page they
 * stand on — the RIMIFY-Check's four answers first. Each text shows its default; a save is live at once, an emptied text and
 * „Standard wiederherstellen“ put the default back. The server checks every wording and refuses a save without the rights.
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

const props = defineProps<{
    groups: { page: string; texts: TextRow[] }[]
    can: { update: boolean }
}>()

const page = usePage()

const count = computed(() => props.groups.reduce((sum, group) => sum + group.texts.length, 0))
const context = computed(() => `${count.value} ${count.value === 1 ? 'Text' : 'Texte'} · jede Änderung gilt sofort`)

/* What stands in each field: the admin's wording, or the default where there is none — the field shows what the shop says. */
const drafts = reactive<Record<string, string>>(Object.fromEntries(props.groups.flatMap((g) => g.texts.map((t) => [t.key, t.own ?? t.default]))))
const busy = ref<string | null>(null)
const failedKey = ref<string | null>(null)

const shown = (row: TextRow): string => row.own ?? row.default
const dirty = (row: TextRow): boolean => drafts[row.key]!.trim() !== shown(row).trim()
const length = (row: TextRow): number => [...drafts[row.key]!.trim()].length

const error = computed(() => {
    const errors = page.props.errors as Record<string, string> | undefined

    return errors?.value ?? null
})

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

const id = (row: TextRow): string => `tx-${row.key.replace(/\./g, '-')}`
</script>

<template>
    <AdminPage title="Texte" :context="context">
        <p class="adm-note tx__rule">
            Ein leeres Feld zeigt im Shop wieder den Standardtext. {fahrzeug} wird im Shop zum gewählten Fahrzeug, zum Beispiel
            „BMW 330CI (HSN 0005 · TSN 683)“; der Titel des RIMIFY-Checks muss es enthalten. Die Farbe der Box folgt der Antwort, nicht
            dem Text: Grün bei „Freigegeben“, bei „Mit Auflagen“ die Farbe der Codes, Grau bei „Noch nicht bestätigt“, Rot bei
            „Nicht freigegeben“.
        </p>

        <section v-for="group in groups" :key="group.page" class="adm-panel tx__group" :aria-labelledby="`tx-${group.page}`">
            <h2 :id="`tx-${group.page}`" class="adm-form__heading">{{ group.page }}</h2>

            <ul class="tx__list">
                <li v-for="row in group.texts" :key="row.key" class="tx__row" :data-text="row.key">
                    <label class="form-field__label" :for="id(row)">{{ row.label }}</label>
                    <input
                        v-if="can.update"
                        :id="id(row)"
                        v-model="drafts[row.key]"
                        class="input tx__input"
                        type="text"
                        :maxlength="row.max + 20"
                        :aria-describedby="`${id(row)}-hint${failedKey === row.key && error ? ` ${id(row)}-err` : ''}`"
                        :aria-invalid="failedKey === row.key && error ? 'true' : undefined"
                    />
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
                        <a class="link tx__see" href="/felgen" target="_blank" rel="noopener">Auf der Seite ansehen</a>
                    </div>
                </li>
            </ul>
        </section>
    </AdminPage>
</template>

<style scoped>
.tx__rule {
    max-width: 72ch;
}

.tx__group {
    display: grid;
    gap: var(--space-4);
}

.tx__list {
    display: grid;
    gap: var(--space-5);
    margin: 0;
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
</style>
