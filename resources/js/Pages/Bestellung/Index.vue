<script setup lang="ts">
/**
 * The order confirmation.
 *
 * The verdict shown per line is the FROZEN one from `order_line_fitments`, not a fresh
 * computation. Eleven months from now a customer whose workshop refused the wheels will open this
 * page, and it has to say what they were told on the day — the state, every Auflage in full, the
 * Gutachten number and the revision of the document the answer came from.
 *
 * The order number on the page is the one in the URL: both come from the same row.
 *
 * One page for every width: the positions and the totals stack on a phone and sit side by side
 * from 1200px.
 *
 * A seeded order (`demo`) says so at the top: nobody placed it, and its frozen verdicts are seed
 * data, not a statement about the car it names (ACCURACY.md §3.1 F3). The snapshots themselves
 * are never rewritten (R-12). No carrier is named (D7).
 *
 * It is also where Stripe sends the customer back (Block G), and arriving here pays nothing: only the provider's
 * signed webhook does. Until it has, the page says the payment is being confirmed and asks the server every two
 * seconds — then every fifteen, and says so — and changes its words when the answer changes: paid (the basket is
 * emptied now, not before), declined (back to the Kasse, everything typed still there) or closed.
 */

import { Head, Link, router, usePage } from '@inertiajs/vue3'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AppLayout from '../../Layouts/AppLayout.vue'
import Icon from '../../Components/Art/Icon.vue'
import type { IconName } from '../../art'
import { totalNote } from '../../composables/usePriceTerms'
import { contactHref } from '../../lib/contact'
import ConditionGroups from '../../Components/Fitment/ConditionGroups.vue'
import { PAPERS_EXEMPT, entryBySize, entryLine } from '../../fitment/papers'
import type { BestellungProps } from '../../types/pages'

import { useShopText } from '../../composables/useShopText'
import TEXTS_BESTELLUNG from '../../../texts/shop/bestellung.json'

const tx = useShopText(TEXTS_BESTELLUNG)
defineOptions({ layout: AppLayout, inheritAttrs: false })

/** `ownInvoices`: whether the shop issues its own invoices (D-348) — off, no line here mentions one. Absent in older fixtures: on. */
const props = withDefaults(defineProps<BestellungProps & { demo?: boolean; testPurchase?: boolean; ownInvoices?: boolean }>(), { ownInvoices: true })
const invoicesOwn = computed(() => props.ownInvoices)

const VERDICT_LABEL: Record<string, string> = {
    PERMITTED: 'Freigegeben',
    CONDITIONAL: 'Freigegeben mit Auflagen',
    NOT_PERMITTED: 'Nicht freigegeben',
    UNKNOWN: 'Noch nicht bestätigt',
}

const VERDICT_CLASS: Record<string, string> = {
    PERMITTED: 'tag--ok',
    CONDITIONAL: 'tag--warn',
    NOT_PERMITTED: 'tag--danger',
    UNKNOWN: 'tag--unknown',
}

/*
 * The snapshot's detail is stored JSON. It is read defensively: a field that is missing or of the
 * wrong shape is left out rather than guessed at.
 */
function conditionsOf(detail: Record<string, unknown>): string[] {
    const raw = detail.conditions

    if (!Array.isArray(raw)) {
        return []
    }

    return raw
        .map((c) => (c !== null && typeof c === 'object' ? (c as Record<string, unknown>).textDe : null))
        .filter((text): text is string => typeof text === 'string' && text.trim() !== '')
}

function documentOf(detail: Record<string, unknown>): string | null {
    const doc = detail.document

    if (doc === null || typeof doc !== 'object') {
        return null
    }

    const number = (doc as Record<string, unknown>).number

    return typeof number === 'string' && number !== '' ? number : null
}

/** An example document, as the snapshot froze it (D-239): marked here as wherever else it is shown. */
function exampleOf(detail: Record<string, unknown>): boolean {
    const doc = detail.document

    return doc !== null && typeof doc === 'object' && (doc as Record<string, unknown>).isDemo === true
}

const lines = computed(() =>
    props.lines.map((line) => ({
        ...line,
        conditions: line.verdict ? conditionsOf(line.verdict.detail) : [],
        documentNumber: line.verdict ? documentOf(line.verdict.detail) : null,
        documentExample: line.verdict ? exampleOf(line.verdict.detail) : false,
    }))
)

/*
 * Questions about the order go to the phone when the client has given one, otherwise to the
 * contact form with the order number already in the subject (#26) — never to an invented number.
 */
const page = usePage()
const questionHref = computed(() =>
    props.contact.phone
        ? `tel:${(props.contact.phoneIntl ?? props.contact.phone).replace(/\s/g, '')}`
        : contactHref({ subject: `Bestellung ${props.order.number}`, from: page.url })
)

/* ── The payment, as the server last answered ─────────────────────────────── */

const state = computed(() => props.payment?.state ?? 'paid')

/** Two-second questions for the first ninety seconds, then one every fifteen: the page never stops on its own. */
const FAST_TRIES = 45
const tries = ref(0)
const slow = computed(() => tries.value >= FAST_TRIES)
let timer: ReturnType<typeof setTimeout> | null = null

async function ask(): Promise<void> {
    tries.value++

    try {
        const response = await fetch(`/bestellung/${encodeURIComponent(props.order.publicId)}/status`, {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
        })

        if (response.ok) {
            const answer = (await response.json()) as { state?: string }

            if (answer.state !== undefined && answer.state !== state.value) {
                router.reload({ only: ['order', 'payment'] })

                return
            }
        }
    } catch {
        // Offline for a moment: the next question goes out as planned.
    }

    schedule()
}

function schedule(): void {
    if (props.payment?.poll !== true) {
        return
    }

    timer = setTimeout(() => void ask(), state.value === 'confirming' && !slow.value ? 2000 : 15000)
}

onMounted(schedule)

/* Paid: what was typed at the Kasse is not kept for the next checkout in this tab (PAY-03). */
watch(
    state,
    (now) => {
        if (now !== 'paid' || typeof window === 'undefined') {
            return
        }

        try {
            window.sessionStorage.removeItem('rmf.kasse.v1')
        } catch {
            // Blocked storage: there was nothing kept to remove.
        }
    },
    { immediate: true }
)
onBeforeUnmount(() => {
    if (timer !== null) {
        clearTimeout(timer)
    }
})

const mailTo = computed(() => props.payment?.email ?? 'deine E-Mail-Adresse')

const heading = computed(() => {
    switch (state.value) {
        case 'confirming':
            return 'Deine Zahlung wird bestätigt.'
        case 'processing':
            return 'Deine Zahlung ist unterwegs.'
        case 'failed':
            return 'Die Zahlung hat nicht geklappt.'
        case 'closed':
            return 'Diese Bestellung ist nicht mehr offen.'
        default:
            return 'Vielen Dank für deine Bestellung.'
    }
})

const lead = computed(() => {
    switch (state.value) {
        case 'confirming':
            return slow.value
                ? `Das dauert länger als üblich. Du musst nichts weiter tun: Sobald die Zahlung bestätigt ist, bekommst du eine E-Mail an ${mailTo.value}.`
                : 'Das dauert meist nur ein paar Sekunden – diese Seite aktualisiert sich von selbst. Bezahlt ist deine Bestellung, sobald der Zahlungsdienst sie uns bestätigt.'
        case 'processing':
            return `Bei einer Lastschrift kann die Bestätigung ein paar Tage dauern. Sobald sie da ist, bekommst du eine E-Mail an ${mailTo.value} – erst dann versenden wir.`
        case 'failed':
            return 'Es wurde nichts abgebucht. Deine Angaben und dein Warenkorb sind noch da – versuch es gleich noch einmal, gern auch mit einer anderen Zahlungsart.'
        case 'closed':
            return 'Diese Bestellung wurde nicht bezahlt, es wurde nichts abgebucht.'
        default:
            // A test purchase gets no invoice (D-239): its mail says so, and so does this line — where the shop issues
            // invoices at all (D-348). „Geschickt“ only where the mail left the server (`mailed`, D-347).
            if (props.testPurchase) {
                if (!invoicesOwn.value) {
                    return props.payment?.mailed
                        ? `Deine Testzahlung ist eingegangen. Die Bestätigung mit AGB und Widerrufsbelehrung haben wir an ${mailTo.value} geschickt.`
                        : 'Deine Testzahlung ist eingegangen.'
                }

                return props.payment?.mailed
                    ? `Deine Testzahlung ist eingegangen. Die Bestätigung mit AGB und Widerrufsbelehrung haben wir an ${mailTo.value} geschickt – ohne Rechnung, denn es ist ein Testkauf.`
                    : 'Deine Testzahlung ist eingegangen. Ein Testkauf bekommt keine Rechnung.'
            }

            return props.payment?.mailed
                ? `Deine Zahlung ist eingegangen. Die Bestätigung mit ${invoicesOwn.value ? 'Rechnung, ' : ''}AGB und Widerrufsbelehrung haben wir an ${mailTo.value} geschickt. Heb dir die Bestellnummer auf – mit ihr beantworten wir deine Fragen.`
                : 'Heb dir die Bestellnummer auf – mit ihr beantworten wir deine Fragen.'
    }
})

const TICK: Record<string, { icon: IconName; tone: string }> = {
    paid: { icon: 'check-circle', tone: '' },
    confirming: { icon: 'clock', tone: 'ord__tick--wait' },
    processing: { icon: 'clock', tone: 'ord__tick--wait' },
    failed: { icon: 'info', tone: 'ord__tick--bad' },
    closed: { icon: 'info', tone: 'ord__tick--demo' },
}

const tick = computed(() => TICK[state.value] ?? { icon: 'check-circle' as IconName, tone: '' })

/* „Konto anlegen“: one click, the order's own address; the server mails the link to set the password. */
const accountSent = ref(false)
const accountBusy = ref(false)

function openAccount(): void {
    accountBusy.value = true
    router.post(`/bestellung/${encodeURIComponent(props.order.publicId)}/konto`, {}, {
        preserveScroll: true,
        onSuccess: () => {
            accountSent.value = true
        },
        onFinish: () => {
            accountBusy.value = false
        },
    })
}
</script>

<template>
    <Head :title="`Bestellung ${order.number}`" />

    <section class="section-dense">
        <div class="wrap">
            <header v-if="demo && !testPurchase" class="ord__head">
                <span class="ord__tick ord__tick--demo"><Icon name="info" :size="24" /></span>
                <div>
                    <h1 class="t-h1">{{ tx('bestellung.beispielbestellung') }}</h1>
                    <p class="t-lead ord__lead">
                        <span class="tag tag--unknown ord__demo-tag">{{ tx('bestellung.demodaten') }}</span>
                        Diese Bestellung stammt aus unseren Beispieldaten – niemand hat sie aufgegeben.
                        Auch die Freigaben unten sind Beispieldaten: Sie sagen nichts darüber aus, ob
                        eine Felge an das genannte Fahrzeug darf.
                    </p>
                </div>
            </header>
            <header v-else class="ord__head">
                <span class="ord__tick" :class="tick.tone"><Icon :name="tick.icon" :size="24" /></span>
                <div role="status" aria-live="polite" class="ord__state">
                    <h1 class="t-h1">{{ heading }}</h1>
                    <p class="t-lead ord__lead">{{ lead }}</p>
                    <Link v-if="state === 'failed'" href="/kasse" class="btn btn--primary ord__retry">{{ ' ' + tx('bestellung.zurueck-zur-kasse-und-noch') + ' ' }}</Link>
                    <Link v-else-if="state === 'closed'" href="/warenkorb" class="btn btn--secondary ord__retry">{{ ' ' + tx('bestellung.zum-warenkorb') + ' ' }}</Link>
                </div>
            </header>
            <p v-if="testPurchase" class="ord__lead ord__test-purchase">
                <span class="tag tag--unknown ord__demo-tag">{{ tx('bestellung.demodaten') }}</span>
                Ein Testkauf mit Beispieldaten: Er {{ invoicesOwn ? 'bekommt keine Rechnung, zählt' : 'zählt' }} in keiner echten Zahl des
                Shops, und „Zurücksetzen“ nimmt ihn mit allen anderen Beispieldaten wieder heraus.
            </p>

            <dl class="ord__facts">
                <div>
                    <dt class="micro">{{ tx('bestellung.bestellnummer') }}</dt>
                    <dd class="ord__number">{{ order.number }}</dd>
                </div>
                <div v-if="order.placedAt">
                    <dt class="micro">{{ tx('bestellung.bestellt-am') }}</dt>
                    <dd class="data">{{ order.placedAt }}</dd>
                </div>
                <div>
                    <dt class="micro">{{ tx('bestellung.status') }}</dt>
                    <dd>{{ order.statusLabel }}</dd>
                </div>
                <div v-if="order.vehicleLabel">
                    <dt class="micro">{{ tx('bestellung.fahrzeug') }}</dt>
                    <dd>
                        {{ order.vehicleLabel }}
                        <span v-if="order.keyNumbers" class="data">({{ order.keyNumbers }})</span>
                    </dd>
                </div>
            </dl>

            <div class="ord">
                <section class="ord__lines" aria-labelledby="ord-lines">
                    <h2 id="ord-lines" class="t-h2">Positionen und Freigaben</h2>
                    <p class="t-small quiet ord__frozen">
                        Die Freigabe jeder Position ist mit dem Stand vom Bestelltag gespeichert.
                    </p>

                    <ul class="ord__list">
                        <li v-for="line in lines" :key="line.id" class="ord__line">
                            <div class="ord__line-top">
                                <div class="ord__line-name">
                                    <p class="ord__kind">{{ line.kindLabel }}</p>
                                    <p class="ord__label">{{ line.label }}</p>
                                </div>
                                <div class="ord__line-price">
                                    <p class="ord__total tabular">{{ line.lineTotal }}</p>
                                    <p class="ord__unit tabular">{{ line.quantity }} × {{ line.unitPrice }}</p>
                                </div>
                            </div>

                            <!-- A Komplettrad's rows, each its own line, as the basket and the checkout showed them (#15, D-355). -->
                            <table v-if="line.components?.length" class="ord__parts">
                                <caption class="visually-hidden">{{ tx('bestellung.bestandteile') }}</caption>
                                <tbody>
                                    <tr v-for="part in line.components" :key="part.label">
                                        <th scope="row">{{ part.label }}</th>
                                        <td class="tabular">{{ part.quantity }} × {{ part.unitPrice }}</td>
                                        <td class="tabular ord__parts-total">{{ part.lineTotal }}</td>
                                    </tr>
                                </tbody>
                            </table>

                            <div v-if="line.verdict" class="ord__verdict">
                                <p class="ord__verdict-row">
                                    <!-- Every Auflage a Hinweis (#23, D-104): „Freigegeben“, as the product page said it. -->
                                    <span class="tag" :class="VERDICT_CLASS[line.verdict.notesOnly ? 'PERMITTED' : line.verdict.status] ?? 'tag--unknown'">
                                        {{ VERDICT_LABEL[line.verdict.notesOnly ? 'PERMITTED' : line.verdict.status] ?? 'Noch nicht bestätigt' }}
                                    </span>
                                    <span class="data">
                                        <template v-if="line.documentNumber">Gutachten {{ line.documentNumber }} · </template>Fassung {{ line.verdict.documentRevision }}
                                    </span>
                                    <span v-if="line.documentExample" class="tag tag--unknown">{{ tx('bestellung.beispieldaten') }}</span>
                                </p>
                                <!-- One size needs the Abnahme, another does not: the line names them. A Komplettrad says its tyre's. -->
                                <p v-if="entryBySize(line.verdict.conditionGroups?.sizes, line.verdict.papersExempt === true)" class="ord__entry">
                                    {{ entryBySize(line.verdict.conditionGroups?.sizes, line.verdict.papersExempt === true) }}
                                </p>
                                <p
                                    v-else-if="(line.verdict.conditionGroups?.entry ?? line.verdict.requiresEntry) && !line.conditions.some((c) => c.includes('Eintragung'))"
                                    class="ord__entry"
                                >
                                    {{ entryLine(true, line.verdict.papersExempt === true) }}
                                </p>
                                <p v-if="line.verdict.papersExempt" class="ord__entry">{{ PAPERS_EXEMPT }}</p>
                                <!-- A rim sold alone (D-289): the sizes it may only be fitted with, as said at the purchase — ours. -->
                                <p v-if="line.verdict.rimAloneNote" class="ord__entry" data-rim-alone>{{ line.verdict.rimAloneNote }}</p>
                                <!-- As the customer read them at the purchase: each tyre size's Auflagen with that size. -->
                                <ConditionGroups v-if="line.verdict.conditionGroups && line.conditions.length" class="ord__groups" :groups="line.verdict.conditionGroups" />
                                <ul v-else-if="line.conditions.length" class="ord__conditions">
                                    <li v-for="condition in line.conditions" :key="condition">{{ condition }}</li>
                                </ul>
                            </div>
                        </li>
                    </ul>
                </section>

                <aside class="ord__side">
                    <div class="card">
                        <h2 class="t-h3">{{ tx('bestellung.summe') }}</h2>
                        <dl class="sum">
                            <div class="sum__row">
                                <dt>{{ tx('bestellung.zwischensumme') }}</dt>
                                <dd class="tabular">{{ order.subtotal }}</dd>
                            </div>
                            <div class="sum__row">
                                <dt>{{ order.shippingLabel ?? 'Versand' }}</dt>
                                <dd class="tabular">{{ order.shipping }}</dd>
                            </div>
                            <div v-if="order.deliveryTime" class="sum__row">
                                <dt>{{ tx('bestellung.lieferzeit') }}</dt>
                                <dd>{{ order.deliveryTime }}</dd>
                            </div>
                            <div class="sum__row sum__row--total">
                                <dt>{{ tx('bestellung.gesamt') }}</dt>
                                <dd class="tabular">{{ order.total }}</dd>
                            </div>
                        </dl>
                        <p class="price-legal">{{ totalNote(order.smallBusiness === true, order.tax, false) }}</p>
                        <!-- The invoice as issued, by a signed link (Invoices::link). -->
                        <a v-if="invoice" class="ord__invoice" :href="invoice.href" target="_blank" rel="noopener">{{ ' ' + tx('bestellung.rechnung-nummer-herunterladen', { nummer: invoice.number }) + ' ' }}</a>
                    </div>

                    <!-- Guest by default; the account is offered once, after the order, in one click (Block G §2). -->
                    <div v-if="accountOffer" class="ord__account">
                        <template v-if="!accountSent">
                            <h2 class="t-h3">{{ tx('bestellung.konto-anlegen') }}</h2>
                            <p class="t-small ord__account-text">
                                Wir schicken dir einen Link an {{ payment?.email ?? 'deine E-Mail-Adresse' }}, mit dem
                                du dein Passwort festlegst – dann siehst du deine Bestellungen, Freigaben und Rechnungen jederzeit.
                            </p>
                            <button class="btn btn--secondary btn--block" type="button" :disabled="accountBusy" :aria-busy="accountBusy ? 'true' : undefined" @click="openAccount">
                                {{ tx('bestellung.konto-anlegen-2') }}
                            </button>
                        </template>
                        <p v-else class="t-small ord__account-text" role="status">
                            {{ tx('bestellung.der-link-ist-unterwegs-mit') }}
                        </p>
                    </div>

                    <!-- What happens next, as rows with a real destination each. -->
                    <ul class="ord__next">
                        <li class="ord__next-row">
                            <Icon name="truck" :size="20" />
                            <div>
                                <p class="ord__next-title">{{ tx('bestellung.bestellung-verfolgen') }}</p>
                                <p v-if="order.trackingCode" class="ord__next-text">
                                    Sendungsnummer <span class="data">{{ order.trackingCode }}</span>
                                </p>
                                <p v-else class="ord__next-text">
                                    {{ tx('bestellung.die-sendungsnummer-steht-hier-sobald') }}
                                </p>
                            </div>
                        </li>
                        <li>
                            <component :is="contact.phone ? 'a' : Link" class="ord__next-row ord__next-link" :href="questionHref">
                                <Icon :name="contact.phone ? 'phone' : 'mail'" :size="20" />
                                <div>
                                    <p class="ord__next-title">{{ tx('bestellung.fragen-zur-bestellung') }}</p>
                                    <p class="ord__next-text">
                                        <span v-if="contact.phone" class="tabular">{{ contact.phone }}</span>
                                        <span v-else>{{ tx('bestellung.schreib-uns') }}</span> · {{ contact.hours }}
                                    </p>
                                </div>
                                <Icon name="chevron-right" :size="20" />
                            </component>
                        </li>
                    </ul>
                </aside>
            </div>
        </div>
    </section>
</template>

<style scoped>
.ord__head {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
}

.ord__tick {
    display: inline-flex;
    flex: none;
    margin-top: var(--space-1);
    color: var(--ok);
}

.ord__tick--demo,
.ord__tick--wait {
    color: var(--ink2);
}

.ord__tick--bad {
    color: var(--danger);
}

.ord__state {
    min-width: 0;
}

.ord__account {
    display: grid;
    gap: var(--space-3);
    padding-top: var(--space-4);
    border-top: 1px solid var(--line);
}

.ord__invoice {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    margin-top: var(--space-2);
    font-weight: 700;
}

.ord__account-text {
    color: var(--ink2);
}

.ord__retry {
    margin-top: var(--space-4);
}

.ord__lead {
    margin-top: var(--space-2);
    color: var(--ink2);
    max-width: 65ch;
}

.ord__demo-tag {
    margin-right: var(--space-2);
    vertical-align: middle;
}

/* A test purchase says what it is under the payment's own heading (D-239). */
.ord__test-purchase {
    margin-top: var(--space-4);
}

.ord__facts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-4);
    margin: var(--space-6) 0 0;
    padding-block: var(--space-4);
    border-block: 1px solid var(--line);
}

.ord__facts dd {
    margin: var(--space-1) 0 0;
    font-weight: 700;
}

.ord__facts .data {
    font-weight: 500;
}

.ord__number {
    font-family: var(--mono);
    font-variant-numeric: tabular-nums;
}

.ord {
    display: grid;
    gap: var(--space-7);
    margin-top: var(--space-7);
    align-items: start;
}

.ord__lines {
    min-width: 0;
}

.ord__frozen {
    margin-top: var(--space-2);
}

.ord__list {
    margin: var(--space-4) 0 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--line);
}

.ord__line {
    padding-block: var(--space-4);
    border-bottom: 1px solid var(--line);
}

.ord__line-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-4);
}

.ord__line-name {
    min-width: 0;
}

.ord__kind {
    font-size: var(--text-small);
    font-weight: 700;
    color: var(--ink2);
}

.ord__label {
    font-weight: 700;
}

.ord__line-price {
    flex: none;
    text-align: right;
}

.ord__total {
    font-family: var(--mono);
    font-weight: 700;
}

.ord__unit {
    font-size: var(--text-small);
    color: var(--ink2);
}

/* A Komplettrad's rows under its line: quieter than the line, the figures in their columns (D-355). */
.ord__parts {
    width: 100%;
    margin-top: var(--space-2);
    border-collapse: collapse;
    font-size: var(--text-small);
    color: var(--ink2);
}

.ord__parts th,
.ord__parts td {
    padding: var(--space-1) 0;
    font-weight: 400;
    text-align: left;
    vertical-align: baseline;
}

.ord__parts td {
    padding-left: var(--space-3);
    white-space: nowrap;
}

.ord__parts-total {
    text-align: right;
}

.ord__verdict {
    margin-top: var(--space-3);
}

.ord__verdict-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
}

.ord__entry {
    margin-top: var(--space-2);
    font-weight: 700;
}

.ord__groups {
    margin: var(--space-2) 0 0;
    max-width: 65ch;
}

.ord__conditions {
    display: grid;
    gap: var(--space-1);
    margin: var(--space-2) 0 0;
    padding-left: var(--space-4);
    max-width: 65ch;
}

.ord__side {
    display: grid;
    gap: var(--space-5);
    min-width: 0;
}

.sum {
    margin: var(--space-3) 0 var(--space-2);
}

.sum__row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-3);
    padding-block: var(--space-1);
}

.sum__row dt {
    color: var(--ink2);
}

.sum__row dd {
    margin: 0;
    font-family: var(--mono);
    font-weight: 500;
}

.sum__row--total {
    margin-top: var(--space-2);
    padding-top: var(--space-3);
    border-top: 2px solid var(--border-strong);
}

.sum__row--total dt,
.sum__row--total dd {
    color: var(--ink);
    font-size: var(--text-h3);
    font-weight: 700;
}

.ord__next {
    margin: 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--line);
}

.ord__next-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 64px;
    padding-block: var(--space-3);
    border-bottom: 1px solid var(--line);
    color: var(--ink);
    text-decoration: none;
}

.ord__next-row :deep(svg) {
    flex: none;
    color: var(--ink2);
}

.ord__next-row > div {
    flex: 1;
    min-width: 0;
}

.ord__next-title {
    font-weight: 700;
}

.ord__next-text {
    font-size: var(--text-small);
    color: var(--ink2);
}

@media (hover: hover) and (pointer: fine) {
    .ord__next-link:hover .ord__next-title {
        color: var(--blue);
    }
}

@media (min-width: 900px) {
    .ord__facts {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }
}

@media (min-width: 1200px) {
    .ord {
        grid-template-columns: minmax(0, 1fr) 380px;
    }
}
</style>
