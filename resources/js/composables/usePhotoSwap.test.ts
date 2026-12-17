import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import type { ImageView } from '../Components/Ui/Picture.vue'
import { usePhotoSwap } from './usePhotoSwap'

const view = (name: string): ImageView => ({ name, base: `/img/${name}`, width: 800, height: 800, widths: [800], placeholder: '', label: name }) as ImageView

/* Each image's decode is held until the test lets it go: the frame may change only then (D-530). */
const pending = new Map<string, () => void>()

beforeEach(() => {
    pending.clear()
    vi.stubGlobal('requestIdleCallback', (run: () => void) => {
        run()

        return 1
    })
    Object.defineProperty(HTMLImageElement.prototype, 'decode', {
        configurable: true,
        value(this: HTMLImageElement) {
            return new Promise<void>((resolve) => pending.set(this.alt, resolve))
        },
    })
})

afterEach(() => {
    vi.unstubAllGlobals()
    delete (HTMLImageElement.prototype as { decode?: unknown }).decode
})

function gallery(views: ReturnType<typeof ref<ImageView[]>>, index: ReturnType<typeof ref<number>>) {
    let swap: ReturnType<typeof usePhotoSwap> | null = null
    const wrapper = mount(
        defineComponent({
            setup() {
                swap = usePhotoSwap(
                    () => views.value ?? [],
                    () => (views.value ?? [])[index.value ?? 0] ?? null
                )

                return () =>
                    h('div', { ref: swap!.root }, swap!.layers.value.map((v) => h('picture', { key: v.name, 'data-layer': v.name }, [h('img', { alt: v.name })])))
            },
        })
    )

    return { wrapper, swap: swap! }
}

async function decoded(name: string): Promise<void> {
    pending.get(name)?.()
    await flushPromises()
    await nextTick()
}

describe('usePhotoSwap: a photograph changes only when the next one can paint (D-530, Storefront 2.1 item 13)', () => {
    it('draws only the view on screen first, then every view of the finish, stacked', async () => {
        const views = ref([view('front'), view('side'), view('back')])
        const { wrapper, swap } = gallery(views, ref(0))

        expect(swap.shown.value?.name).toBe('front')
        await flushPromises()
        await nextTick()

        expect(wrapper.findAll('picture').map((p) => p.attributes('data-layer'))).toEqual(['front', 'side', 'back'])
    })

    it('keeps the view on screen until the asked one is decoded, and never shows a stale ask', async () => {
        const views = ref([view('front'), view('side'), view('back')])
        const index = ref(0)
        const { swap } = gallery(views, index)
        await flushPromises()
        await nextTick()

        index.value = 1
        await nextTick()
        expect(swap.shown.value?.name).toBe('front')

        index.value = 2
        await decoded('side')
        expect(swap.shown.value?.name).toBe('front')

        await decoded('back')
        expect(swap.shown.value?.name).toBe('back')

        // Decoded once and still drawn: back at once.
        index.value = 1
        await nextTick()
        expect(swap.shown.value?.name).toBe('side')
    })

    it('keeps the other colour\'s photograph until the new front view is decoded', async () => {
        const views = ref([view('graphit-front'), view('graphit-side')])
        const index = ref(0)
        const { wrapper, swap } = gallery(views, index)
        await flushPromises()
        await nextTick()

        views.value = [view('schwarz-front'), view('schwarz-side')]
        await nextTick()
        await nextTick()

        expect(swap.shown.value?.name).toBe('graphit-front')
        expect(wrapper.findAll('picture').map((p) => p.attributes('data-layer'))).toEqual(['graphit-front', 'schwarz-front', 'schwarz-side'])

        await decoded('schwarz-front')

        expect(swap.shown.value?.name).toBe('schwarz-front')
        expect(wrapper.findAll('picture').map((p) => p.attributes('data-layer'))).toEqual(['schwarz-front', 'schwarz-side'])
    })

    it('never shows a view whose file fails: the one on screen stays', async () => {
        Object.defineProperty(HTMLImageElement.prototype, 'decode', {
            configurable: true,
            value(this: HTMLImageElement) {
                return this.alt === 'side' ? Promise.reject(new Error('EncodingError')) : Promise.resolve()
            },
        })
        const index = ref(0)
        const { swap } = gallery(ref([view('front'), view('side')]), index)
        await flushPromises()
        await nextTick()

        index.value = 1
        await flushPromises()
        await nextTick()

        expect(swap.shown.value?.name).toBe('front')
    })
})
