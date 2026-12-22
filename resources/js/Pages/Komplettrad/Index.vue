<script setup lang="ts">
/**
 * The Komplettrad, step by step (the Gutachten rework §9): 1 Reifen, as tiles with pictures, filters and more on request, 2 Extras,
 * nothing chosen for the customer, 3 Warenkorb. The address names the step, so Back goes one step back and a link opens the step it
 * names. What was chosen stays for this version in this browser's session.
 *
 * Since D-489 (the client's round of 18.11.2026, item 5) there is no step „Felge“: it only repeated the rim chosen on the product
 * page. What it held moved into the tyre step — the rim in one line with its photo and price, the other dimensions to switch to
 * (D-488), „Andere Ausführung wählen“, a refusal with its way on — and „Zurück“ there leads to the product page, the rim in the
 * address. The RIMIFY-Check for the sizes chosen stands right above „Weiter“ (D-488), and again, whole, in the last step.
 *
 * Nothing here decides whether a tyre may be fitted: only what the server sent is a card (TyreEligibility, R-13), and the basket asks
 * the engine again on the add (R-11). Every figure is the server's.
 */

import { Head, Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import RimifyCheckBox, { type CheckTexts } from '../../Components/Fitment/RimifyCheckBox.vue'
import KomplettradRefusal from '../../Components/Product/KomplettradRefusal.vue'
import ProductPhoto from '../../Components/Product/ProductPhoto.vue'
import Icon from '../../Components/Ui/Icon.vue'
import Picture, { type ImageManifest } from '../../Components/Ui/Picture.vue'
import StepBar from '../../Components/Ui/StepBar.vue'
import { usePriceTerms } from '../../composables/usePriceTerms'
import { claimBottomEdge } from '../../composables/useShell'
import { useShared } from '../../composables/useShared'
import { OFFLINE_ADD } from '../../lib/basketAdd'
import { contactHref } from '../../lib/contact'
import { formatMoney } from '../../lib/num'
import AppLayout from '../../Layouts/AppLayout.vue'
import type { KomplettradOptionsProp, ProduktConfig, StepRowProp, StepTyreProp, TyreStepProp } from '../../types/pages'
import { chosenSet, extrasHint, flowSum, freeStandardColour, initialExtras, offerOf, priceWith, type Rdks, type TyreCardView, type TyreMode, type TyreSort } from './komplettradFlow'
import AxleRow from './parts/AxleRow.vue'
import TyreDetails from './parts/TyreDetails.vue'

import { useShopText } from '../../composables/useShopText'
import TEXTS_KOMPLETTRAD from '../../../texts/shop/komplettrad.json'

const tx = useShopText(TEXTS_KOMPLETTRAD)
defineOptions({ layout: AppLayout, inheritAttrs: false })

const props = defineProps<{
    product: {
        slug: string
        brandName: string
        modelName: string
        finishId: number
        finishName: string
        image: ImageManifest | null
        art: { finish: string; spokes: number }
    }
    config: ProduktConfig
    options: KomplettradOptionsProp | null
    /** The tyre step's rows from the address, built and paged on the server (D-532). */
    achsen: TyreStepProp
    /** The admin's words for the RIMIFY-Check (Inhalte › Texte, D-528). */
    checkTexts?: CheckTexts
    mounting: { each: string; total: string } | null
    schritt: number | null
    /** What the basket holds already, of Kompletträder: its wheels, for the one answer on the sensors, and its lines. */
    inBasket: { wheels: number; keys: string[] }
    /** The rim dimensions of this finish the car may have, sizes and sets, to switch to (D-488). Empty without a car. */
    rimChoices?: { label: string; href: string; current: boolean; set: boolean }[]
}>()

const STEPS = ['Reifen', 'Extras', 'Warenkorb']
/* The step by name in the address (KomplettradRequest::STEPS): an old number keeps the step it named. */
const STEP_NAMES = ['reifen', 'extras', 'warenkorb'] as const
/* A combination per tile while they stay short of the tyres; a paper can list dozens (ABE 55255's V19 names 27). */
const PAIR_TILES = 8

const shared = useShared()
const terms = usePriceTerms()
const page = usePage()

const offer = computed(() => offerOf(props.config, {}))
const tpms = computed(() => props.options?.tpms ?? null)
const colours = computed(() => props.options?.colours ?? [])
// Back to the rim as it was left: in „Kompletträder“, where a set front and rear is offered at all (D-529).
const productHref = computed(() => `/felgen/${props.product.slug}?ausfuehrung=${props.product.finishId}&groesse=${props.config.id}${props.config.rearId ? `&satz=${props.config.id}-${props.config.rearId}` : ''}&modus=komplettrad`)
const canGoOn = computed(() => props.config.inStock && offer.value.refusal === null)

/* ── The choices ─────────────────────────────────────────────────────────────── */

const start = initialExtras()
const colourId = ref<number | null>(start.colourId)
const rdks = ref<Rdks>(start.rdks)

/*
 * The tyre step lives in the address (D-532): four alike or a tyre per axle, the combination, each axle's tyre, the filters, the
 * order and the pages open. The server reads it and sends the rows; a tyre chosen changes the address in place, everything else
 * asks the server for the rows again — never the whole page.
 */
const mode = computed<TyreMode>(() => props.achsen.mode ?? (offer.value.same.length > 0 ? 'same' : 'mixed'))
const pair = computed(() => offer.value.pairs.find((item) => item.slug === props.achsen.pair) ?? null)
const rows = computed<StepRowProp[]>(() => props.achsen.rows)
const chosen = computed<TyreCardView | null>(() => chosenSet(rows.value, pair.value, props.achsen.photos))
const chosenKey = computed(() => chosen.value?.key ?? null)
const loading = ref(false)
const colour = computed(() => colours.value.find((item) => item.id === colourId.value) ?? null)
/* Without a colour picked the sum names the one the server puts in: the free standard colour (D-355). */
const standardColour = computed(() => freeStandardColour(colours.value))
const shownColour = computed(() => colour.value ?? standardColour.value)
const extrasOpen = computed(() => extrasHint(tpms.value, rdks.value, colours.value, colourId.value))

/* ── Step 1: the rim, and the check of the sizes chosen ─────────────────────── */

const rimChoices = computed(() => props.rimChoices ?? [])
const currentRim = computed(() => rimChoices.value.find((choice) => choice.current) ?? null)

/* Another dimension of the same rim: its own steps, from its tyres (D-488). */
function switchRim(href: string): void {
    if (href !== currentRim.value?.href) {
        router.visit(href)
    }
}

/*
 * What the RIMIFY-Check under the combinations is for (D-488, D-532): the combination chosen; on four alike the tyre chosen's size, or
 * before one is chosen the one size the row's tyres share. Null: nothing chosen yet the answer could be for.
 */
const checkFor = computed<{ answer: NonNullable<TyreCardView['answer']>; sizes: string } | null>(() => {
    if (mode.value === 'mixed') {
        return pair.value?.answer ? { answer: pair.value.answer, sizes: pairLine(pair.value) } : null
    }

    const row = rows.value[0] ?? null
    const answer = row?.chosen?.answer ?? row?.answer ?? null

    return answer ? { answer, sizes: answer.chosen ?? row?.size ?? '' } : null
})

/* The label on a combination's tile: whether the Gutachten asks anything of it (D-488). */
const STANDING_WORD = { auflagen: 'Mit Auflagen', hinweise: 'Mit Hinweisen', keine: 'Ohne Auflagen' } as const

function standingOf(answer: TyreCardView['answer']): keyof typeof STANDING_WORD | null {
    return answer?.standing ?? null
}

/* The label's colour: the admin's for the codes behind it (D-439), green where nothing is asked, quiet for Hinweise. */
function toneOf(answer: TyreCardView['answer']): 'red' | 'yellow' | 'green' | 'quiet' {
    const standing = standingOf(answer)

    if (standing === 'auflagen') {
        return answer?.hint ?? 'yellow'
    }

    return standing === 'keine' ? 'green' : 'quiet'
}

/* ── Step 1: the rows ────────────────────────────────────────────────────────── */

/* On a phone the filters are one press away, so the first tyre stands near the top. Only there: from 600 px up they simply stand. */
const filtersOpen = ref(false)
const seasons = computed(() => props.achsen.facets.seasons)
const brands = computed(() => props.achsen.facets.brands)
const filter = computed(() => props.achsen.filter)
const filterable = computed(() => seasons.value.length > 0 || brands.value.length > 1)
/* The season is no filter to switch off: one is always chosen (D-545), so only the makers count. */
const filtersOn = computed(() => filter.value.brands.length)
const detailsCard = ref<TyreCardView | null>(null)
const detailsOpen = ref(false)
const front = computed(() => rows.value.find((row) => row.axle === 'vorne')?.chosen ?? null)
const tyreGone = computed(() => props.achsen.gone)

/* The address of the step with these changes; null leaves a value out. A new filter or order starts each row at its first page. */
function stepUrl(change: Record<string, string | null>): string {
    const url = new URL(window.location.href)

    for (const [key, value] of Object.entries(change)) {
        if (value === null || value === '') {
            url.searchParams.delete(key)
        } else {
            url.searchParams.set(key, value)
        }
    }

    return url.pathname + url.search
}

const FIRST_PAGES = { seite: null, seite_vorne: null, seite_hinten: null }

/* The rows again from the server, for the address with these changes; the rest of the page stays as it is. */
function reload(change: Record<string, string | null>, focus: string | null = null): void {
    loading.value = true
    router.get(stepUrl(change), {}, {
        only: ['achsen'],
        preserveState: true,
        preserveScroll: true,
        replace: true,
        onFinish: () => {
            loading.value = false

            if (focus !== null) {
                void nextTick(() => document.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true }))
            }
        },
    })
}

function chooseMode(next: TyreMode): void {
    if (next !== mode.value) {
        reload({ bereifung: next === 'same' ? 'gleich' : 'verschieden', kombination: null, reifen: null, reifen_vorne: null, reifen_hinten: null, ...FIRST_PAGES })
    }
}

function choosePair(slug: string): void {
    if (slug !== props.achsen.pair) {
        reload({ bereifung: 'verschieden', kombination: slug, reifen_vorne: null, reifen_hinten: null, ...FIRST_PAGES })
    }
}

function toggle(values: string[], value: string): string[] {
    return values.includes(value) ? values.filter((v) => v !== value) : [...values, value]
}

/* One season for the set, never none and never two (the client's lists: Storefront 2.1 item 18, D-545): the tyres chosen in
   another season go with the change — the server would not keep them either. */
function chooseSeason(value: string): void {
    if (value !== filter.value.season) {
        reload({ saison: value, reifen: null, reifen_vorne: null, reifen_hinten: null, ...FIRST_PAGES })
    }
}

function filterBrands(value: string): void {
    reload({ marke: toggle(filter.value.brands, value).join(','), ...FIRST_PAGES })
}

function sortBy(value: TyreSort): void {
    reload({ sortierung: value === 'preis-auf' ? null : value, ...FIRST_PAGES })
}

/* Filters off, and the focus where the rows start: the button that was pressed has gone with its empty row. */
function clearFilters(): void {
    reload({ marke: null, ...FIRST_PAGES }, '#kf-rows')
}

const PAGE_PARAM = { alle: 'seite', vorne: 'seite_vorne', hinten: 'seite_hinten' } as const
const TYRE_PARAM = { alle: 'reifen', vorne: 'reifen_vorne', hinten: 'reifen_hinten' } as const

/* The next page of a row, the focus on its first new tyre. */
function more(row: StepRowProp): void {
    const at = row.tyres.length + (row.chosen !== null && !row.tyres.some((tyre) => tyre.id === row.chosen?.id) ? 1 : 0)

    reload({ [PAGE_PARAM[row.axle]]: String(row.pages + 1) }, `#kf-axle-${row.axle} [data-tyre-card]:nth-of-type(${at + 1}) input`)
}

/*
 * A tyre chosen: in the address, at once, without asking the server — the tiles hold everything the next steps need. A front that the
 * rear chosen does not go with takes the rear back (D-532): the rear is asked again, never kept unseen.
 */
function choose(row: StepRowProp, tyre: StepTyreProp): void {
    const next = rows.value.map((item) => (item.axle === row.axle ? { ...item, chosen: tyre } : item))
    const rear = next.find((item) => item.axle === 'hinten') ?? null
    const dropRear = row.axle === 'vorne' && rear?.chosen != null && (tyre.match === null || tyre.match !== rear.chosen.match)
    const rowsNow = dropRear ? next.map((item) => (item.axle === 'hinten' ? { ...item, chosen: null } : item)) : next

    router.replace({
        url: stepUrl({ [TYRE_PARAM[row.axle]]: String(tyre.id), ...(dropRear ? { reifen_hinten: null } : {}) }),
        preserveScroll: true,
        preserveState: true,
        props: (current) => ({ ...current, achsen: { ...(current.achsen as TyreStepProp), rows: rowsNow, gone: false } }),
    })
}

/* „Details“ of a tile: all about it, and „Auswählen“ there too — not for a tyre that does not go with the other axle's. */
const detailsOf = ref<{ row: StepRowProp; tyre: StepTyreProp; blocked: boolean } | null>(null)
const detailsChosen = computed(() => detailsOf.value !== null && rows.value.find((row) => row.axle === detailsOf.value?.row.axle)?.chosen?.id === detailsOf.value.tyre.id)

function openDetails(row: StepRowProp, card: TyreCardView, tyre: StepTyreProp, blocked: boolean): void {
    detailsCard.value = card
    detailsOf.value = { row, tyre, blocked }
    detailsOpen.value = true
}

function chooseFromDetails(): void {
    if (detailsOf.value !== null && !detailsOf.value.blocked) {
        choose(detailsOf.value.row, detailsOf.value.tyre)
    }
}

/* What „Weiter“ still waits for, by axle. */
const openHint = computed(() => {
    const open = rows.value.filter((row) => row.chosen === null)

    if (open.length === 0 || rows.value.length === 0) {
        return null
    }

    return open.length === rows.value.length && rows.value.length > 1 ? 'Wähl für jede Achse einen Reifen.' : rows.value.length === 1 ? 'Wähl zuerst einen Reifen.' : `Wähl noch einen Reifen für die ${open[0]!.title}.`
})

/* `vorne 225/35 R19 · hinten 255/30 R19`, or one size on both. */
function pairLine(item: { sameSize?: boolean; front: string; rear: string }): string {
    return item.sameSize === true ? `vorne und hinten ${item.front}` : `vorne ${item.front} · hinten ${item.rear}`
}

/* ── The steps, in the address ───────────────────────────────────────────────── */

/* A step needs the ones before it: without an offer and a tyre no extras, without an answer on the sensors no basket. */
function allowed(to: number): number {
    if (to >= 1 && (!canGoOn.value || chosen.value === null)) {
        return 0
    }

    return to >= 2 && extrasOpen.value !== null ? 1 : to
}

/* From the address, on the server too: what is chosen comes from the session after hydration, and the step follows it there. */
const step = ref(allowed((props.schritt ?? 1) - 1))
const reached = ref(step.value)

/* A later step waits on its first frame until the session is read: what is chosen is known only in the browser. */
const settled = ref((props.schritt ?? 1) <= 1)

/* What moves under a step — the car removed in the header, a tyre gone from the shelf, an answer that no longer holds —: the first step that can be shown. */
watch(() => allowed(step.value), (fit) => {
    step.value = fit
})

/* An answer that has lost its ground is asked again: a colour gone, sensors with no price. Stale, they stood chosen unseen and every add was refused. */
watch([colours, tpms], () => {
    if (colourId.value !== null && !colours.value.some((item) => item.id === colourId.value)) {
        colourId.value = null
    }

    if (rdks.value === 'ja' && tpms.value?.available !== true) {
        rdks.value = null
    }
})

/* Another car: nothing chosen for the last one stands (D-408) — the tyres leave the address, the rows come again for it. */
watch(() => shared.value.vehicle?.id, () => {
    colourId.value = null
    rdks.value = null
    reload({ reifen: null, reifen_vorne: null, reifen_hinten: null, ...FIRST_PAGES })
})

/* Back and Forward: the address's step, as far as what it needs is there. */
watch(() => props.schritt, (now) => {
    step.value = allowed((now ?? 1) - 1)
    reached.value = Math.max(reached.value, step.value)
})

/* Per version and per car: an answer given for one car is no answer for another. */
const STORE_KEY = computed(() => `rimify-komplettrad-${props.config.id}-${props.config.rearId ?? ''}-${shared.value.vehicle?.id ?? 'ohne'}`)

function go(to: number): void {
    step.value = allowed(to)
    reached.value = Math.max(reached.value, step.value)

    const url = new URL(window.location.href)

    url.searchParams.set('schritt', STEP_NAMES[step.value] ?? 'reifen')
    router.push({
        url: url.pathname + url.search,
        preserveScroll: true,
        preserveState: true,
        props: (current) => ({ ...current, schritt: step.value + 1 }),
    })
    window.scrollTo({ top: 0 })
    void nextTick(() => document.querySelector<HTMLElement>('.kf-step__title')?.focus({ preventScroll: true }))
}

/* The extras survive a reload and Back in this browser's session, for this version only; the tyres are in the address (D-532). */
onMounted(() => {
    try {
        const saved = JSON.parse(sessionStorage.getItem(STORE_KEY.value) ?? 'null') as { colour: number | null; rdks: Rdks; reached?: number } | null

        if (saved !== null) {
            colourId.value = colours.value.some((item) => item.id === saved.colour) ? saved.colour : null
            rdks.value = saved.rdks === 'nein' || (saved.rdks === 'ja' && tpms.value?.available === true) ? saved.rdks : null
            reached.value = Math.max(reached.value, saved.reached ?? 0)
        }
    } catch {
        // A session that cannot be read starts the choice afresh.
    }

    // With the choices back, the step the address names, if what it needs is there.
    step.value = allowed((props.schritt ?? 1) - 1)
    reached.value = Math.max(reached.value, step.value)
    settled.value = true

    watch([colourId, rdks, reached], () => {
        try {
            sessionStorage.setItem(STORE_KEY.value, JSON.stringify({ colour: colourId.value, rdks: rdks.value, reached: reached.value }))
        } catch {
            // Private windows may refuse storage; the steps still work, a reload just forgets.
        }
    })
})

/* The next pass starts clean: nothing paid carries over from a set that is in the basket (D-408). */
function forgetChoices(): void {
    try {
        sessionStorage.removeItem(STORE_KEY.value)
    } catch {
        // Nothing stored, nothing to forget.
    }
}

/* The set on screen is a line of the basket already. */
const held = computed(() => {
    const card = chosen.value

    return card !== null && props.inBasket.keys.includes(`wheel:${props.config.id}${props.config.rearId ? `:satz:${props.config.rearId}` : ''}:tyre:${card.frontTyreId}${card.rearTyreId === null ? '' : `:rear:${card.rearTyreId}`}`)
})

/* „Anderen Reifen wählen“: back to the tyres, none chosen, nothing paid kept. */
function otherTyre(): void {
    colourId.value = null
    rdks.value = null
    forgetChoices()
    step.value = 0
    router.push({
        url: stepUrl({ schritt: 'reifen', reifen: null, reifen_vorne: null, reifen_hinten: null }),
        preserveScroll: true,
        preserveState: true,
        props: (current) => ({ ...current, schritt: 1, achsen: { ...(current.achsen as TyreStepProp), rows: (current.achsen as TyreStepProp).rows.map((row) => ({ ...row, chosen: null })) } }),
    })
    window.scrollTo({ top: 0 })
    void nextTick(() => document.querySelector<HTMLElement>('.kf-step__title')?.focus({ preventScroll: true }))
}

/*
 * The basket holds one answer on the sensors, for all its wheels (D-411): what is answered here also goes for the wheels already in it,
 * so the step says so and prices them all. Nothing is chosen for the customer because of it.
 */
const rdksShared = computed(() => {
    const wheels = props.inBasket.wheels
    const before = tpms.value?.choice === 'ja' ? 'Mit RDKS-Sensoren' : tpms.value?.choice === 'nein' ? 'Ohne RDKS-Sensoren' : null

    if (wheels === 0) {
        return null
    }

    return before === null ? `Deine Antwort gilt auch für die ${wheels} Räder in deinem Warenkorb.` : `Für die ${wheels} Räder in deinem Warenkorb steht „${before}“. Deine Antwort hier gilt für alle Räder im Warenkorb.`
})

const rdksNote = computed(() => {
    const wheels = props.inBasket.wheels

    if (wheels === 0 || rdks.value === null) {
        return null
    }

    if (rdks.value === 'ja') {
        return `Die Sensoren für die ${wheels} Räder, die schon im Warenkorb liegen, sind in der Summe enthalten.`
    }

    return tpms.value?.choice === 'ja' ? `Ohne RDKS-Sensoren gilt auch für die ${wheels} Räder, die schon im Warenkorb liegen.` : null
})

/* ── Step 4 ──────────────────────────────────────────────────────────────────── */

const sum = computed(() => (chosen.value ? flowSum(props.config, chosen.value, props.mounting, shownColour.value, tpms.value, rdks.value, props.inBasket.wheels) : null))
const basket = useForm({
    kind: 'WHEEL' as const,
    wheelConfigId: props.config.id,
    /* A set of two versions: the rear axle's rim. */
    rearWheelConfigId: props.config.rearId ?? null,
    tyreVariantId: null as number | null,
    rearTyreVariantId: null as number | null,
    weightColourId: null as number | null,
    rdks: null as 'ja' | 'nein' | null,
    quantity: 4,
    /* The car this page answers for: an add under another, chosen meanwhile in another window, is refused rather than made for it. */
    vehicleId: null as number | null,
})
const offline = ref(false)
const addError = computed(() => {
    const errors = basket.errors as Record<string, string | undefined>

    return errors.tyreVariantId ?? errors.rearTyreVariantId ?? errors.wheelConfigId ?? errors.quantity ?? errors.weightColourId ?? errors.rdks ?? (offline.value ? OFFLINE_ADD : null)
})

watch([chosenKey, colourId, rdks], () => basket.clearErrors())

function addToBasket(): void {
    const card = chosen.value

    if (card === null || basket.processing) {
        return
    }

    basket.wheelConfigId = props.config.id
    basket.rearWheelConfigId = props.config.rearId ?? null
    basket.tyreVariantId = card.frontTyreId
    // Two wheels per axle, each with its tyre (D-335, D-105) — or four alike.
    basket.rearTyreVariantId = card.rearTyreId
    basket.weightColourId = colourId.value
    basket.rdks = rdks.value
    basket.quantity = card.mode === 'mixed' ? offer.value.perAxle : offer.value.quantity
    basket.vehicleId = shared.value.vehicle?.id ?? null
    offline.value = false
    basket.post('/warenkorb', {
        preserveScroll: true,
        onSuccess: forgetChoices,
        onNetworkError: () => {
            offline.value = true

            return false
        },
    })
}

/* The step's bar owns the bottom edge: the compare tray steps aside for it (PDP-02). */
claimBottomEdge(() => true)
</script>

<template>
    <Head :title="`Komplettrad: ${product.brandName} ${product.modelName}`">
        <meta head-key="robots" name="robots" content="noindex">
    </Head>

    <section class="section--tight">
        <div class="container kf">
            <header class="kf-head">
                <h1 class="h1">{{ tx('komplettrad.komplettrad') }}<template v-if="shared.vehicle">{{ ' ' + tx('komplettrad.fuer-fahrzeug', { fahrzeug: shared.vehicle.short }) }}</template></h1>
                <StepBar :steps="STEPS" :current="step" :reached="reached" :label="tx('komplettrad.schritte-zum-komplettrad')" @go="go" />
            </header>

            <!-- A refusal of the add that came back to another step than the last. -->
            <p v-if="addError && step !== 2" class="notice notice--bad" role="alert">
                <Icon name="warning" :size="20" />
                <span>{{ addError }}</span>
            </p>

            <p v-if="!settled" class="kf-loading" role="status">{{ tx('komplettrad.wird-geladen') }}</p>

            <!-- 1 Reifen: since D-489 the first step, with the rim from the product page in one line above it. -->
            <section v-else-if="step === 0" class="kf-step" aria-labelledby="kf-tyres-h">
                <div class="kf-rim" data-kf-rim>
                    <div class="well kf-rim__well">
                        <Picture v-if="product.image" :image="product.image" :alt="`${product.brandName} ${product.modelName} in ${product.finishName}`" sizes="64px" />
                        <ProductPhoto v-else :spokes="product.art.spokes" :finish="product.art.finish" :size="64" :note="false" />
                    </div>
                    <div class="kf-rim__facts">
                        <p class="kf-rim__name" translate="no">{{ product.brandName }} {{ product.modelName }} · {{ product.finishName }}</p>
                        <!-- The other dimensions of this rim the car may have, sizes and sets, one press away (D-488). -->
                        <div v-if="rimChoices.length > 1" class="kf-rim__choice">
                            <label class="kf-rim__label" for="kf-rim">{{ tx('komplettrad.felge') }}</label>
                            <select id="kf-rim" class="input kf-rim__select" :value="currentRim?.href ?? ''" @change="switchRim(($event.target as HTMLSelectElement).value)">
                                <option v-if="currentRim === null" value="" disabled>{{ config.setAxles ? config.setAxles.join(' · ') : config.sizeLabel }}</option>
                                <option v-for="choice in rimChoices" :key="choice.href" :value="choice.href">{{ choice.set ? `Satz: ${choice.label}` : choice.label }}</option>
                            </select>
                        </div>
                        <template v-else>
                            <p v-for="axle in config.setAxles ?? []" :key="axle" class="kf-rim__spec" translate="no">{{ axle }}</p>
                            <p v-if="!config.setAxles" class="kf-rim__spec" translate="no">{{ config.fullLabel }}</p>
                        </template>
                        <p v-if="config.priceForFour" class="kf-rim__spec"><span translate="no">{{ config.priceForFour }}</span> für 4 Felgen<template v-if="config.setPriceNote">: <span translate="no">{{ config.setPriceNote }}</span></template></p>
                    </div>
                    <Link class="link kf-link kf-rim__other" :href="productHref">{{ tx('komplettrad.andere-ausfuehrung-waehlen') }}</Link>
                </div>

                <div class="kf-step__head">
                    <h2 id="kf-tyres-h" class="h3 kf-step__title" tabindex="-1">{{ tx('komplettrad.reifen-waehlen') }}</h2>
                </div>

                <!-- Why there is no Komplettrad on this rim, with the way on — what the step „Felge“ said before D-489. -->
                <KomplettradRefusal v-if="offer.refusal" :sentence="offer.refusal" :code="offer.refusalCode" />
                <p v-else-if="!config.inStock" class="notice" role="status" data-rim-out>
                    <Icon name="info" :size="20" />
                    <span>{{ tx('komplettrad.diese-felge-ist-gerade-nicht') }}</span>
                </p>

                <p v-if="tyreGone" class="notice notice--bad" role="alert" data-tyre-gone>
                    <Icon name="warning" :size="20" />
                    <span>{{ tx('komplettrad.der-gewaehlte-reifen-ist-gerade') }}</span>
                </p>

                <!-- Four alike or two and two, where the paper allows both; where it lists its combinations, one of those. -->
                <fieldset v-if="achsen.modes.same && achsen.modes.mixed" class="kf-mode">
                    <legend class="label kf-mode__legend">{{ tx('komplettrad.bereifung') }}</legend>
                    <label class="kf-opt" :class="{ 'kf-opt--on': mode === 'same' }">
                        <input class="visually-hidden" type="radio" name="kf-mode" value="same" :checked="mode === 'same'" @change="chooseMode('same')">
                        <span class="kf-opt__name">{{ tx('komplettrad.vorne-und-hinten-gleich') }}</span>
                        <span class="kf-opt__sub">{{ tx('komplettrad.4-gleiche-reifen') }}</span>
                        <span class="kf-opt__check" aria-hidden="true"><Icon name="check" :size="20" /></span>
                    </label>
                    <label class="kf-opt" :class="{ 'kf-opt--on': mode === 'mixed' }">
                        <input class="visually-hidden" type="radio" name="kf-mode" value="mixed" :checked="mode === 'mixed'" @change="chooseMode('mixed')">
                        <span class="kf-opt__name">{{ tx('komplettrad.vorne-und-hinten-verschieden') }}</span>
                        <span class="kf-opt__sub">{{ tx('komplettrad.2-vorne-2-hinten') }}</span>
                        <span class="kf-opt__check" aria-hidden="true"><Icon name="check" :size="20" /></span>
                    </label>
                </fieldset>
                <p v-else-if="achsen.modes.same && offer.mixedRefusal" class="small quiet kf-measure">Vorne und hinten verschieden: {{ offer.mixedRefusal }}</p>

                <!-- The combinations, each with whether the Gutachten asks anything of it (the client's lists: Storefront 2.1 item 3). -->
                <fieldset v-if="mode === 'mixed' && offer.pairs.length > 1 && offer.pairs.length <= PAIR_TILES" class="kf-mode kf-pairs">
                    <legend class="label kf-mode__legend">Kombination aus dem Gutachten</legend>
                    <label v-for="item in offer.pairs" :key="item.key" class="kf-opt kf-pair" :class="{ 'kf-opt--on': item.slug === achsen.pair }">
                        <input class="visually-hidden" type="radio" name="kf-pair" :value="item.slug" :checked="item.slug === achsen.pair" @change="choosePair(item.slug)">
                        <span class="kf-opt__name" translate="no">{{ pairLine(item) }}</span>
                        <span class="kf-opt__sub">{{ tx('komplettrad.kombination-nr-nummer', { nummer: item.number }) }}</span>
                        <span v-if="standingOf(item.answer)" class="kf-opt__tag" :class="`kf-opt__tag--${toneOf(item.answer)}`" data-standing>{{ STANDING_WORD[standingOf(item.answer)!] }}</span>
                        <span class="kf-opt__check" aria-hidden="true"><Icon name="check" :size="20" /></span>
                    </label>
                </fieldset>
                <div v-else-if="mode === 'mixed' && offer.pairs.length > PAIR_TILES" class="kf-pairlist">
                    <label class="label" for="kf-pair">Kombination aus dem Gutachten</label>
                    <select id="kf-pair" class="input" :value="achsen.pair ?? ''" @change="choosePair(($event.target as HTMLSelectElement).value)">
                        <option v-for="item in offer.pairs" :key="item.key" :value="item.slug">Nr. {{ item.number }} · {{ pairLine(item) }}<template v-if="standingOf(item.answer)"> · {{ STANDING_WORD[standingOf(item.answer)!] }}</template></option>
                    </select>
                </div>
                <p v-else-if="mode === 'mixed' && pair" class="kf-onepair">
                    <template v-if="pair.sameSize">Vorne und hinten <span class="kf-size" translate="no">{{ pair.front }}</span></template><template v-else>Vorne <span class="kf-size" translate="no">{{ pair.front }}</span> · hinten <span class="kf-size" translate="no">{{ pair.rear }}</span></template>
                </p>
                <p v-if="mode === 'mixed' && pair" class="small quiet kf-source">{{ tx('komplettrad.kombination-nr-nummer-2', { nummer: pair.number }) }}<template v-if="offer.sourcePage"> im Gutachten, Seite&nbsp;{{ offer.sourcePage }}</template></p>

                <!-- The RIMIFY-Check for the sizes chosen, right under the combinations (the client's lists: Storefront 2.1 items 3 and 5;
                     D-532): that combination's Auflagen alone, or „Keine Auflagen.“, in the colour the admin gave its codes. -->
                <RimifyCheckBox
                    v-if="checkFor && shared.vehicle"
                    class="kf-check"
                    :verdict="config.verdict ?? null"
                    :vehicle="shared.vehicle"
                    :texts="checkTexts ?? {}"
                    :combination="checkFor"
                />

                <p v-if="mode === 'mixed' && pair && !pair.hasSet" class="notice kf-noset">
                    <Icon name="info" :size="20" />
                    <span>{{ pair.noSet ?? 'Reifen für diese Kombination können wir dir gerade nicht anbieten. Die Felge allein kannst du bestellen.' }}</span>
                </p>

                <template v-if="rows.length > 0">
                    <button v-if="filterable" class="btn btn--secondary kf-filters__toggle" type="button" aria-controls="kf-filters" :aria-expanded="filtersOpen" @click="filtersOpen = !filtersOpen">{{ tx('komplettrad.filter') }}<template v-if="filtersOn > 0"> ({{ filtersOn }})</template></button>
                    <!-- On a phone the button folds the filters away, never the order: with one maker and one season there is no button (D-539). -->
                    <div class="kf-filters">
                        <div v-if="filterable" id="kf-filters" class="kf-filters__groups" :class="{ 'kf-filters--open': filtersOpen }">
                            <!-- One season, always one: Sommer, Winter and Ganzjahr do not mix (D-545). Greyed where an axle has none. -->
                            <div v-if="seasons.length > 0" class="kf-filter" role="radiogroup" aria-label="Saison">
                                <span class="kf-filter__label">{{ tx('komplettrad.saison') }}</span>
                                <button v-for="item in seasons" :key="item.value" class="chip" :class="{ 'chip--on': filter.season === item.value }" type="button" role="radio" :aria-checked="filter.season === item.value" :disabled="loading || !item.available" :title="item.available ? undefined : 'Nicht für beide Achsen lieferbar'" @click="chooseSeason(item.value)">{{ item.label }}</button>
                            </div>
                            <div v-if="brands.length > 1" class="kf-filter" role="group" aria-label="Marke">
                                <span class="kf-filter__label">{{ tx('komplettrad.marke') }}</span>
                                <button v-for="brand in brands" :key="brand" class="chip" type="button" :aria-pressed="filter.brands.includes(brand)" :disabled="loading" translate="no" @click="filterBrands(brand)">{{ brand }}</button>
                            </div>
                        </div>
                        <label class="kf-sort">
                            <span class="kf-sort__label">{{ tx('komplettrad.sortieren') }}</span>
                            <select class="input kf-sort__select" :value="filter.sort" :disabled="loading" @change="sortBy(($event.target as HTMLSelectElement).value as TyreSort)">
                                <option value="preis-auf">{{ tx('komplettrad.preis-aufsteigend') }}</option>
                                <option value="preis-ab">{{ tx('komplettrad.preis-absteigend') }}</option>
                                <option value="marke">{{ tx('komplettrad.marke-a-z') }}</option>
                            </select>
                        </label>
                    </div>

                    <!-- A row per axle, sideways (the client's lists: Storefront 2.1 item 4): never every front with every rear. -->
                    <div id="kf-rows" class="kf-rows" tabindex="-1">
                        <AxleRow
                            v-for="row in rows"
                            :key="row.axle"
                            :row="row"
                            :photos="achsen.photos"
                            :page-size="achsen.pageSize"
                            :partner="row.axle === 'hinten' ? front : null"
                            :loading="loading"
                            :papers-exempt="config.verdict?.papersExempt === true"
                            @choose="choose(row, $event)"
                            @more="more(row)"
                            @details="(card, tyre, blocked) => openDetails(row, card, tyre, blocked)"
                        />
                    </div>
                    <p v-if="filtersOn > 0 && rows.every((row) => row.total === 0)" class="kf-empty">
                        {{ tx('komplettrad.kein-reifen-passt-zu-diesen') }}
                        <button class="link" type="button" @click="clearFilters">{{ tx('komplettrad.filter-zuruecksetzen') }}</button>
                    </p>

                    <!-- What is chosen, per axle, and what it comes to: the server's figures, each its own. -->
                    <div class="kf-sum" data-step-summary>
                        <dl class="kf-sum__rows">
                            <div v-for="row in rows" :key="row.axle" class="kf-sum__row">
                                <dt>{{ row.axle === 'alle' ? 'Reifen' : row.title }}</dt>
                                <dd v-if="row.chosen" translate="no">{{ row.chosen.brandName }} {{ row.chosen.name }} · {{ row.chosen.sizeLabel }}</dd>
                                <dd v-else class="quiet">{{ tx('komplettrad.noch-nicht-gewaehlt') }}</dd>
                                <dd class="kf-sum__price">{{ row.chosen ? `${row.count} × ${row.chosen.tyrePrice}` : '' }}</dd>
                            </div>
                        </dl>
                        <p v-if="chosen" class="kf-sum__total">
                            <span>Reifen zusammen <strong translate="no">{{ chosen.set }}</strong></span>
                            <span>Komplettrad mit Felgen und Montage <strong translate="no">{{ priceWith(chosen, shownColour?.id ?? null).forFour }}</strong></span>
                        </p>
                    </div>
                </template>

                <!-- The table's own conditions, quoted: what the customer must keep in the car. -->
                <figure v-if="mode === 'mixed' && offer.rules" class="kf-rules">
                    <figcaption class="label">Dazu verlangt das Gutachten<template v-if="offer.rulesPage"> (Seite&nbsp;{{ offer.rulesPage }})</template></figcaption>
                    <blockquote class="kf-quote">{{ offer.rules }}</blockquote>
                </figure>

                <div class="kf-actions">
                    <!-- The first step's way back: the product page, the rim in the address (D-489). -->
                    <Link class="btn btn--secondary kf-actions__left" :href="productHref">{{ tx('komplettrad.zurueck') }}</Link>
                    <span id="kf-pick" class="kf-pick small" role="status">{{ chosen ? `Gewählt: ${[chosen.brands.join(' · '), chosen.name].filter(Boolean).join(' ')} · ${held ? 'liegt schon im Warenkorb' : chosen.set}` : (openHint ?? 'Wähl zuerst einen Reifen.') }}</span>
                    <Link v-if="held" href="/warenkorb" class="btn btn--primary">{{ tx('komplettrad.zum-warenkorb') }} <Icon name="arrow-right" :size="20" /></Link>
                    <button v-else class="btn btn--primary" type="button" :disabled="!chosen || !canGoOn" :aria-describedby="chosen ? undefined : 'kf-pick'" @click="go(1)">{{ tx('komplettrad.weiter-extras') }} <Icon name="arrow-right" :size="20" /></button>
                </div>

                <TyreDetails v-model:open="detailsOpen" :card="detailsCard" :chosen="detailsChosen || detailsOf?.blocked === true" @choose="chooseFromDetails" />
            </section>

            <!-- 2 Extras -->
            <section v-else-if="step === 1" class="kf-step" aria-labelledby="kf-extras-h">
                <div class="kf-step__head">
                    <h2 id="kf-extras-h" class="h3 kf-step__title" tabindex="-1">{{ tx('komplettrad.extras') }}</h2>
                    <p class="small quiet kf-measure">
                        <template v-if="mounting">{{ tx('komplettrad.montage-und-auswuchten-gehoeren-zum', { betrag: mounting.total, einzelpreis: mounting.each }) + ' ' }}</template>
                        {{ tx('komplettrad.extras-mit-aufpreis-kommen-nur') }}
                    </p>
                </div>

                <fieldset v-if="colours.length > 0" class="kf-group" data-weights>
                    <legend class="label">{{ tx('komplettrad.wuchtgewichte') }}</legend>
                    <p class="small quiet">{{ tx('komplettrad.die-gewichte-sitzen-innen-an') }}<template v-if="standardColour">{{ ' ' + tx('komplettrad.ohne-wahl-setzen-wir-farbe', { farbe: standardColour.name }) }}</template></p>
                    <div class="kf-swatches">
                        <label v-for="item in colours" :key="item.id" class="kf-swatch" :class="{ 'kf-swatch--on': item.id === colourId }">
                            <input v-model="colourId" class="visually-hidden" type="radio" name="kf-weights" :value="item.id">
                            <span class="kf-swatch__dot" data-qa-ignore :style="item.swatchHex ? { '--swatch': item.swatchHex } : undefined" aria-hidden="true" />
                            <span class="kf-swatch__name">{{ item.name }}</span>
                            <span class="kf-swatch__price">{{ item.surchargeCents === 0 ? 'ohne Aufpreis' : `+ ${item.surcharge} pro Rad` }}</span>
                            <span class="kf-swatch__check" aria-hidden="true"><Icon name="check" :size="16" /></span>
                        </label>
                    </div>
                </fieldset>

                <!--
                    The client's change of 05.11.2026: the customer answers here, Mit or Ohne, nothing preselected, and the way on waits for it.
                    The valves follow the answer (D-443): without RDKS the basket lists „Ventile (inklusive)“ at 0,00 €, with RDKS none — the sensor carries the valve.
                -->
                <fieldset v-if="tpms" class="kf-group" data-rdks>
                    <legend class="label">{{ tx('komplettrad.rdks-sensoren') }}</legend>
                    <p class="small quiet">{{ tx('komplettrad.misst-dein-auto-den-reifendruck') }}</p>
                    <p v-if="rdksShared" class="small" data-rdks-shared>{{ rdksShared }}</p>
                    <p v-if="!tpms.available && tpms.notice" class="notice">
                        <span>{{ tpms.notice }} <Link :href="contactHref({ subject: 'Preis für RDKS-Sensoren', from: page.url })" class="link">{{ tx('komplettrad.zum-kontaktformular') }}</Link></span>
                    </p>
                    <div class="kf-opts">
                        <label v-if="tpms.available" class="kf-opt" :class="{ 'kf-opt--on': rdks === 'ja' }">
                            <input v-model="rdks" class="visually-hidden" type="radio" name="kf-rdks" value="ja">
                            <span class="kf-opt__name">{{ tx('komplettrad.mit-rdks-sensoren') }}</span>
                            <span class="kf-opt__price">+ {{ tpms.yesTotal }}<template v-if="tpms.line"> ({{ tpms.line }})</template></span>
                            <span class="kf-opt__sub">{{ tx('komplettrad.wir-setzen-sie-gleich-mit') }}</span>
                            <span class="kf-opt__check" aria-hidden="true"><Icon name="check" :size="20" /></span>
                        </label>
                        <label class="kf-opt" :class="{ 'kf-opt--on': rdks === 'nein' }">
                            <input v-model="rdks" class="visually-hidden" type="radio" name="kf-rdks" value="nein">
                            <span class="kf-opt__name">{{ tx('komplettrad.ohne-rdks-sensoren') }}</span>
                            <span class="kf-opt__price">{{ tx('komplettrad.ohne-aufpreis') }}</span>
                            <span class="kf-opt__check" aria-hidden="true"><Icon name="check" :size="20" /></span>
                        </label>
                    </div>
                </fieldset>

                <div class="kf-actions kf-actions--measure">
                    <button class="btn btn--secondary kf-actions__left" type="button" @click="go(0)">{{ tx('komplettrad.zurueck') }}</button>
                    <span v-if="extrasOpen" id="kf-rdks-hint" class="kf-pick small" role="status">{{ extrasOpen }}</span>
                    <button class="btn btn--primary" type="button" :disabled="extrasOpen !== null" :aria-describedby="extrasOpen ? 'kf-rdks-hint' : undefined" @click="go(2)">{{ tx('komplettrad.weiter-warenkorb') }} <Icon name="arrow-right" :size="20" /></button>
                </div>
            </section>

            <!-- 3 Warenkorb -->
            <section v-else class="kf-step" aria-labelledby="kf-basket-h">
                <h2 id="kf-basket-h" class="h3 kf-step__title" tabindex="-1">{{ tx('komplettrad.dein-komplettrad') }}</h2>
                <!-- In the basket by now: the way there, never a second set under one Summe. -->
                <template v-if="chosen && held">
                    <p class="notice notice--ok kf-panel" role="status" data-held>
                        <Icon name="check" :size="20" />
                        <span>{{ tx('komplettrad.dieses-komplettrad-liegt-in-deinem') }}</span>
                    </p>
                    <div class="kf-actions kf-actions--measure">
                        <button class="btn btn--secondary kf-actions__left" type="button" @click="otherTyre">{{ tx('komplettrad.anderen-reifen-waehlen') }}</button>
                        <Link href="/warenkorb" class="btn btn--primary">{{ tx('komplettrad.zum-warenkorb') }} <Icon name="arrow-right" :size="20" /></Link>
                    </div>
                </template>
                <template v-else-if="chosen && sum">
                    <!-- What goes into the basket and what it costs — no RIMIFY-Check and no Gutachten text here (D-526, the client's
                         lists: Storefront 2.1 item 6): the tyre step showed this combination's Auflagen before; the order's
                         confirmation, its mail and its page keep them. -->
                    <div class="kf-sum">
                        <table class="kf-basket">
                            <caption class="visually-hidden">{{ tx('komplettrad.was-in-den-warenkorb-kommt') }}</caption>
                            <tbody>
                                <tr v-for="line in sum.lines" :key="line.label">
                                    <th scope="row"><span class="kf-basket__cell"><span class="kf-basket__label">{{ line.label }}</span><span class="small quiet">{{ line.detail }}</span></span></th>
                                    <td>{{ line.price }}</td>
                                </tr>
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th scope="row">{{ tx('komplettrad.summe') }}</th>
                                    <td>{{ formatMoney(sum.totalCents) }}</td>
                                </tr>
                            </tfoot>
                        </table>
                        <p class="small quiet">{{ terms.note }}</p>
                        <p v-if="sum.open" class="small quiet">{{ tx('komplettrad.summe-ohne-montage-und-auswuchten') }}</p>
                        <p v-if="rdksNote" class="small quiet">{{ rdksNote }}</p>
                    </div>
                    <p v-if="addError" class="notice notice--bad" role="alert">
                        <Icon name="warning" :size="20" />
                        <span>{{ addError }}</span>
                    </p>
                    <div class="kf-actions kf-actions--measure">
                        <!-- Shut while the add is on its way: its answer would bring this step back. -->
                        <button class="btn btn--secondary kf-actions__left" type="button" :disabled="basket.processing" @click="go(1)">{{ tx('komplettrad.zurueck') }}</button>
                        <button class="btn btn--primary kf-add" type="button" :aria-busy="basket.processing ? 'true' : undefined" @click="addToBasket"><Icon name="cart" :size="20" /> {{ basket.processing ? 'Wird hinzugefügt …' : 'In den Warenkorb' }}</button>
                    </div>
                </template>
                <p v-else class="kf-empty">{{ tx('komplettrad.noch-kein-reifen-gewaehlt') }} <button class="link" type="button" @click="go(0)">{{ tx('komplettrad.reifen-waehlen') }}</button></p>
            </section>
        </div>
    </section>
</template>

<style scoped>
.kf {
    display: grid;
    gap: var(--sp-24);
}

.kf-head {
    display: grid;
    gap: var(--sp-16);
}

/* A column, not a grid: a sticky bar in a grid stays inside its own row (.kf-actions). */
.kf-step {
    display: flex;
    flex-direction: column;
    gap: var(--sp-20);
    min-width: 0;
}

.kf-step__head {
    display: grid;
    gap: var(--sp-4);
}

.kf-step__title {
    margin: 0;
}

.kf-step__title:focus {
    outline: none;
}

.kf-measure {
    max-width: calc(54 * var(--ch-text));
    margin: 0;
    text-wrap: pretty;
}

/* One measure from the first desktop width up, 7 of the 12 columns: what belongs together ends on one edge. */
@media (min-width: 1024px) {
    .kf-mode,
    .kf-opts,
    .kf-panel,
    .kf-sum,
    .kf-actions--measure {
        max-width: calc((7 * 100% - 5 * var(--gutter)) / 12);
    }
}

/* The rim from the product page, in one line above the tyres (D-489): what it is, its dimension to switch, its price. */
.kf-rim {
    display: grid;
    grid-template-columns: 64px minmax(0, 1fr) auto;
    gap: var(--sp-8) var(--sp-16);
    align-items: center;
    padding: var(--sp-12) var(--sp-16);
    border: 1px solid var(--c-line);
    border-radius: var(--r-tile);
    background: var(--c-surface);
}

.kf-rim__well {
    width: 64px;
    height: 64px;
    border-radius: var(--r-control);
    overflow: hidden;
}

.kf-rim__facts {
    display: grid;
    /* One column no wider than the card: a select is as wide as its longest option — „Satz: Vorne 2 × 10J × 18 ET 30 ·
       Hinten …“ —, and the implicit column grew with it until a phone scrolled sideways (D-541). The axles stand in
       full under the select. */
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-4);
    min-width: 0;
}

.kf-rim__name {
    margin: 0;
    font-weight: 700;
}

.kf-rim__spec {
    margin: 0;
    color: var(--c-ink-2);
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    font-variant-numeric: tabular-nums;
}

.kf-rim__choice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-4) var(--sp-8);
}

.kf-rim__label {
    color: var(--c-ink-2);
    font-size: var(--fs-small);
}

.kf-rim__select {
    width: auto;
    max-width: 100%;
    min-height: 44px;
    font-variant-numeric: tabular-nums;
}

/* Whether a combination asks anything (D-488): a word, in the colour of the codes behind it. */
.kf-opt__tag {
    justify-self: start;
    margin-top: var(--sp-4);
    padding: 2px var(--sp-8);
    border-radius: var(--r-round);
    font-size: var(--fs-micro);
    font-weight: 600;
    line-height: 1.5;
}

.kf-opt__tag--red {
    background: var(--c-bad-tint);
    color: var(--c-bad);
}

.kf-opt__tag--yellow {
    background: var(--c-warn-tint);
    color: var(--c-warn);
}

.kf-opt__tag--green {
    background: var(--c-ok-tint);
    color: var(--c-ok);
}

.kf-opt__tag--quiet {
    background: var(--c-band);
    color: var(--c-ink-2);
}

.kf-check {
    max-width: calc(72 * var(--ch-text));
}

.kf-link {
    min-height: 44px;
}

.kf-mode,
.kf-group {
    display: grid;
    gap: var(--sp-8);
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
}

.kf-group {
    margin-top: var(--sp-12);
}

.kf-group p {
    max-width: calc(54 * var(--ch-text));
    margin: 0;
}

.kf-mode {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
}

/* A legend's own 2 px would stand it off the text under it. */
.kf-mode legend,
.kf-group legend {
    padding: 0;
}

.kf-mode__legend {
    margin-bottom: var(--sp-4);
}

/* The shop's radio tile (BuyModeChoice): the whole tile the control, 2 px blue and the check when chosen. */
.kf-opt {
    position: relative;
    display: grid;
    align-content: start;
    gap: var(--sp-4);
    min-height: 64px;
    padding: var(--sp-12) var(--sp-40) var(--sp-12) var(--sp-16);
    border: 1px solid var(--c-line);
    border-radius: var(--r-control);
    background: var(--c-surface);
    cursor: pointer;
    transition: border-color var(--d-1) var(--ease-std), background-color var(--d-1) var(--ease-std);
}

.kf-opt--on {
    padding: calc(var(--sp-12) - 1px) calc(var(--sp-40) - 1px) calc(var(--sp-12) - 1px) calc(var(--sp-16) - 1px);
    border: 2px solid var(--c-blue);
}

.kf-opt:has(:focus-visible),
.kf-swatch:has(:focus-visible) {
    outline: 2px solid var(--c-blue);
    outline-offset: 2px;
}

.kf-opt:active,
.kf-swatch:active {
    background: var(--c-band);
}

@media (hover: hover) and (pointer: fine) {
    .kf-opt:hover,
    .kf-swatch:hover {
        border-color: var(--c-ink-3);
    }

    .kf-opt--on:hover,
    .kf-swatch--on:hover {
        border-color: var(--c-blue);
    }
}

.kf-opt__name {
    font-weight: 600;
}

/* The price on a line of its own under what the tile is, never split by the line's end (as on BuyModeChoice). */
.kf-opt__price {
    display: block;
    font-variant-numeric: tabular-nums;
}

.kf-opt__sub {
    color: var(--c-ink-2);
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    font-variant-numeric: tabular-nums;
}

.kf-opt__check {
    position: absolute;
    top: var(--sp-12);
    right: var(--sp-12);
    display: none;
    color: var(--c-blue);
}

.kf-opt--on .kf-opt__check {
    display: inline-flex;
}

.kf-opts {
    display: grid;
    gap: var(--sp-8);
}

@media (min-width: 768px) {
    .kf-opts {
        grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    }
}

.kf-swatches {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-8);
}

.kf-swatch {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--sp-4) var(--sp-8);
    min-height: 44px;
    padding: var(--sp-8) var(--sp-12);
    border: 1px solid var(--c-line);
    border-radius: var(--r-control);
    background: var(--c-surface);
    cursor: pointer;
}

.kf-swatch--on {
    padding: calc(var(--sp-8) - 1px) calc(var(--sp-12) - 1px);
    border: 2px solid var(--c-blue);
}

.kf-swatch__dot {
    align-self: center;
    width: 16px;
    height: 16px;
    border: 1px solid var(--c-line);
    border-radius: var(--r-round);
    background: var(--swatch, var(--c-ink-2));
}

.kf-swatch__name {
    font-weight: 600;
}

.kf-swatch__price {
    color: var(--c-ink-2);
    font-size: var(--fs-small);
}

/* Its room kept, so the row does not move when a colour is chosen. */
.kf-swatch__check {
    align-self: center;
    display: inline-flex;
    margin-left: auto;
    color: var(--c-blue);
    visibility: hidden;
}

.kf-swatch--on .kf-swatch__check {
    visibility: visible;
}

.kf-pairlist {
    display: grid;
    gap: var(--sp-4);
    max-width: 100%;
}

@media (min-width: 1024px) {
    .kf-pairlist {
        max-width: calc((7 * 100% - 5 * var(--gutter)) / 12);
    }
}

.kf-onepair {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--sp-4) var(--sp-8);
    margin: 0;
}

.kf-size {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}


.kf-noset {
    max-width: calc(54 * var(--ch-text));
    margin: 0;
}

.kf-loading {
    margin: 0;
    color: var(--c-ink-2);
}

.kf-filters,
.kf-filters__groups {
    display: grid;
    gap: var(--sp-8);
}

.kf-filters__toggle {
    display: none;
}

.kf-filter {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-8);
}

.kf-filter__label,
.kf-sort__label {
    color: var(--c-ink-2);
    font-size: var(--fs-small);
    font-weight: 500;
}

.kf-filter__label {
    min-width: 88px;
}

.kf-sort {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-8);
    min-width: 0;
}

.kf-sort__select {
    width: auto;
    max-width: 100%;
}

/* The axles, one under the other; the focus lands here when the filters are cleared. */
.kf-rows {
    display: grid;
    gap: var(--sp-32);
    min-width: 0;
}

.kf-rows:focus {
    outline: none;
}

/* What is chosen per axle, and what it comes to — the figures from the server, each on its own (Storefront 2.1 item 6). */
.kf-sum {
    display: grid;
    gap: var(--sp-12);
    padding: var(--sp-16);
    border-radius: var(--r-control);
    background: var(--c-band);
}

.kf-sum__rows {
    display: grid;
    gap: var(--sp-8);
    margin: 0;
}

.kf-sum__row {
    display: grid;
    grid-template-columns: minmax(0, 11rem) minmax(0, 1fr) auto;
    gap: var(--sp-4) var(--sp-16);
    align-items: baseline;
}

.kf-sum__row dt {
    color: var(--c-ink-2);
    font-size: var(--fs-small);
    font-weight: 500;
}

.kf-sum__row dd {
    margin: 0;
    min-width: 0;
}

.kf-sum__price {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.kf-sum__total {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--sp-8) var(--sp-24);
    margin: 0;
    padding-top: var(--sp-12);
    border-top: 1px solid var(--c-line);
    font-variant-numeric: tabular-nums;
}

@media (max-width: 599px) {
    .kf-sum__row {
        grid-template-columns: minmax(0, 1fr) auto;
    }

    .kf-sum__row dt {
        grid-column: 1 / -1;
    }
}

.kf-empty {
    margin: 0;
    padding: var(--sp-16);
    border-radius: var(--r-control);
    background: var(--c-band);
}

.kf-rules {
    display: grid;
    gap: var(--sp-4);
    max-width: calc(54 * var(--ch-text));
    margin: 0;
    font-size: var(--fs-small);
}

.kf-quote {
    margin: 0;
    color: var(--c-ink-2);
    font-size: var(--fs-small);
    line-height: var(--lh-small);
}

/* Each step's one action stays in sight, as the save bar does in the admin: on a phone the list ran 3.000 px past it. */
.kf-actions {
    position: sticky;
    bottom: 0;
    z-index: var(--z-sticky);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: var(--sp-12);
    padding-block: var(--sp-12) calc(var(--sp-12) + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--c-line);
    background: var(--c-surface);
    /* A chosen tile's border and a focus ring stand a little past the column: the bar covers them. */
    outline: var(--sp-4) solid var(--c-surface);
}

.kf-actions__left {
    margin-right: auto;
}

.kf-pick {
    color: var(--c-ink-2);
}

.kf-sum {
    display: grid;
    gap: var(--sp-4);
}

.kf-sum p {
    margin: 0;
}

.kf-basket {
    width: 100%;
    border-collapse: collapse;
}

.kf-basket th,
.kf-basket td {
    font-variant-numeric: tabular-nums;
    padding: var(--sp-12) 0;
    border-bottom: 1px solid var(--c-line);
    text-align: left;
    vertical-align: top;
}

.kf-basket th {
    font-weight: 400;
}

.kf-basket__cell {
    display: grid;
    gap: var(--sp-4);
    overflow-wrap: anywhere;
}

.kf-basket td {
    padding-left: var(--sp-16);
    text-align: right;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.kf-basket__label {
    font-weight: 600;
}

.kf-basket tfoot th,
.kf-basket tfoot td {
    border-bottom: 0;
    font-size: var(--fs-h4);
    font-weight: 700;
}

@media (max-width: 599px) {
    /* On a phone the way to another finish takes the line under the rim. */
    .kf-rim {
        grid-template-columns: 64px minmax(0, 1fr);
    }

    .kf-rim__other {
        grid-column: 1 / -1;
    }

    .kf-filter__label {
        min-width: 100%;
    }

    .kf-swatch {
        flex: 1 1 100%;
    }

    /* The chosen tyre on its own line above the two buttons. */
    .kf-pick {
        order: -1;
        flex-basis: 100%;
    }

    .kf-actions .btn--primary {
        flex: 1;
    }

    .kf-filters__toggle {
        display: inline-flex;
        align-self: flex-start;
    }

    .kf-filters__groups:not(.kf-filters--open) {
        display: none;
    }
}
</style>

<style>
/* What a keyboard reaches never ends up behind the step's bar. Not scoped: the page scrolls, not the flow. */
html:has(.kf) {
    scroll-padding-bottom: var(--sp-128);
}
</style>
