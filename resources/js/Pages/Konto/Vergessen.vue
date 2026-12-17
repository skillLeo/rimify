<script setup lang="ts">
/**
 * Mein Konto › Passwort vergessen: a new link to the address, if it has an account — the page says the same either
 * way, so it never tells anyone which addresses are customers. Once sent, the sentence stands in the form's place.
 */

import { Head, Link, useForm } from '@inertiajs/vue3'
import { ref } from 'vue'
import AppLayout from '../../Layouts/AppLayout.vue'

import { useShopText } from '../../composables/useShopText'
import TEXTS_KONTO from '../../../texts/shop/konto.json'

const tx = useShopText(TEXTS_KONTO)
defineOptions({ layout: AppLayout, inheritAttrs: false })

const form = useForm({ email: '' })
const sent = ref(false)

function submit(): void {
    form.post('/konto/passwort-vergessen', { preserveScroll: true, onSuccess: () => (sent.value = true) })
}
</script>

<template>
    <Head :title="tx('konto.passwort-vergessen-2')" />

    <section class="section--tight">
        <div class="container">
            <div class="konto">
                <h1 class="h1">{{ tx('konto.passwort-vergessen-2') }}</h1>

                <p v-if="sent" class="konto__lead" role="status">
                    {{ tx('konto.wenn-es-zu-email-ein', { email: form.email }) }}
                </p>

                <template v-else>
                    <p class="konto__lead">{{ tx('konto.wir-schicken-dir-einen-link') }}</p>

                    <form class="konto__form" novalidate @submit.prevent="submit">
                        <div class="form-field">
                            <label class="form-field__label" for="konto-mail">{{ tx('konto.e-mail') }}</label>
                            <input id="konto-mail" v-model="form.email" class="input" type="email" inputmode="email" autocomplete="email" aria-describedby="konto-mail-err" :aria-invalid="form.errors.email ? 'true' : undefined">
                            <p id="konto-mail-err" class="form-field__error">{{ form.errors.email ?? '' }}</p>
                        </div>
                        <div>
                            <button class="btn btn--primary" type="submit" :disabled="form.processing" :aria-busy="form.processing ? 'true' : undefined">{{ tx('konto.link-schicken') }}</button>
                        </div>
                    </form>
                </template>

                <p class="konto__alt"><Link class="link" href="/konto/anmelden">{{ tx('konto.zurueck-zur-anmeldung') }}</Link></p>
            </div>
        </div>
    </section>
</template>

<style scoped>
.konto {
    max-width: 54ch;
}

.konto__lead {
    margin-top: var(--sp-8);
    color: var(--c-ink-2);
}

.konto__form {
    display: grid;
    gap: var(--sp-16);
    margin-top: var(--sp-24);
}

.konto__alt {
    margin-top: var(--sp-16);
}

.konto__alt a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
}
</style>
