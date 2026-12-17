/**
 * The product photograph, swapped only when the next one can paint at once (D-530, the client's Storefront 2.1 item 13: „When
 * changing pictures on the PDP, the pictures flicker“). Every view of the finish stands stacked in the one square frame: on the
 * server and the first paint only the view on screen, the others after that at low priority. Each is decoded where it stands,
 * and the view on screen changes by opacity — only once the asked one is decoded. Until then the one on screen stays, across a
 * colour change too. So there is never an empty frame, and never the blurred placeholder in front of a photograph that is there.
 */
import { computed, nextTick, onMounted, ref, watch, type ComputedRef, type Ref } from 'vue'
import type { ImageView } from '../Components/Ui/Picture.vue'

export interface PhotoSwap {
    /** The views to draw, stacked: the one on screen, and after the first paint every view of the finish. */
    readonly layers: ComputedRef<ImageView[]>
    /** The view on screen. */
    readonly shown: ComputedRef<ImageView | null>
    /** The element holding the layers: each `picture[data-layer]` in it is decoded where it stands. */
    readonly root: Ref<HTMLElement | null>
}

export function usePhotoSwap(views: () => ImageView[], wanted: () => ImageView | null): PhotoSwap {
    const root = ref<HTMLElement | null>(null)
    const painted = ref(false)
    /* Names whose layer is decoded in the frame now: a layer drawn anew is decoded anew, so a stale entry never shows an empty one. */
    const ready = ref<ReadonlySet<string>>(new Set())
    const onScreen = ref<ImageView | null>(wanted())

    const layers = computed<ImageView[]>(() => {
        const current = onScreen.value
        const all = painted.value ? views() : views().filter((view) => view.name === current?.name)

        // The view on screen stays drawn until the asked one can take its place — another colour's included.
        return current !== null && !all.some((view) => view.name === current.name) ? [current, ...all] : all
    })

    function mark(name: string): void {
        ready.value = new Set([...ready.value, name])
    }

    function decodeAll(): void {
        const holder = root.value

        if (holder === null) {
            return
        }

        const drawn = new Set<string>()

        for (const picture of holder.querySelectorAll<HTMLElement>('picture[data-layer]')) {
            const name = picture.dataset.layer ?? ''
            const img = picture.querySelector('img')

            drawn.add(name)

            if (name === '' || img === null || picture.dataset.decoding === 'yes') {
                continue
            }

            picture.dataset.decoding = 'yes'

            if (typeof img.decode === 'function') {
                // A file that fails never becomes the one shown: the one on screen stays.
                img.decode().then(() => mark(name), () => undefined)
            } else if (img.complete && img.naturalWidth > 0) {
                mark(name)
            } else {
                img.addEventListener('load', () => mark(name), { once: true })
            }
        }

        if ([...ready.value].some((name) => !drawn.has(name))) {
            ready.value = new Set([...ready.value].filter((name) => drawn.has(name)))
        }
    }

    watch([() => wanted()?.name ?? null, ready], () => {
        const next = wanted()

        if (next === null) {
            onScreen.value = null
        } else if (onScreen.value === null || next.name === onScreen.value.name || ready.value.has(next.name)) {
            onScreen.value = next
        }
    })

    watch(layers, () => void nextTick(decodeAll), { flush: 'post' })

    onMounted(() => {
        decodeAll()

        // After the first paint: the view on screen had the first bytes (the page's largest paint); the others follow, low.
        const later = (): void => {
            painted.value = true
        }

        if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(later, { timeout: 1500 })
        } else {
            window.setTimeout(later, 300)
        }
    })

    return { layers, shown: computed(() => onScreen.value), root }
}
