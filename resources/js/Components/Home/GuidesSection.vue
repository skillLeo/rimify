<script setup lang="ts">
/**
 * H10 · Ratgeber — "Wissen, bevor du kaufst".
 *
 * Up to three real articles that answer the questions the selector raises: one large, the others
 * small, each a single link stretched over its block and each with its own teaser. Without a
 * cover photograph the title steps into its place — no placeholder, no drawn illustration.
 * Reading time is what the article record says.
 *
 * With exactly two articles (the third guide is a draft until its legal wording is signed off)
 * the two share the row as equals, so the section does not read as a lead with a hole beside it.
 */

import { Link } from '@inertiajs/vue3'
import { computed } from 'vue'
import type { GuideTeaser } from '../../types/pages'

import { useShopText } from '../../composables/useShopText'
import TEXTS_STARTSEITE from '../../../texts/shop/startseite.json'

const tx = useShopText(TEXTS_STARTSEITE)
const props = defineProps<{ guides: GuideTeaser[] }>()

const lead = computed(() => props.guides[0] ?? null)
const rest = computed(() => props.guides.slice(1, 3))
const pair = computed(() => props.guides.length === 2)

function readingTime(minutes: number): string {
    return `${minutes} Min. Lesezeit`
}
</script>

<template>
    <section id="h10" class="guides" data-section="H10" aria-labelledby="h10-heading">
        <div class="container">
            <h2 id="h10-heading" class="h2">{{ tx('startseite.wissen-bevor-du-kaufst') }}</h2>

            <div class="grid guides__grid" :class="{ 'guides__grid--pair': pair }">
                <article v-if="lead" class="guide guide--lead">
                    <h3 class="h3">
                        <Link :href="`/ratgeber/${lead.slug}`" class="guide__link" prefetch>{{ lead.title }}</Link>
                    </h3>
                    <p v-if="lead.teaser" class="body muted guide__teaser">{{ lead.teaser }}</p>
                    <p class="small quiet num guide__meta">{{ readingTime(lead.minutes) }}</p>
                </article>

                <div v-if="rest.length > 0" class="guides__aside">
                    <article v-for="guide in rest" :key="guide.slug" class="guide">
                        <h3 :class="pair ? 'h3' : 'h4'">
                            <Link :href="`/ratgeber/${guide.slug}`" class="guide__link" prefetch>{{ guide.title }}</Link>
                        </h3>
                        <p v-if="guide.teaser" :class="pair ? 'body muted guide__teaser' : 'small muted guide__teaser'">{{ guide.teaser }}</p>
                        <p class="small quiet num guide__meta">{{ readingTime(guide.minutes) }}</p>
                    </article>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.guides__grid {
    margin-top: var(--sp-40);
    row-gap: var(--sp-32);
}

.guide--lead,
.guides__aside {
    grid-column: 1 / -1;
    min-width: 0;
}

.guides__aside {
    display: grid;
    gap: var(--sp-32);
    align-content: start;
}

/* The whole block is the link; the title is the link's text. */
.guide {
    position: relative;
    display: grid;
    gap: var(--sp-8);
    align-content: start;
}

.guide__link {
    color: var(--c-ink);
    text-decoration: none;
}

.guide__link::after {
    content: '';
    position: absolute;
    inset: 0;
}

@media (hover: hover) and (pointer: fine) {
    .guide:hover .guide__link {
        text-decoration: underline;
        text-underline-offset: 3px;
    }
}

.guide__teaser {
    display: -webkit-box;
    max-width: 54ch;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    hyphens: auto;
}

@media (min-width: 768px) {
    .guides__aside {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        column-gap: var(--gutter);
    }
}

@media (min-width: 1024px) {
    .guide--lead {
        grid-column: 1 / span 7;
    }

    .guides__aside {
        grid-column: 9 / span 4;
        grid-template-columns: minmax(0, 1fr);
    }

    /* Two articles: equals across the row, the gutter column between them. */
    .guides__grid--pair .guide--lead {
        grid-column: 1 / span 6;
    }

    .guides__grid--pair .guides__aside {
        grid-column: 7 / span 6;
    }
}
</style>
