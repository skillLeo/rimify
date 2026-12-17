<script setup lang="ts">
/**
 * Where an order link leads once its twelve months are up (D-240): one sentence saying so, and the way back — the order
 * number and the address the order went to, and a fresh link goes to that same address. The answer is the same whether
 * or not the two belong together, so the page tells nobody which orders exist. Once sent, the sentence stands in the
 * form's place.
 */

import { Head, useForm } from '@inertiajs/vue3'
import { ref } from 'vue'
import AppLayout from '../../Layouts/AppLayout.vue'

import { useShopText } from '../../composables/useShopText'
import TEXTS_BESTELLUNG from '../../../texts/shop/bestellung.json'

const tx = useShopText(TEXTS_BESTELLUNG)
defineOptions({ layout: AppLayout, inheritAttrs: false })

const props = defineProps<{ number: string }>()

const form = useForm({ order_number: props.number, email: '' })
const sent = ref(false)

function submit(): void {
    // The answer comes back to this same page: kept, so the sentence takes the form's place.
    form.post('/bestellung/link', { preserveScroll: true, preserveState: true, onSuccess: () => (sent.value = true) })
}
</script>

<template>
    <Head :title="tx('bestellung.link-abgelaufen')" />

    <section class="section--tight">
        <div class="container">
            <div class="ablauf">
                <h1 class="h1">{{ tx('bestellung.dieser-link-ist-abgelaufen') }}</h1>
                <p class="ablauf__lead">{{ tx('bestellung.ein-link-zu-deiner-bestellung') }}</p>

                <p v-if="sent" class="ablauf__lead" role="status">
                    {{ tx('bestellung.wenn-bestellnummer-und-adresse-zusammeng', { email: form.email }) }}
                </p>

                <form v-else class="ablauf__form" novalidate @submit.prevent="submit">
                    <div class="form-field">
                        <label class="form-field__label" for="ablauf-nummer">{{ tx('bestellung.bestellnummer') }}</label>
                        <input id="ablauf-nummer" v-model="form.order_number" class="input" type="text" autocomplete="off" aria-describedby="ablauf-nummer-err" :aria-invalid="form.errors.order_number ? 'true' : undefined">
                        <p id="ablauf-nummer-err" class="form-field__error">{{ form.errors.order_number ?? '' }}</p>
                    </div>
                    <div class="form-field">
                        <label class="form-field__label" for="ablauf-mail">{{ tx('bestellung.e-mail-adresse-der-bestellung') }}</label>
                        <input id="ablauf-mail" v-model="form.email" class="input" type="email" inputmode="email" autocomplete="email" aria-describedby="ablauf-mail-err" :aria-invalid="form.errors.email ? 'true' : undefined">
                        <p id="ablauf-mail-err" class="form-field__error">{{ form.errors.email ?? '' }}</p>
                    </div>
                    <div>
                        <button class="btn btn--primary" type="submit" :disabled="form.processing" :aria-busy="form.processing ? 'true' : undefined">{{ tx('bestellung.neuen-link-schicken') }}</button>
                    </div>
                </form>
            </div>
        </div>
    </section>
</template>

<style scoped>
.ablauf {
    max-width: calc(54 * var(--ch-text));
}

.ablauf__lead {
    margin-top: var(--sp-8);
    color: var(--c-ink-2);
}

.ablauf__form {
    display: grid;
    gap: var(--sp-16);
    margin-top: var(--sp-24);
}
</style>
