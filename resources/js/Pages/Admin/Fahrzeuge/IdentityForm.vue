<script setup lang="ts">
/**
 * „Angaben korrigieren“ on a car a person added, while no released Gutachten and no order rests on it (the admin audit's
 * F-17, B3, D-537). A car typed by hand: the papers' own details, each under the number it stands under in the
 * Zulassungsbescheinigung, as „Neues Fahrzeug“ asks for them. A car typed from a Gutachten: what the document names and
 * the page, as „Fahrzeug aus diesem Gutachten anlegen“ asks for them — never key numbers, which no Gutachten prints.
 * The axle loads and the top speed have their own form on the page. A save made from a page opened before another
 * change is refused (EditStamp), and what was typed stays.
 */

import { Link, useForm } from '@inertiajs/vue3'
import { computed, nextTick, ref } from 'vue'
import { focusRefused } from '../../../composables/admin/focusRefused'
import { xsrfToken } from '../../../composables/admin/preferences'
import { stampHeaders } from '../../../composables/admin/useDirtyForm'
import { decimal } from '../../../format'

const props = defineProps<{
    vehicleId: number
    /** The details as stored, as the form shows them (VehicleCorrection::form). */
    values: Record<string, string>
    bodyForms: string[]
    drives: string[]
    stamp: string | null
    /** `gutachten`: a car typed from a Gutachten — the document's fields and the page; otherwise the papers'. */
    kind?: string
    /** A released Gutachten or an order rests on the car: before the save, what it changes in the shop, and a reason (D-546). */
    locked?: boolean
}>()

const fromDocument = computed(() => props.kind === 'gutachten')
/* A car of the vehicle list (or a development car): a year alone where the month is not known, the power optional (D-516). */
const fromList = computed(() => props.kind === 'liste' || props.kind === 'entwicklung')

const emit = defineEmits<{ done: []; cancel: [] }>()

const form = useForm({
    make: props.values.make ?? '',
    model: props.values.model ?? '',
    variant: props.values.variant ?? '',
    type_designation: props.values.type_designation ?? '',
    hsn: props.values.hsn ?? '',
    tsn: props.values.tsn ?? '',
    eg_number: props.values.eg_number ?? '',
    power_kw: props.values.power_kw ?? '',
    build_from: props.values.build_from ?? '',
    build_to: props.values.build_to ?? '',
    body_form: props.values.body_form ?? '',
    drive_axle: props.values.drive_axle ?? '',
    source_page: props.values.source_page ?? '',
    reason: '',
})

const errors = computed(() => form.errors as Record<string, string | undefined>)

/* What the correction changes in the shop, asked of the server before a save on a car something rests on (D-546). */
interface Impact {
    answers: number
    documents: { id: number; label: string; href: string }[]
    orders: number
    needsReason: boolean
}

const impact = ref<Impact | null>(null)
const asking = ref(false)
const askFailed = ref(false)

const impactLine = computed(() => {
    const n = impact.value?.answers ?? 0

    return n === 0 ? 'Diese Änderung ändert keine Antwort im Shop.' : n === 1 ? 'Diese Änderung ändert 1 Antwort im Shop.' : `Diese Änderung ändert ${decimal(n, 0)} Antworten im Shop.`
})

async function ask(): Promise<void> {
    asking.value = true
    askFailed.value = false
    form.clearErrors()

    try {
        const response = await fetch(`/admin/fahrzeuge/${props.vehicleId}/angaben/folgen`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'X-XSRF-TOKEN': xsrfToken() },
            body: JSON.stringify(form.data()),
        })

        if (response.status === 422) {
            const body = (await response.json()) as { errors?: Record<string, string[]> }

            form.setError(Object.fromEntries(Object.entries(body.errors ?? {}).map(([key, messages]) => [key, messages[0] ?? ''])) as never)
            focusRefused('.fk-form')

            return
        }

        if (!response.ok) {
            askFailed.value = true

            return
        }

        impact.value = (await response.json()) as Impact
        await nextTick()
        document.getElementById('fk-reason')?.focus()
    } catch {
        askFailed.value = true
    } finally {
        asking.value = false
    }
}

function save(): void {
    if (form.processing || asking.value) {
        return
    }

    // Something rests on the car: first what the change moves, then the save with its reason.
    if (props.locked && impact.value === null) {
        void ask()

        return
    }

    form.put(`/admin/fahrzeuge/${props.vehicleId}/angaben`, {
        preserveScroll: true,
        headers: stampHeaders(props.stamp),
        onSuccess: () => emit('done'),
        onError: () => focusRefused('.fk-form'),
    })
}

/* Back to the fields: a change there asks the server again. */
function back(): void {
    impact.value = null
    void nextTick(() => document.getElementById('fk-make')?.focus())
}
</script>

<template>
    <form class="adm-form fk-form" novalidate @submit.prevent="save">
        <p v-if="errors._stamp" class="adm-alert" role="alert">{{ errors._stamp }}</p>
        <p v-if="errors._vehicle" class="adm-alert" role="alert">{{ errors._vehicle }}</p>

        <div class="fk-grid">
            <div class="form-field">
                <label class="form-field__label" for="fk-make">Hersteller <span class="fk-field">(Feld D.1)</span></label>
                <input id="fk-make" v-model="form.make" class="input" type="text" maxlength="60" :aria-invalid="errors.make ? 'true' : undefined" aria-describedby="fk-make-err">
                <p id="fk-make-err" class="form-field__error">{{ errors.make }}</p>
            </div>
            <div class="form-field">
                <label class="form-field__label" for="fk-model">Handelsbezeichnung <span class="fk-field">(Feld D.3)</span></label>
                <input id="fk-model" v-model="form.model" class="input" type="text" maxlength="80" :aria-invalid="errors.model ? 'true' : undefined" aria-describedby="fk-model-err">
                <p id="fk-model-err" class="form-field__error">{{ errors.model }}</p>
            </div>
            <div class="form-field">
                <label class="form-field__label" for="fk-variant">Variante<span v-if="fromDocument" class="fk-optional"> (optional)</span></label>
                <input id="fk-variant" v-model="form.variant" class="input" type="text" maxlength="80" :aria-invalid="errors.variant ? 'true' : undefined" aria-describedby="fk-variant-err">
                <p id="fk-variant-err" class="form-field__error">{{ errors.variant }}</p>
            </div>
            <div class="form-field">
                <label class="form-field__label" for="fk-type">Fahrzeugtyp <span class="fk-field">{{ fromDocument ? '(wie im Gutachten)' : '(Feld D.2, optional)' }}</span></label>
                <input id="fk-type" v-model="form.type_designation" class="input fk-mid" type="text" maxlength="32" spellcheck="false" :aria-invalid="errors.type_designation ? 'true' : undefined" aria-describedby="fk-type-err">
                <p id="fk-type-err" class="form-field__error">{{ errors.type_designation }}</p>
            </div>
            <div v-if="!fromDocument" class="fk-pair">
                <div class="form-field">
                    <label class="form-field__label" for="fk-hsn">HSN <span class="fk-field">(Feld 2.1)</span></label>
                    <input id="fk-hsn" v-model="form.hsn" class="input input--code" type="text" inputmode="numeric" spellcheck="false" autocomplete="off" :aria-invalid="errors.hsn ? 'true' : undefined" aria-describedby="fk-hsn-err">
                    <p id="fk-hsn-err" class="form-field__error">{{ errors.hsn }}</p>
                </div>
                <div class="form-field">
                    <label class="form-field__label" for="fk-tsn">TSN <span class="fk-field">(Feld 2.2)</span></label>
                    <input id="fk-tsn" v-model="form.tsn" class="input input--code" type="text" spellcheck="false" autocomplete="off" autocapitalize="characters" :aria-invalid="errors.tsn ? 'true' : undefined" aria-describedby="fk-tsn-help fk-tsn-err">
                    <p id="fk-tsn-help" class="form-field__help">Die ersten drei Zeichen aus Feld 2.2.</p>
                    <p id="fk-tsn-err" class="form-field__error">{{ errors.tsn }}</p>
                </div>
            </div>
            <div class="form-field">
                <label class="form-field__label" for="fk-eg">EG-Typgenehmigungsnummer <span class="fk-field">{{ fromDocument ? '(wie im Gutachten, mit Erweiterung)' : '(Feld K)' }}</span></label>
                <input id="fk-eg" v-model="form.eg_number" class="input num" type="text" maxlength="64" spellcheck="false" autocomplete="off" :aria-invalid="errors.eg_number ? 'true' : undefined" aria-describedby="fk-eg-err">
                <p id="fk-eg-err" class="form-field__error">{{ errors.eg_number }}</p>
            </div>
            <div v-if="!fromDocument" class="form-field">
                <label class="form-field__label" for="fk-kw">Leistung in kW <span class="fk-field">(Feld P.2{{ fromList ? ', optional' : '' }})</span></label>
                <input id="fk-kw" v-model="form.power_kw" class="input fk-short num" type="text" inputmode="numeric" maxlength="4" autocomplete="off" :aria-invalid="errors.power_kw ? 'true' : undefined" aria-describedby="fk-kw-help fk-kw-err">
                <p id="fk-kw-help" class="form-field__help">Die erste Zahl in Feld P.2.</p>
                <p id="fk-kw-err" class="form-field__error">{{ errors.power_kw }}</p>
            </div>
            <div v-if="!fromDocument" class="fk-window">
                <div class="fk-pair">
                    <div class="form-field">
                        <label class="form-field__label" for="fk-from">Gebaut ab</label>
                        <input id="fk-from" v-model="form.build_from" class="input num" type="text" inputmode="decimal" maxlength="7" autocomplete="off" :placeholder="fromList ? 'MM.JJJJ oder JJJJ' : 'MM.JJJJ'" :aria-invalid="errors.build_from ? 'true' : undefined" aria-describedby="fk-window-help fk-from-err">
                        <p id="fk-from-err" class="form-field__error">{{ errors.build_from }}</p>
                    </div>
                    <div class="form-field">
                        <label class="form-field__label" for="fk-to">Gebaut bis <span class="fk-optional">(optional)</span></label>
                        <input id="fk-to" v-model="form.build_to" class="input num" type="text" inputmode="decimal" maxlength="7" autocomplete="off" :placeholder="fromList ? 'MM.JJJJ oder JJJJ' : 'MM.JJJJ'" :aria-invalid="errors.build_to ? 'true' : undefined" aria-describedby="fk-window-help fk-to-err">
                        <p id="fk-to-err" class="form-field__error">{{ errors.build_to }}</p>
                    </div>
                </div>
                <p id="fk-window-help" class="form-field__help">Monat und Jahr, von wann bis wann das Fahrzeug in dieser Variante gebaut wird – nicht die Erstzulassung aus Feld B. <template v-if="fromList">Ist der Monat nicht bekannt, nur das Jahr. </template>„Gebaut bis“ bleibt leer, wenn es noch gebaut wird.</p>
            </div>
            <div class="form-field">
                <label class="form-field__label" for="fk-body">Karosserie <span class="fk-optional">(optional)</span></label>
                <select id="fk-body" v-model="form.body_form" class="input fk-mid" :aria-invalid="errors.body_form ? 'true' : undefined" aria-describedby="fk-body-err">
                    <option value="">Nicht angegeben</option>
                    <option v-for="body in bodyForms" :key="body" :value="body">{{ body }}</option>
                </select>
                <p id="fk-body-err" class="form-field__error">{{ errors.body_form }}</p>
            </div>
            <div class="form-field">
                <label class="form-field__label" for="fk-drive">Antrieb <span class="fk-optional">(optional)</span></label>
                <select id="fk-drive" v-model="form.drive_axle" class="input fk-mid" :aria-invalid="errors.drive_axle ? 'true' : undefined" aria-describedby="fk-drive-err">
                    <option value="">Nicht angegeben</option>
                    <option v-for="drive in drives" :key="drive" :value="drive">{{ drive }}</option>
                </select>
                <p id="fk-drive-err" class="form-field__error">{{ errors.drive_axle }}</p>
            </div>
            <div v-if="fromDocument" class="form-field">
                <label class="form-field__label" for="fk-page">Seite im Gutachten</label>
                <input id="fk-page" v-model="form.source_page" class="input fk-short num" type="text" inputmode="numeric" maxlength="4" autocomplete="off" :aria-invalid="errors.source_page ? 'true' : undefined" aria-describedby="fk-page-err">
                <p id="fk-page-err" class="form-field__error">{{ errors.source_page }}</p>
            </div>
        </div>

        <!-- Something rests on the car (D-546): what the change moves in the shop, then a reason for the Protokoll. -->
        <div v-if="impact" class="fk-impact" role="group" aria-labelledby="fk-impact-h" data-correction-impact>
            <p id="fk-impact-h" class="fk-impact__lead">{{ impactLine }}</p>
            <p v-if="impact.documents.length" class="fk-impact__docs">
                {{ impact.documents.length === 1 ? 'Das Fahrzeug steht im Gutachten' : 'Das Fahrzeug steht in den Gutachten' }}
                <template v-for="(document, i) in impact.documents" :key="document.id"><template v-if="i > 0">, </template><Link :href="document.href" class="fs-link">{{ document.label }}</Link></template>.
            </p>
            <p v-if="impact.orders > 0" class="fk-impact__docs">
                {{ impact.orders === 1 ? 'Es steht in einer Bestellung' : `Es steht in ${decimal(impact.orders, 0)} Bestellungen` }}. Bestellungen behalten die Angaben vom Kauf.
            </p>
            <div class="form-field">
                <label class="form-field__label" for="fk-reason">Warum korrigierst du die Angaben? <span class="fk-field">(kommt ins Protokoll)</span></label>
                <textarea id="fk-reason" v-model="form.reason" class="input fk-reason" rows="2" maxlength="500" :aria-invalid="errors.reason ? 'true' : undefined" aria-describedby="fk-reason-err"></textarea>
                <p id="fk-reason-err" class="form-field__error">{{ errors.reason }}</p>
            </div>
        </div>
        <p v-if="askFailed" class="adm-alert" role="alert">Was die Änderung im Shop ändert, ließ sich gerade nicht prüfen. Versuch es bitte noch einmal.</p>

        <div class="fk-actions">
            <button class="btn btn--primary" type="submit" :disabled="form.processing || asking || !form.isDirty" :aria-busy="form.processing || asking ? 'true' : undefined">
                {{ locked && !impact ? 'Weiter: Auswirkung prüfen' : 'Korrektur speichern' }}
            </button>
            <button v-if="impact" class="btn btn--secondary" type="button" :disabled="form.processing" @click="back">Zurück zu den Angaben</button>
            <button class="btn btn--secondary" type="button" :disabled="form.processing" @click="emit('cancel')">Abbrechen</button>
        </div>
    </form>
</template>

<style scoped>
.fk-form .form-field__error:empty {
    display: none;
}

.fk-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-16);
}

/* What the papers print side by side stands side by side, as on „Neues Fahrzeug“. */
.fk-pair {
    display: grid;
    grid-template-columns: repeat(2, calc(16 * var(--ch-text)));
    gap: var(--sp-16);
    align-items: start;
}

.fk-window {
    display: grid;
    gap: var(--sp-8);
}

.fk-short {
    max-width: calc(16 * var(--ch-text));
}

.fk-mid {
    max-width: calc(34 * var(--ch-text));
}

.fk-field,
.fk-optional {
    font-weight: 400;
    color: var(--c-ink-3);
}

.fk-impact {
    display: grid;
    gap: var(--sp-8);
    padding: var(--sp-16);
    border: 1px solid var(--c-line);
    border-radius: var(--r-control);
    background: var(--c-warn-tint);
}

.fk-impact__lead {
    margin: 0;
    font-weight: 600;
}

.fk-impact__docs {
    margin: 0;
}

.fk-reason {
    max-width: calc(60 * var(--ch-text));
}

.fk-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-8);
}

@media (max-width: 767px) {
    .fk-pair {
        grid-template-columns: minmax(0, 1fr);
    }

    .fk-short,
    .fk-mid {
        max-width: none;
    }
}
</style>
