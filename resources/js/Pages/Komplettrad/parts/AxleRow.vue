<script setup lang="ts">
/**
 * One row of the Komplettrad's tyre step (the client's lists: Storefront 2.1 item 4, D-532): an axle of the combination chosen, or
 * all four wheels alike — its tyres side by side in a row that scrolls sideways, a radio group of its own. The server sends a page
 * at a time; „Weitere Reifen“ at the row's end asks for the next. The tyre chosen stays in the row wherever it stands in the list.
 * A rear tyre that does not go with the front one chosen is shown, greyed out, with the difference in a few words — the server's
 * key decides (MixedPair::matchKey), never this row.
 */

import { computed, onMounted, ref } from 'vue'
import Icon from '../../../Components/Ui/Icon.vue'
import type { ImageManifest } from '../../../Components/Ui/Picture.vue'
import type { StepRowProp, StepTyreProp } from '../../../types/pages'
import { goesWith, stepCard, type TyreCardView } from '../komplettradFlow'
import TyreCard from './TyreCard.vue'

import { useShopText } from '../../../composables/useShopText'
import TEXTS_KOMPLETTRAD from '../../../../texts/shop/komplettrad.json'

const tx = useShopText(TEXTS_KOMPLETTRAD)
const props = withDefaults(
    defineProps<{
        row: StepRowProp
        photos: Record<string, ImageManifest[]>
        pageSize: number
        /** The front tyre chosen, for a rear row: what does not go with it is greyed out. */
        partner?: StepTyreProp | null
        loading?: boolean
        papersExempt?: boolean
    }>(),
    { partner: null, loading: false, papersExempt: false },
)

const emit = defineEmits<{ choose: [tyre: StepTyreProp]; more: []; details: [card: TyreCardView, tyre: StepTyreProp, blocked: boolean] }>()

const headingId = computed(() => `kf-axle-${props.row.axle}-h`)
/* The tyre chosen first where the page holds it not: in sight, and the group keeps its checked radio. */
const tyres = computed<StepTyreProp[]>(() => {
    const chosen = props.row.chosen

    return chosen === null || props.row.tyres.some((tyre) => tyre.id === chosen.id) ? props.row.tyres : [chosen, ...props.row.tyres]
})
const cards = computed(() => tyres.value.map((tyre) => ({ tyre, card: stepCard(tyre, props.row, props.photos), fit: goesWith(props.partner, tyre) })))
const left = computed(() => Math.max(0, props.row.total - props.row.tyres.length))
const countLine = computed(() => {
    const { total, offered } = props.row

    if (total === offered) {
        return total === 1 ? '1 Reifen' : `${total} Reifen`
    }

    return `${total} von ${offered} Reifen passen zu deinen Filtern`
})

/* Sideways by a view's width, for a mouse; a finger and the keyboard scroll the row themselves. */
const track = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(true)

function measure(): void {
    const el = track.value

    if (el !== null) {
        atStart.value = el.scrollLeft <= 1
        atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    }
}

function page(direction: 1 | -1): void {
    const el = track.value
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

    el?.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: still ? 'auto' : 'smooth' })
}

onMounted(measure)
</script>

<template>
    <section class="ar" :aria-labelledby="headingId" :data-axle-row="row.axle">
        <header class="ar__head">
            <h3 :id="headingId" class="ar__title">
                <!-- The space in the text, not in the margin: a reader says „Vorderachse 225/35 R19“, never one word. -->
                {{ row.title }}<template v-if="row.size">{{ ' ' }}<span class="ar__size data" translate="no">{{ row.size }}</span></template>
            </h3>
            <p class="ar__count">{{ countLine }}</p>
            <div v-if="!(atStart && atEnd)" class="ar__nav">
                <button class="btn btn--ghost ar__step" type="button" :disabled="atStart" :aria-controls="`kf-axle-${row.axle}`" @click="page(-1)">
                    <Icon name="chevron-left" :size="20" /><span class="visually-hidden">{{ tx('komplettrad.vorherige-reifen') }}</span>
                </button>
                <button class="btn btn--ghost ar__step" type="button" :disabled="atEnd" :aria-controls="`kf-axle-${row.axle}`" @click="page(1)">
                    <Icon name="chevron-right" :size="20" /><span class="visually-hidden">{{ tx('komplettrad.naechste-reifen') }}</span>
                </button>
            </div>
        </header>

        <div
            v-if="cards.length > 0"
            :id="`kf-axle-${row.axle}`"
            ref="track"
            class="ar__track"
            role="radiogroup"
            :aria-labelledby="headingId"
            :aria-busy="loading ? 'true' : undefined"
            @scroll.passive="measure"
        >
            <TyreCard
                v-for="item in cards"
                :key="item.card.key"
                :card="item.card"
                :group="`kf-tyre-${row.axle}`"
                :chosen="row.chosen?.id === item.tyre.id"
                :blocked="item.fit.ok ? null : item.fit.reason"
                :papers-exempt="papersExempt"
                @choose="emit('choose', item.tyre)"
                @details="emit('details', item.card, item.tyre, !item.fit.ok)"
            />
            <div v-if="left > 0" class="ar__more">
                <button class="btn btn--secondary" type="button" :aria-busy="loading ? 'true' : undefined" :disabled="loading" @click="emit('more')">
                    Weitere {{ Math.min(pageSize, left) }} Reifen <span class="visually-hidden">{{ tx('komplettrad.fuer-die-achse', { achse: row.title }) }}</span>
                </button>
                <span class="ar__left">{{ tx('komplettrad.noch-anzahl', { anzahl: left }) }}</span>
            </div>
        </div>
        <p v-else class="ar__empty">{{ tx('komplettrad.fuer-diese-achse-passt-kein') }}</p>
    </section>
</template>

<style scoped>
.ar {
    display: grid;
    gap: var(--sp-12);
    min-width: 0;
}

.ar__head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--sp-4) var(--sp-16);
}

.ar__title {
    margin: 0;
    font-size: var(--fs-h4);
    line-height: var(--lh-body);
    font-weight: 600;
}

.ar__size {
    color: var(--c-ink-2);
    font-weight: 600;
    white-space: nowrap;
}

.ar__count {
    margin: 0;
    color: var(--c-ink-2);
    font-size: var(--fs-small);
    line-height: var(--lh-small);
}

.ar__nav {
    display: none;
    gap: var(--sp-4);
    margin-left: auto;
}

@media (hover: hover) and (pointer: fine) {
    .ar__nav {
        display: flex;
    }
}

.ar__step {
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    justify-content: center;
}

/* The row scrolls sideways (the client's lists: Storefront 2.1 item 4): a tile and a bit of the next on a phone, four on a desktop. */
.ar__track {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(240px, 280px);
    gap: var(--gutter);
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    padding: var(--sp-4) var(--sp-4) var(--sp-12);
    margin: calc(-1 * var(--sp-4));
}

.ar__track > * {
    scroll-snap-align: start;
}

@media (max-width: 599px) {
    .ar__track {
        grid-auto-columns: 78%;
    }
}

.ar__more {
    display: grid;
    align-content: center;
    justify-items: start;
    gap: var(--sp-8);
    padding: var(--sp-16);
    border: 1px dashed var(--c-line);
    border-radius: var(--r-tile);
}

.ar__left {
    color: var(--c-ink-2);
    font-size: var(--fs-small);
}

.ar__empty {
    margin: 0;
    color: var(--c-ink-2);
}
</style>
