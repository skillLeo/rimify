<script setup lang="ts">
/**
 * Every failure the shop has a designed answer for, as one page keyed by status.
 *
 * Rendered by App\Services\Storefront\ErrorPage inside the storefront frame, so the header, the
 * basket and the chosen vehicle all survive a dead link. A visitor who followed a broken link to a
 * wheel still wants a wheel, and a page that only apologises wastes the visit.
 *
 * The shape is the same for every status, because the questions are the same: what happened, what
 * that means for you, and how you get on from here. The third part is not optional — a failure
 * always offers THREE ways forward (R-09), never a cleared form and never a lone "back".
 *
 * On what these sentences may claim: a 500 really is written to the log, and nothing and nobody is
 * notified of it — there is no error reporting service in this application — so the page asks for a
 * message instead of promising that somebody is already looking. The 419 says the session has been
 * renewed because ErrorPage writes a fresh XSRF-TOKEN beside the response; without that the second
 * attempt would fail exactly like the first, and the sentence would be a lie.
 *
 * A release window is NOT rendered here: it is resources/views/errors/503.blade.php, which needs
 * neither this bundle nor the database. One page for every width.
 */

import { Head, Link } from '@inertiajs/vue3'
import { computed } from 'vue'
import Icon from '../../Components/Art/Icon.vue'
import Wheel from '../../Components/Art/Wheel.vue'
import AppLayout from '../../Layouts/AppLayout.vue'
import type { IconName } from '../../art'
import { useShared } from '../../composables/useShared'
import { contactHref } from '../../lib/contact'
import type { ContactProp, VehicleProp } from '../../types/rimify'

import { useShopText } from '../../composables/useShopText'
import TEXTS_FEHLER from '../../../texts/shop/fehler.json'

const tx = useShopText(TEXTS_FEHLER)
defineOptions({ layout: AppLayout, inheritAttrs: false })

const props = withDefaults(
    defineProps<{
        status?: number
        /** The device split, decided on the server (R-08); the body class is its only consumer. */
        isMobile?: boolean
        /** Whole seconds the server itself named. Null wherever it named none. */
        retryAfter?: number | null
        /** Never printed: it travels only as the contact form's path, so nothing from the URL is reflected. */
        failedPath?: string | null
        /** Where „neu laden“ goes: empty after a GET (the page itself), the sending page after a form (G-14). */
        reloadHref?: string
        /** `link`: a link from one of our mails no longer holds — expired, or cut short on the way (the admin audit's F-27). */
        reason?: 'link' | null
    }>(),
    { status: 404, isMobile: false, retryAfter: null, failedPath: null, reloadHref: '', reason: null }
)

type Tone = 'primary' | 'secondary' | 'ghost'

interface Route {
    key: string
    label: string
    href: string
    tone: Tone
    /** A full page request rather than an Inertia visit: the reload. */
    plain?: boolean
}

interface View {
    icon: IconName
    title: string
    lead: string
    detail: string | null
    routes: [Route, Route, Route]
}

const shared = useShared()
const vehicle = computed<VehicleProp | null>(() => shared.value.vehicle ?? null)
const contact = computed<ContactProp | null>(() => (shared.value.contact as ContactProp | undefined) ?? null)

/*
 * The third way forward is a question to us: the contact form (#26), its subject naming the status. The page goes
 * along as the form's path, never printed: after a GET the page that failed, after a form the page it was sent
 * from — the same page „neu laden“ opens, so the form's way back is never a 405.
 */
const mailHref = computed<string>(() =>
    contactHref({ subject: `Fehler ${props.status}`, from: props.reloadHref !== '' ? props.reloadHref : props.failedPath })
)

/** Where the vehicle already chosen leads, and where its absence leads instead. */
const felgen = (tone: Tone): Route =>
    vehicle.value !== null
        ? { key: 'felgen', label: tx('fehler.weg.felgen'), href: '/felgen', tone }
        : { key: 'felgen', label: tx('fehler.weg.fahrzeug'), href: '/felgen-suchen', tone }

const home = (tone: Tone): Route => ({ key: 'home', label: tx('fehler.weg.startseite'), href: '/', tone })
const faq = (tone: Tone): Route => ({ key: 'faq', label: tx('fehler.weg.faq'), href: '/faq', tone })
const basket = (tone: Tone): Route => ({ key: 'basket', label: tx('fehler.weg.warenkorb'), href: '/warenkorb', tone })

const signIn = (tone: Tone): Route => ({
    key: 'anmelden',
    label: tx('fehler.weg.anmelden'),
    href: '/admin/anmelden',
    tone,
})

/* An empty href is the current document: "try this again" with no JavaScript and no guesswork. After a form was
   sent, the server names the page it came from: the form's own address would answer a GET with a 405. */
const reload = (tone: Tone): Route => ({ key: 'reload', label: tx('fehler.weg.neu-laden'), href: props.reloadHref, tone, plain: true })

const ask = (tone: Tone): Route => ({ key: 'kontakt', label: tx('fehler.weg.nachfragen'), href: mailHref.value, tone })

/**
 * Only ever the figure the server named, phrased as a wait and never as a promise.
 *
 * Declined, because the commonest wait of all is the one the throttler names: `throttle:60,1` sends
 * `Retry-After: 60`, and "In etwa 1 Minuten kannst du es noch einmal versuchen" is the sentence a
 * German customer would then have read.
 */
const wait = computed<string | null>(() => {
    const seconds = props.retryAfter

    if (typeof seconds !== 'number' || seconds <= 0) {
        return null
    }

    if (seconds < 60) {
        return seconds === 1 ? 'einer Sekunde' : `${seconds} Sekunden`
    }

    const minutes = Math.ceil(seconds / 60)

    return minutes === 1 ? 'einer Minute' : `${minutes} Minuten`
})

const view = computed<View>(() => {
    /*
     * A signed link that no longer holds — a review's, an invoice's, a password's. The 403 below says „Am Link liegt es
     * nicht“ and offers the admin's sign-in: both wrong here (F-27). Nothing is promised that the shop cannot do — no
     * new link is sent from here.
     */
    if (props.status === 403 && props.reason === 'link') {
        return {
            icon: 'clock',
            title: tx('fehler.link.titel'),
            lead: tx('fehler.link.text'),
            detail: tx('fehler.link.hinweis'),
            routes: [home('primary'), felgen('secondary'), ask('ghost')],
        }
    }

    if (props.status === 403) {
        return {
            icon: 'lock',
            title: tx('fehler.403.titel'),
            lead: tx('fehler.403.text'),
            detail: tx('fehler.403.hinweis'),
            routes: [signIn('primary'), home('secondary'), ask('ghost')],
        }
    }

    if (props.status === 419) {
        return {
            icon: 'clock',
            title: tx('fehler.419.titel'),
            lead: tx('fehler.419.text'),
            detail: tx('fehler.419.hinweis'),
            routes: [basket('primary'), felgen('secondary'), ask('ghost')],
        }
    }

    if (props.status === 429) {
        return {
            icon: 'clock',
            title: tx('fehler.429.titel'),
            lead: tx('fehler.429.text'),
            detail: wait.value === null ? tx('fehler.429.hinweis') : null,
            routes: [home('primary'), reload('secondary'), ask('ghost')],
        }
    }

    if (props.status === 404) {
        return {
            icon: 'search',
            title: tx('fehler.404.titel'),
            lead: tx('fehler.404.text'),
            detail: 'RIMIFY zeigt ausschließlich Felgen, für die ein gültiges Gutachten vorliegt. Sag uns dein Fahrzeug, dann zeigen wir dir genau diese.',
            routes: [felgen('primary'), home('secondary'), faq('ghost')],
        }
    }

    if (props.status >= 500) {
        return {
            icon: 'warning',
            title: tx('fehler.500.titel'),
            lead: tx('fehler.500.text'),
            detail: tx('fehler.500.hinweis'),
            routes: [reload('primary'), felgen('secondary'), ask('ghost')],
        }
    }

    /*
     * A status this page was never designed for. It says so plainly rather than borrowing a
     * reassuring sentence from a failure it is not: not knowing is an allowed answer here, and a
     * confident wrong one never is (CLAUDE.md §2).
     */
    return {
        icon: 'info',
        title: tx('fehler.andere.titel'),
        lead: tx('fehler.andere.text'),
        detail: tx('fehler.andere.hinweis'),
        routes: [home('primary'), felgen('secondary'), ask('ghost')],
    }
})
</script>

<template>
    <Head :title="view.title" />

    <section class="section err">
        <div class="wrap err__wrap">
            <div class="err__text">
                <p class="micro err__code">
                    <Icon :name="view.icon" :size="20" />
                    <span>Fehler <span class="tabular" translate="no">{{ status }}</span></span>
                </p>

                <h1 class="t-h1 err__title">{{ view.title }}</h1>
                <p class="err__lead">{{ view.lead }}</p>

                <p v-if="wait" class="t-body err__detail">
                    In etwa <span translate="no">{{ wait }}</span> kannst du es noch einmal versuchen.
                </p>
                <p v-if="view.detail" class="t-body err__detail">{{ view.detail }}</p>

                <p v-if="vehicle" class="t-body err__detail">
                    {{ tx('fehler.dein-fahrzeug-bleibt-gewaehlt') }}
                    <span translate="no">{{ vehicle.label }}</span>.
                </p>

                <!-- Three ways on, every time (R-09). -->
                <nav class="err__routes" aria-label="Wie es weitergeht">
                    <template v-for="route in view.routes" :key="route.key">
                        <a v-if="route.plain" class="btn" :class="`btn--${route.tone}`" :href="route.href">
                            {{ route.label }}
                        </a>
                        <Link v-else class="btn" :class="`btn--${route.tone}`" :href="route.href">
                            {{ route.label }}
                        </Link>
                    </template>
                </nav>

                <p v-if="contact" class="t-small err__note">
                    Du erreichst uns unter
                    <Link class="err__mail" :href="mailHref" translate="no">{{ contact.email }}</Link>,
                    <span translate="no">{{ contact.hours }}</span>.
                </p>
            </div>

            <!-- The shop's own drawn wheel, quietly. From 900px up, where it costs the copy nothing. -->
            <div class="err__art" aria-hidden="true">
                <Wheel :spokes="7" finish="graphite" :size="240" />
            </div>
        </div>
    </section>
</template>

<style scoped>
/* A short page, so the space above the footer is taken by the section itself, not by a slab. */
.err {
    padding-block: var(--sp-64) var(--sp-80);
}

.err__wrap {
    display: grid;
    gap: var(--sp-40);
    align-items: start;
}

.err__text {
    min-width: 0;
}

.err__code {
    display: flex;
    align-items: center;
    gap: var(--sp-8);
    color: var(--c-ink-3);
}

.err__title {
    margin-top: var(--sp-12);
}

.err__lead {
    margin-top: var(--sp-16);
    max-width: 54ch;
    font-size: var(--fs-body-l);
    line-height: var(--lh-body-l);
    color: var(--c-ink-2);
}

.err__detail {
    margin-top: var(--sp-12);
    max-width: 54ch;
    color: var(--c-ink-2);
}

.err__routes {
    display: grid;
    gap: var(--sp-12);
    margin-top: var(--sp-32);
}

.err__note {
    margin-top: var(--sp-24);
    max-width: 54ch;
    color: var(--c-ink-3);
}

.err__mail {
    color: var(--c-blue);
}

.err__art {
    display: none;
    place-items: center;
    padding: var(--sp-24);
    border-radius: var(--r-tile);
    background: var(--c-band);
}

/* From 560px the three routes sit in a row and wrap rather than push the page sideways; below
   it they are full-width taps. */
@media (min-width: 560px) {
    .err__routes {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
    }
}

@media (min-width: 900px) {
    .err__wrap {
        grid-template-columns: minmax(0, 1fr) 288px;
    }

    .err__art {
        display: grid;
    }
}
</style>
