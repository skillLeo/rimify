<script setup lang="ts">
/**
 * H2 — the vehicle selector in the hero panel (desktop document, ≥ 768).
 *
 * Without a vehicle: the shop's one vehicle selector (`VehicleSelector`) — the client's list „Storefront 2.1“, #15:
 * „make the car selection tool in the homepage the same as the one on /felgen-suchen“ (D-531). The same Marke › Modell ›
 * Form › Typ › Name, the same search, the same key numbers and scan; as tabs, in a box exactly as tall as this panel
 * always was, because the photograph stage beside it takes its height from this column (PROTECTED.md P1). A car chosen
 * comes back here.
 *
 * With a vehicle: the panel names it, counts the wheels that carry a Gutachten for it (F1 — the live count, PROTECTED.md
 * P8) and leads to the listing.
 */

import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, onMounted, watch } from 'vue'
import Skeleton from '../Ui/Skeleton.vue'
import VehicleSelector from '../Vehicle/VehicleSelector.vue'
import { useFitmentCount } from '../../composables/useFitmentCount'
import { passendeAnzeigen } from '../../format'
import { ZERO_LABEL, zeroSentence } from '../../lib/zeroState'
import { formatNumber } from '../../lib/num'
import type { HomeSelector } from '../../types/pages'
import type { SharedProps } from '../../types/rimify'

import { useShopText } from '../../composables/useShopText'
import TEXTS_STARTSEITE from '../../../texts/shop/startseite.json'

const tx = useShopText(TEXTS_STARTSEITE)
const props = defineProps<{
    selector: HomeSelector
}>()

const page = usePage<SharedProps>()
const vehicle = computed(() => page.props.vehicle)
const garage = computed(() => (page.props.garage ?? []).filter((g) => g.id !== vehicle.value?.id))

/* ── The live count (F1, PROTECTED.md P8) ────────────────────────────────────── */

const count = useFitmentCount()

watch(
    () => vehicle.value?.id ?? null,
    (id) => {
        if (id === null) {
            count.clear()
        } else {
            count.run({ fahrzeug: id })
        }
    },
)

onMounted(() => {
    if (vehicle.value) {
        count.run({ fahrzeug: vehicle.value.id })
    }
})

const counted = computed(() => {
    const result = count.result.value

    return result !== null && result.vehicle !== null ? result : null
})

/* ── A car from the garage, and the car taken away ───────────────────────────── */

const choice = useForm({ fahrzeug: 0 })
const pending = computed(() => choice.processing)

function choose(vehicleId: number): void {
    choice.fahrzeug = vehicleId
    choice.post('/fahrzeug', { preserveScroll: true })
}

function remove(): void {
    router.delete('/fahrzeug', { preserveScroll: true })
}
</script>

<template>
    <!-- With a vehicle: the panel names it and leads on. No selector fields. -->
    <div v-if="vehicle" class="sel sel--vehicle">
        <p class="label">{{ tx('startseite.dein-fahrzeug') }}</p>
        <p class="h3 sel__vehicle">{{ vehicle.label }}</p>
        <!-- Feld K first where it is what tells the car apart; the unknown build window then says nothing. -->
        <p class="small num muted">{{ vehicle.approval ?? `${vehicle.keyNumbers} · ${vehicle.buildWindow}` }}</p>

        <p class="small num muted sel__count" aria-live="polite">
            <Skeleton v-if="count.loading.value" width="60%" height="var(--lh-small)" />
            <template v-else-if="count.failed.value">{{ tx('startseite.die-anzahl-laesst-sich-gerade') }}</template>
            <template v-else-if="counted && counted.count > 0">
                <strong class="sel__n">{{ formatNumber(counted.count) }}</strong> {{ counted.count === 1 ? 'Felge' : 'Felgen' }} mit Gutachten für {{ vehicle.label }}
            </template>
            <!-- Zero is a state, not a gap: the sentence here, the 0 on the button (the brief of 05.10.2026, §2). -->
            <template v-else-if="counted">{{ zeroSentence(counted.shopEmpty === true) }}</template>
        </p>

        <Link href="/felgen" class="btn btn--primary btn--lg btn--block sel__go" prefetch>
            {{ counted && counted.count > 0 ? passendeAnzeigen(counted.count) : counted ? ZERO_LABEL : 'Passende Felgen anzeigen' }}
        </Link>

        <div class="sel__vehicle-links">
            <Link href="/felgen-suchen" class="link">{{ tx('startseite.fahrzeug-aendern') }}</Link>
            <button class="link" type="button" @click="remove">{{ tx('startseite.fahrzeug-entfernen') }}</button>
        </div>

        <div v-if="garage.length" class="sel__garage">
            <p class="label">{{ tx('startseite.zuletzt-gewaehlt') }}</p>
            <div class="chip-row">
                <button v-for="g in garage" :key="g.id" class="chip" type="button" :disabled="pending" :aria-label="g.range ? `${g.label} · ${g.range}` : g.label" @click="choose(g.id)">
                    {{ g.short }}<span v-if="g.range" class="sel__chip-range num"> · {{ g.range }}</span>
                </button>
            </div>
        </div>
    </div>

    <!-- Without one: the shop's vehicle selector, as on /felgen-suchen (#15); a drill step reloads the selector alone. -->
    <div v-else class="sel sel--pick">
        <VehicleSelector
            class="sel__selector"
            layout="tabs"
            :makes="props.selector.makes"
            :models="props.selector.models ?? []"
            :variants="props.selector.variants ?? []"
            :selected-make="props.selector.selectedMake ?? null"
            :selected-model="props.selector.selectedModel ?? null"
            base-path="/"
            return-to="/"
            :reload-only="['selector']"
            :heading-level="2"
        />

        <div v-if="garage.length" class="sel__garage">
            <p class="label">{{ tx('startseite.zuletzt-gewaehlt') }}</p>
            <div class="chip-row">
                <button v-for="g in garage" :key="g.id" class="chip" type="button" :disabled="pending" :aria-label="g.range ? `${g.label} · ${g.range}` : g.label" @click="choose(g.id)">
                    {{ g.short }}<span v-if="g.range" class="sel__chip-range num"> · {{ g.range }}</span>
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.sel {
    container-type: inline-size;
    container-name: sel;
    padding: var(--sp-24);
    border-radius: var(--r-tile);
    background: var(--c-surface);
    box-shadow: var(--e-2);
}

/*
 * Without a vehicle: at least as tall as the panel always was (368 px — the three tabs over their fields); the photograph
 * stage beside it stretches to this column (PROTECTED.md P1). It grows only where the list would show fewer than three and
 * a half rows (D-544) — beside the „Zuletzt gewählt“ chips; the selector takes what the garage leaves, its list scrolls inside.
 */
.sel--pick {
    display: flex;
    flex-direction: column;
    min-height: 23rem;
}

.sel__selector {
    flex: 1 1 auto;
    min-height: 0;
}

.sel__count {
    display: block;
    min-height: var(--lh-small);
    margin-top: var(--sp-12);
}

.sel__n {
    color: var(--c-ink);
    font-weight: 600;
}

.sel__go {
    margin-top: var(--sp-16);
}

.sel__garage {
    display: grid;
    flex: none;
    gap: var(--sp-8);
    margin-top: var(--sp-16);
}

/* Feld K's range beside the name, quieter: what tells two halves of one car apart. */
/* Quieter than the name, never darker (a disabled chip's name is --c-ink-3), and never broken inside. */
.sel__chip-range {
    color: var(--c-ink-2);
    font-weight: 400;
    white-space: nowrap;
}

.chip:disabled .sel__chip-range,
.chip[aria-pressed='true'] .sel__chip-range {
    color: inherit;
}

/* Name and range on two lines where the row is narrow, never squeezed into each other. */
.chip:has(.sel__chip-range) {
    flex-wrap: wrap;
    justify-content: flex-start;
    row-gap: 0;
    column-gap: var(--sp-4);
    padding-block: var(--sp-4);
    text-align: start;
}

/* With a vehicle */
.sel--vehicle {
    display: grid;
    gap: var(--sp-8);
}

.sel__vehicle {
    margin: 0;
}

.sel--vehicle .sel__count {
    margin-top: var(--sp-4);
}

.sel--vehicle .sel__go {
    margin-top: var(--sp-8);
}

.sel__vehicle-links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-16);
    margin-top: var(--sp-4);
}
</style>
