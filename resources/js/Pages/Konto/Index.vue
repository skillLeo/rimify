<script setup lang="ts">
/**
 * Mein Konto: every order placed under the account's address, newest first, each opening its confirmation page with
 * the frozen verdicts and the invoice. Abmelden, and Konto löschen — the orders stay, as the law asks.
 */

import { Head, Link, router } from '@inertiajs/vue3'
import { ref } from 'vue'
import AppLayout from '../../Layouts/AppLayout.vue'

import { useShopText } from '../../composables/useShopText'
import TEXTS_KONTO from '../../../texts/shop/konto.json'

const tx = useShopText(TEXTS_KONTO)
defineOptions({ layout: AppLayout, inheritAttrs: false })

withDefaults(
    defineProps<{
        email: string
        orders: { number: string; href: string; placedAt: string | null; status: string; total: string; vehicle: string | null }[]
        /** Whether the shop issues its own invoices (D-348); absent in older fixtures: on. */
        ownInvoices?: boolean
    }>(),
    { ownInvoices: true }
)

const confirmDelete = ref(false)
/** A request on its way: the buttons wait, and a second press does nothing. */
const busy = ref(false)

function send(method: 'post' | 'delete', url: string): void {
    if (busy.value) {
        return
    }

    busy.value = true
    const onFinish = (): void => {
        busy.value = false
    }

    if (method === 'delete') {
        router.delete(url, { onFinish })
    } else {
        router.post(url, {}, { onFinish })
    }
}
</script>

<template>
    <Head :title="tx('konto.mein-konto')" />

    <section class="section--tight">
        <div class="container">
            <div class="konto">
                <h1 class="h1">{{ tx('konto.mein-konto') }}</h1>
                <p class="konto__lead">{{ tx('konto.angemeldet-als-email', { email }) }}</p>

                <h2 class="h3 konto__title">{{ tx('konto.deine-bestellungen') }}</h2>
                <ul v-if="orders.length" class="konto__orders">
                    <li v-for="order in orders" :key="order.number">
                        <Link :href="order.href" class="konto__order">
                            <span class="konto__number num">{{ order.number }}</span>
                            <span class="konto__meta">{{ order.placedAt }} · {{ order.status }}<template v-if="order.vehicle"> · {{ order.vehicle }}</template></span>
                            <span class="konto__total num">{{ order.total }}</span>
                        </Link>
                    </li>
                </ul>
                <p v-else class="konto__lead">{{ tx('konto.mit-dieser-e-mail-adresse-hast-du') }} <Link href="/felgen-suchen">{{ tx('konto.fahrzeug-waehlen') }}</Link> und passende Felgen finden.</p>

                <div class="konto__actions">
                    <button class="btn btn--secondary" type="button" :disabled="busy" :aria-busy="busy ? 'true' : undefined" @click="send('post', '/konto/abmelden')">{{ tx('konto.abmelden') }}</button>
                    <button v-if="!confirmDelete" class="btn btn--quiet" type="button" @click="confirmDelete = true">{{ tx('konto.konto-loeschen') }}</button>
                </div>

                <div v-if="confirmDelete" class="konto__delete" role="alert">
                    <p v-if="ownInvoices !== false">
                        {{ tx('konto.wenn-du-dein-konto-loeschst') }}
                    </p>
                    <p v-else>{{ tx('konto.wenn-du-dein-konto-loeschst-2') }}</p>
                    <div class="konto__actions">
                        <button class="btn btn--primary" type="button" :disabled="busy" :aria-busy="busy ? 'true' : undefined" @click="send('delete', '/konto')">{{ tx('konto.konto-endgueltig-loeschen') }}</button>
                        <button class="btn btn--secondary" type="button" @click="confirmDelete = false">{{ tx('konto.behalten') }}</button>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.konto {
    max-width: 72ch;
}

.konto__lead {
    margin-top: var(--sp-8);
    color: var(--c-ink-2);
}

.konto__title {
    margin-top: var(--sp-32);
}

.konto__orders {
    margin: var(--sp-12) 0 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--c-line);
}

.konto__order {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--sp-4) var(--sp-16);
    min-height: 64px;
    padding-block: var(--sp-12);
    border-bottom: 1px solid var(--c-line);
    color: var(--c-ink);
    text-decoration: none;
}

.konto__number {
    font-weight: 500;
}

.konto__meta {
    grid-column: 1;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    color: var(--c-ink-2);
}

.konto__total {
    grid-column: 2;
    grid-row: 1 / span 2;
    align-self: center;
    font-weight: 500;
}

@media (hover: hover) and (pointer: fine) {
    .konto__order:hover .konto__number {
        color: var(--c-blue);
    }
}

.konto__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-12);
    margin-top: var(--sp-32);
}

.konto__delete {
    margin-top: var(--sp-16);
    padding-top: var(--sp-16);
    border-top: 1px solid var(--c-line);
}

.konto__delete .konto__actions {
    margin-top: var(--sp-12);
}
</style>
