<script setup lang="ts">
/**
 * The product card, v2 (docs/design/sections/home-overhaul.md §1): one card everywhere a wheel is
 * listed. It shows the wheel as an object, names it, prices it per wheel with its legal line,
 * states the verdict when a vehicle is known, and offers one action — *Details ansehen*, the
 * card's only link, stretched over the whole card. The compare checkbox sits after it in the DOM,
 * above the stretched link, so a keyboard reaches the CTA and then the checkbox.
 *
 * With a vehicle chosen, the engine's verdict sits in the image corner, and a `CONDITIONAL`
 * verdict brings its Auflagen with it as sentences (R-15) — or, where they are a Gutachten's
 * paragraphs, their count and the way to their wording (D-197). Without a vehicle, no compatibility
 * claim is made at all. A size no document permits on the car is greyed and named as such for
 * assistive technology — never struck.
 *
 * The cut-out comes from the catalogue. When there is none, or it fails to load, the flat
 * technical drawing stands in without a caption — never a stock photo, never a drawing dressed
 * as one — and the card says so in `data-fallback` for the page gate that counts them.
 */

import { Link, usePage } from '@inertiajs/vue3'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Picture from './Picture.vue'
import ValueText from './ValueText.vue'
import VerdictBadge from './VerdictBadge.vue'
import WheelOutline from './WheelOutline.vue'
import { toast } from '../Chrome/toast'
import { CARD_ROOM, countedDe, fitsWhole } from '../../fitment/auflagen'
import { NNBSP, zoll } from '../../format'
import { usePriceTerms } from '../../composables/usePriceTerms'
import { contactHref } from '../../lib/contact'
import { formatMoney } from '../../lib/num'
import { COMPARE_CAP_TEXT, useCompare, type CompareEntry } from '../../stores/compare'
import { compareKeyOf, type ProductCardProp, type VehicleProp, type VerdictStatus } from '../../types/rimify'

import { useShopText } from '../../composables/useShopText'
import TEXTS_LISTE from '../../../texts/shop/liste.json'

const tx = useShopText(TEXTS_LISTE)
const terms = usePriceTerms()

const props = withDefaults(
    defineProps<{
        card: ProductCardProp
        vehicle?: VehicleProp | null
        /** The first tile of a page: its photograph may be the page's largest paint, and asks for the first bytes. */
        eager?: boolean
        /** A tile on the first screen: its photograph is loaded at once, never lazily. Every other tile loads lazily. */
        prompt?: boolean
        /** Render the compare control. The card then reads and writes the compare store. */
        compare?: boolean
        /** How wide the tile is at each width, for `srcset`; the listing passes its own grid. */
        sizes?: string
    }>(),
    {
        vehicle: null,
        eager: false,
        prompt: false,
        compare: false,
        sizes: '(min-width: 1280px) 306px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 62vw',
    }
)

/* The product page opens on this card's finish and on the size its verdict is about (M-6): one wheel, one answer, one click apart. */
const href = computed(() => {
    const size = props.card.fitment?.openOn ?? null

    // A rim the car may have only front and rear different is offered only as Kompletträder (D-529).
    return `/felgen/${props.card.slug}?ausfuehrung=${props.card.finishId}${size === null ? '' : `&groesse=${size}`}${props.card.fitment?.onlyAsSet ? '&modus=komplettrad' : ''}`
})
const fullName = computed(() => `${props.card.brandName} ${props.card.modelName} ${props.card.finishName}`)

/*
 * Not available in any size (his admin item 7, D-350): „Anfrage“ takes the button's place and opens the contact form with
 * the rim and its sizes as the subject. The card still opens the product page anywhere else — its name carries the
 * stretched link then.
 */
const page = usePage()
const enquiryHref = computed(() => (props.card.inStock || !props.card.enquiry ? null : contactHref({ subject: props.card.enquiry, from: page.url })))

/* ── Image ──────────────────────────────────────────────────────────────────── */

const failed = ref(false)
watch(
    () => props.card.image,
    () => {
        failed.value = false
    }
)
const photo = computed(() => (props.card.image && !failed.value ? props.card.image : null))
const alt = computed(() => photo.value?.alt ?? `${props.card.brandName} ${props.card.modelName} in ${props.card.finishName}, Ansicht von vorn`)
/*
 * A second studio angle, when the finish has one, comes in on hover — decoration: the front view carries the alt text.
 * Never with the page: there every tile's second picture was requested beside the ones a visitor sees (finding 110). Once the
 * page is idle and the tile in view, on a screen with a mouse, it is fetched at low priority and decoded, so the first hover
 * finds it ready (D-530, the client's Storefront 2.1 item 14: it flickered once after every reload). Until it is decoded the
 * front view stays: no empty frame, no blurred placeholder. A finger never asks.
 */
const armed = ref(false)
const altReady = ref(false)
const altFailed = ref(false)
const hoverView = computed(() => (armed.value && !altFailed.value ? (photo.value?.views?.[0] ?? null) : null))
const tileRoot = ref<HTMLElement | null>(null)
let watcher: IntersectionObserver | null = null
// Another colour's second angle is decoded anew before it shows.
watch(
    () => photo.value?.views?.[0]?.name,
    () => {
        altReady.value = false
        altFailed.value = false
    }
)
let idle: number | null = null

function onPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
        armed.value = true
    }
}

onMounted(() => {
    const mouse = typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

    if (!mouse || !photo.value?.views?.length || tileRoot.value === null || typeof IntersectionObserver !== 'function') {
        return
    }

    watcher = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
            return
        }

        watcher?.disconnect()
        const arm = (): void => {
            armed.value = true
        }
        idle = typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(arm, { timeout: 3000 }) : window.setTimeout(arm, 1500)
    }, { rootMargin: '200px' })
    watcher.observe(tileRoot.value)
})

onBeforeUnmount(() => {
    watcher?.disconnect()

    if (idle !== null) {
        if (typeof window.cancelIdleCallback === 'function') {
            window.cancelIdleCallback(idle)
        } else {
            window.clearTimeout(idle)
        }
    }
})

/* The second angle is shown only once decoded; a file of its own that fails takes nothing with it — the front view stays. */
function onMediaLoad(event: Event): void {
    const img = event.target

    if (!(img instanceof HTMLImageElement) || img.closest('.tile__media--alt') === null) {
        return
    }

    const done = (): void => {
        altReady.value = true
    }

    if (typeof img.decode === 'function') {
        img.decode().then(done, done)
    } else {
        done()
    }
}

function onMediaError(event: Event): void {
    if ((event.target as HTMLElement).closest?.('.tile__media--alt')) {
        altFailed.value = true

        return
    }

    failed.value = true
}

/* ── Verdict ────────────────────────────────────────────────────────────────── */

const verdict = computed<{ status: VerdictStatus; conditions: string[]; vary: boolean; notesOnly: boolean; tyresOpen: string | null; hint: 'green' | 'yellow' | 'red' } | null>(() => {
    if (props.vehicle === null || props.card.fitment === null) {
        return null
    }

    const { status = 'PERMITTED', requiresEntry, conditions = [], conditionsVary = false, notesOnly = false, tyresOpen = false, wheelConditional = false } = props.card.fitment
    const effective: VerdictStatus = status === 'PERMITTED' && requiresEntry ? 'CONDITIONAL' : status
    // Every Auflage of every size a Hinweis (#23, D-104, the server's): „Freigegeben“, and one quiet line, not a list.
    const notes = effective === 'CONDITIONAL' && notesOnly && !requiresEntry

    // Only what holds for every size of this wheel: which size the customer fits is decided on the product page.
    return {
        status: effective,
        conditions: effective === 'CONDITIONAL' && !notes ? conditions : [],
        vary: effective === 'CONDITIONAL' && !notes && conditionsVary,
        notesOnly: notes,
        hint: props.card.fitment.hint ?? 'yellow',
        // The wheel approved, its tyres not yet confirmed (finding 103, D-286): the badge stays the plain state — a corner
        // has no room for both halves, and a longer one ran off a phone's tile —, the line under the price says which is
        // which, in the panel's words, and its sizes are never „keine Freigabe“.
        tyresOpen: effective === 'UNKNOWN' && tyresOpen
            ? `${wheelConditional ? 'Felge freigegeben mit Auflagen' : 'Felge freigegeben'}, Reifen noch nicht bestätigt – was fehlt, steht auf der Produktseite.`
            : null,
    }
})

/*
 * The Auflagen in full while they are a line or two; counted where a real Gutachten's paragraphs would make the card
 * taller than the screen (fitment/auflagen.ts, D-197) — the wording then stands on the product page, one press away.
 */
const conditionsWhole = computed(() => fitsWhole(verdict.value?.conditions ?? [], CARD_ROOM))
const conditionsCounted = computed(() => `${countedDe(verdict.value?.conditions.length ?? 0)} – im Wortlaut auf der Produktseite.`)

/* ── Sizes ──────────────────────────────────────────────────────────────────── */

/** With a vehicle and the server's subset, each size knows whether a document permits it. */
const sizedByVehicle = computed(() => props.vehicle !== null && Array.isArray(props.card.diametersFitting))
const sizeList = computed(() => {
    const fitting = new Set(props.card.diametersFitting ?? [])

    return props.card.diameters.map((label) => ({ label, none: sizedByVehicle.value && !fitting.has(label) }))
})
const sizesPlain = computed(() => (props.card.diameters.length ? zoll(props.card.diameters) : ''))
/* The versions behind „ab …“ (the rework §8), said where there is more than one: for one, the price says it all. */
const versionsText = computed(() => ((props.card.versionCount ?? 0) > 1 ? `${props.card.versionCount}\u00A0Ausführungen` : ''))

/* A per-wheel price: the catalogue prices a set of four, the tile says what one costs. */
const perWheel = computed(() => formatMoney(props.card.fromPriceCents))

/* ── Compare ────────────────────────────────────────────────────────────────── */

const store = props.compare ? useCompare() : null
const key = computed(() => compareKeyOf(props.card))
const inCompare = computed(() => store?.has(key.value) ?? false)
/** At the cap and not ticked: the input is disabled and the label explains through the toast. */
const capped = computed(() => (store?.isFull ?? false) && !inCompare.value)

function entry(): CompareEntry {
    return {
        modelId: props.card.modelId,
        finishId: props.card.finishId,
        slug: props.card.slug,
        brandName: props.card.brandName,
        modelName: props.card.modelName,
        finishName: props.card.finishName,
        image: props.card.image,
        fromPriceCents: props.card.fromPriceCents,
    }
}

function onCompareChange(event: Event): void {
    const input = event.target as HTMLInputElement

    if (store === null) {
        return
    }

    if (!input.checked) {
        // Unticking is silent: the tray is the feedback.
        store.remove(key.value)

        return
    }

    const result = store.add(entry())

    if (result === 'added') {
        const k = key.value
        toast.show({
            text: `${props.card.brandName} ${props.card.modelName} zum Vergleich hinzugefügt.`,
            action: { label: 'Rückgängig', run: () => store.remove(k) },
        })
    } else if (result === 'full') {
        input.checked = false
        toast.show({ text: COMPARE_CAP_TEXT, icon: 'info' })
    }
}

/** A disabled input fires nothing; the label still tells why. */
function onCompareLabelClick(event: MouseEvent): void {
    if (capped.value) {
        event.preventDefault()
        toast.show({ text: COMPARE_CAP_TEXT, icon: 'info' })
    }
}
</script>

<template>
    <article ref="tileRoot" class="tile" :data-demo="card.isDemo ? 'true' : undefined" :data-fallback="photo ? undefined : 'true'" @pointerenter="onPointerEnter">
        <div class="tile__media" @error.capture="onMediaError" @load.capture="onMediaLoad">
            <Picture v-if="photo" :image="photo" :alt="alt" :sizes="sizes" :eager="eager" :prompt="prompt" class="tile__picture" />
            <!-- Until the cut-out exists the drawing stands alone; a caption would make the
                 missing photograph the tile's message. -->
            <WheelOutline v-else :spokes="card.art.spokes" size="60%" />
            <!-- After the v-if/v-else pair, never between: there it would take the v-else. -->
            <Picture v-if="hoverView" :key="hoverView.name" :image="hoverView" alt="" :sizes="sizes" soon class="tile__picture tile__media--alt" :class="{ 'tile__media--ready': altReady }" aria-hidden="true" />

            <VerdictBadge v-if="verdict" :status="verdict.status" :notes-only="verdict.notesOnly" :hint="verdict.hint" class="tile__badge" />
        </div>

        <!-- Names and sizes are never translated: a page translator turns a brand into a word and
             "19 Zoll" into "19 Customs". The sentence for assistive technology stays German, so it
             opts back in. -->
        <span class="tile__brand" translate="no">{{ card.brandName }}</span>
        <h3 class="tile__title">
            <Link v-if="enquiryHref" :href="href" class="tile__name tile__name--link" translate="no" :aria-label="`${fullName}: Details ansehen`" prefetch>{{ card.modelName }}</Link>
            <span v-else class="tile__name" translate="no">{{ card.modelName }}</span>
        </h3>
        <!-- Stars typed in the admin, under the name with the shop's sentence beside them (#19, D-345) — never without it,
             never a buyer's review. One line in the source, so the spaces between the parts stay. -->
        <p v-if="card.statedRating" class="tile__stars" data-stated-rating><span class="tile__stars-glyph" aria-hidden="true">★</span> <span class="num">{{ card.statedRating.label }}</span><span class="tile__stars-note">{{ ' – ' + card.statedRating.disclosure }}</span></p>
        <span class="tile__meta">
            <span class="tile__finish" translate="no">{{ card.finishName }}</span>
            <span v-if="card.diameters.length" class="tile__sep" aria-hidden="true"> · </span>
            <span v-if="sizedByVehicle && card.diameters.length" class="tile__sizes num" translate="no"><template v-for="(size, i) in sizeList" :key="size.label">{{ i > 0 ? ' · ' : '' }}<span :class="{ 'tile__size--none': size.none }">{{ size.label }}<span v-if="size.none" class="visually-hidden" translate="yes"> (für dein Fahrzeug nicht bestätigt)</span></span></template>{{ NNBSP }}Zoll<span v-if="versionsText" class="tile__versions" translate="yes"><span class="tile__versions-sep"> · </span>{{ versionsText }}</span></span>
            <span v-else-if="sizesPlain" class="tile__sizes num" translate="no">{{ sizesPlain }}<span v-if="versionsText" class="tile__versions" translate="yes"><span class="tile__versions-sep"> · </span>{{ versionsText }}</span></span>
        </span>

        <p v-if="card.fitment?.onlyAsSet" class="tile__set" data-only-set>{{ tx('liste.nur-als-komplettraeder-vorne-und') }}</p>
        <!-- The set is the only thing on sale here: its price, never one rim's. -->
        <p v-if="card.fitment?.setPrice" class="tile__price"><template v-if="card.fitment.setPriceFrom">ab </template><ValueText :text="card.fitment.setPrice" whole /> <small>{{ tx('liste.fuer-4-felgen') }}</small></p>
        <p v-else class="tile__price">ab <ValueText :text="perWheel" whole /> <small>{{ tx('liste.pro-felge') }}</small></p>
        <span class="tile__legal">{{ terms.note }}</span>

        <template v-if="verdict && verdict.conditions.length">
            <ul v-if="conditionsWhole" class="tile__conditions">
                <li v-for="condition in verdict.conditions" :key="condition">{{ condition }}</li>
            </ul>
            <p v-else class="tile__vary" data-conditions="counted">{{ conditionsCounted }}</p>
        </template>
        <!-- Never one blended list: what depends on the size is said per size on the product page. -->
        <p v-if="verdict && verdict.vary" class="tile__vary">Weitere Auflagen je nach Größe – auf der Produktseite.</p>
        <p v-if="verdict && verdict.notesOnly" class="tile__vary">Mit Hinweisen aus dem Gutachten – auf der Produktseite.</p>
        <p v-if="verdict && verdict.tyresOpen" class="tile__vary" data-tyres="open">{{ verdict.tyresOpen }}</p>

        <span v-if="!card.inStock" class="stock stock--out">{{ tx('liste.nicht-verfuegbar') }}</span>

        <div class="tile__actions">
            <Link v-if="enquiryHref" :href="enquiryHref" class="tile__enquiry btn btn--primary btn--sm" :aria-label="`${fullName}: Anfrage zur Verfügbarkeit`">{{ tx('liste.anfrage') }}</Link>
            <Link v-else :href="href" class="tile__cta btn btn--primary btn--sm" :aria-label="`${fullName}: Details ansehen`" prefetch>{{ tx('liste.details-ansehen') }}</Link>

            <label v-if="compare" class="tile__compare" :class="{ 'tile__compare--full': capped }" @click="onCompareLabelClick">
                <input
                    type="checkbox"
                    class="tile__compare-input"
                    name="vergleich"
                    :value="key"
                    :checked="inCompare"
                    :disabled="capped"
                    :aria-label="`${fullName} vergleichen`"
                    @change="onCompareChange"
                >
                {{ tx('liste.vergleichen') + ' ' }}</label>
        </div>
    </article>
</template>

<style scoped>
.tile__title {
    font-size: inherit;
    line-height: inherit;
    font-weight: inherit;
}

/* Typed stars and their sentence: one run of text under the name, the sentence quieter than the figures. */
.tile__stars {
    margin: var(--sp-4) 0 0;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    color: var(--ink2);
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
}

.tile__stars-glyph {
    color: var(--warn);
}

.tile__stars-note {
    font-size: var(--fs-micro);
    line-height: var(--lh-micro);
}

/* Not available (D-350): the name is the card's link, stretched over it as the CTA is on every other card … */
.tile__name--link {
    color: inherit;
    text-decoration: none;
}

.tile__name--link::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: var(--z-base);
}

/* … and „Anfrage“ stands above the stretch, its own control, as the compare box does. */
.tile__enquiry {
    position: relative;
    z-index: var(--z-raised);
    min-height: 36px;
    padding-inline: var(--sp-12);
}

.tile__vary {
    margin-top: var(--sp-4);
    font-size: var(--fs-small);
    color: var(--ink2);
}

.tile__conditions {
    margin-top: var(--sp-4);
    padding-left: var(--sp-16);
    list-style: disc;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    color: var(--c-ink-2);
}
</style>
