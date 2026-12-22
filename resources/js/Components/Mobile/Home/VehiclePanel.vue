<script setup lang="ts">
/**
 * The selector panel of the phone homepage (H2).
 *
 * Without a vehicle: the shop's one vehicle selector (`VehicleSelector`) — the client's list „Storefront 2.1“, #15:
 * „make the car selection tool in the homepage the same as the one on /felgen-suchen“ (D-531). Marke › Modell › Form ›
 * Typ › Name, the search, the key numbers and the scan with the phone's camera; as tabs in a panel of fixed height, the
 * list scrolling inside, so the homepage under it never jumps with a drill step. A car chosen comes back here.
 *
 * With a vehicle: the panel names it, says how many wheels carry a Gutachten for it (F1) and offers the listing.
 */

import { Link, router, useForm } from '@inertiajs/vue3'
import { computed } from 'vue'
import VehicleSelector from '../../Vehicle/VehicleSelector.vue'
import { decimal, passendeAnzeigen } from '../../../format'
import { ZERO_LABEL, zeroSentence } from '../../../lib/zeroState'
import { useShared } from '../../../composables/useShared'
import type { HomeSelector } from '../../../types/pages'
import type { GarageVehicle } from '../../../types/rimify'

import { useShopText } from '../../../composables/useShopText'
import TEXTS_STARTSEITE from '../../../../texts/shop/startseite.json'

const tx = useShopText(TEXTS_STARTSEITE)
const props = withDefaults(
    defineProps<{
        selector: HomeSelector
        /** F1 for the chosen vehicle (`fitmentCount.count`); null without one or while unknown. */
        total?: number | null
        /** No wheel published at all: the chosen car's 0 then says the shop is still empty (`fitmentCount.shopEmpty`). */
        shopEmpty?: boolean
        garage?: GarageVehicle[]
    }>(),
    { total: null, shopEmpty: false, garage: () => [] }
)

const shared = useShared()
const vehicle = computed(() => shared.value.vehicle)
const totalLabel = computed(() => (props.total === null ? null : decimal(props.total, 0)))

/* A car from the garage (F7): written, and the listing opens — as a chosen car does everywhere. */
const choice = useForm({ fahrzeug: 0 })

function pick(vehicleId: number): void {
    choice.fahrzeug = vehicleId
    choice.post('/fahrzeug', { preserveScroll: true })
}

function removeVehicle(): void {
    router.delete('/fahrzeug', { preserveScroll: true })
}
</script>

<template>
    <!-- With a vehicle: the panel names it and offers the listing. -->
    <div v-if="vehicle" class="vpanel vpanel--vehicle">
        <span class="label">{{ tx('startseite.dein-fahrzeug') }}</span>
        <p class="h3">{{ vehicle.label }}</p>
        <!-- Feld K first where it is what tells the car apart; the unknown build window then says nothing. -->
        <p class="small num muted">{{ vehicle.approval ?? `${vehicle.keyNumbers} · ${vehicle.buildWindow}` }}</p>
        <!-- Zero is a state, not a gap: the sentence here, the 0 on the button (the brief of 05.10.2026, §2). -->
        <p v-if="total === 0" class="small vpanel__count">{{ zeroSentence(shopEmpty) }}</p>
        <p v-else-if="totalLabel !== null" class="small num vpanel__count">
            <strong>{{ totalLabel }}</strong> {{ total === 1 ? 'Felge' : 'Felgen' }} mit Gutachten für {{ vehicle.label }}
        </p>
        <Link href="/felgen" class="btn btn--primary btn--lg btn--block vpanel__go" data-primary prefetch>
            {{ total === 0 ? ZERO_LABEL : total !== null ? passendeAnzeigen(total) : 'Passende Felgen anzeigen' }}
        </Link>
        <div class="vpanel__links">
            <Link href="/felgen-suchen" class="link">{{ tx('startseite.fahrzeug-aendern') }}</Link>
            <button class="link" type="button" @click="removeVehicle">{{ tx('startseite.fahrzeug-entfernen') }}</button>
        </div>
    </div>

    <!-- Without one: the shop's vehicle selector, as on /felgen-suchen (#15); a drill step reloads the selector alone. -->
    <div v-else class="vpanel vpanel--pick">
        <VehicleSelector
            class="vpanel__selector"
            layout="tabs"
            :makes="selector.makes"
            :models="selector.models ?? []"
            :variants="selector.variants ?? []"
            :selected-make="selector.selectedMake ?? null"
            :selected-model="selector.selectedModel ?? null"
            base-path="/"
            return-to="/"
            :reload-only="['selector']"
            :heading-level="2"
        />

        <!-- Saved vehicles (F7). -->
        <div v-if="garage.length" class="vpanel__garage">
            <span class="label">{{ tx('startseite.zuletzt-gewaehlt') }}</span>
            <div class="chip-row">
                <button
                    v-for="entry in garage"
                    :key="entry.id"
                    class="chip m-press"
                    type="button"
                    :disabled="choice.processing"
                    :aria-label="entry.range ? `${entry.label} · ${entry.range}` : entry.label"
                    @click="pick(entry.id)"
                >
                    {{ entry.short }}<span v-if="entry.range" class="vpanel__chip-range num"> · {{ entry.range }}</span>
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.vpanel {
    display: grid;
    gap: var(--sp-12);
    padding: var(--sp-16);
    border-radius: var(--r-tile);
    background: var(--c-surface);
    box-shadow: var(--e-2);
}

.vpanel--vehicle {
    gap: var(--sp-8);
}

/*
 * Without a vehicle: one height, so a drill step, a search or a change of tab never moves the homepage under the panel;
 * the list scrolls inside. Tall enough for five rows of the list at 390 px; taller only where the „Zuletzt gewählt“ chips
 * would leave the list fewer than three and a half rows (D-544).
 */
.vpanel--pick {
    display: flex;
    flex-direction: column;
    min-height: 30rem;
}

.vpanel__selector {
    flex: 1 1 auto;
    min-height: 0;
}

.vpanel__count {
    min-height: var(--lh-small);
}

.vpanel__count strong {
    color: var(--c-ink);
    font-weight: 600;
}

.vpanel__links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-8) var(--sp-24);
}

.vpanel__links .link {
    min-height: 44px;
}

.vpanel__garage {
    display: grid;
    flex: none;
    gap: var(--sp-8);
    padding-top: var(--sp-4);
}

.vpanel__chip-range {
    color: var(--c-ink-2);
    font-weight: 400;
    white-space: nowrap;
}

.chip:disabled .vpanel__chip-range,
.chip[aria-pressed='true'] .vpanel__chip-range {
    color: inherit;
}

.chip:has(.vpanel__chip-range) {
    flex-wrap: wrap;
    justify-content: flex-start;
    row-gap: 0;
    column-gap: var(--sp-4);
    padding-block: var(--sp-4);
    text-align: start;
}
</style>
