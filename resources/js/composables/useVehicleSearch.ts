/**
 * The vehicle selector's search over the whole vehicle list (D-531), asked as the customer types: debounced, the older
 * question cancelled by the newer, and an answer that arrives late never overwrites a newer one. The rule itself is
 * the server's (`App\Services\Storefront\VehicleSearch`).
 */
import { ref, type Ref } from 'vue'
import type { VariantOption } from '../types/pages'

/** Where hits stand, when there are too many to list (Marke › Modell › Form › Typ). */
export interface VehicleSearchGroup {
    make: string
    model: string
    form: string | null
    type: string | null
    count: number
}

export type VehicleSearchCar = VariantOption & { make: string; model: string }

export interface VehicleSearchAnswer {
    total: number
    cars: VehicleSearchCar[]
    groups: VehicleSearchGroup[]
    moreGroups: boolean
}

export interface VehicleSearch {
    answer: Ref<VehicleSearchAnswer | null>
    loading: Ref<boolean>
    failed: Ref<boolean>
    /** Asks after a pause in typing; `null` puts the search away. */
    run: (query: string | null, make?: string | null) => void
}

const PAUSE_MS = 250

export function useVehicleSearch(): VehicleSearch {
    const answer = ref<VehicleSearchAnswer | null>(null)
    const loading = ref(false)
    const failed = ref(false)

    let timer: ReturnType<typeof setTimeout> | undefined
    let controller: AbortController | undefined
    let sequence = 0

    function stop(): void {
        if (timer !== undefined) {
            clearTimeout(timer)
            timer = undefined
        }

        controller?.abort()
        controller = undefined
        sequence++
    }

    async function ask(query: string, make: string | null): Promise<void> {
        controller = new AbortController()
        const mine = ++sequence
        const params = new URLSearchParams({ q: query })

        if (make !== null && make !== '') {
            params.set('marke', make)
        }

        try {
            const response = await fetch(`/api/v1/vehicles/search?${params.toString()}`, {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
                signal: controller.signal,
            })

            if (mine !== sequence) {
                return
            }

            if (!response.ok) {
                answer.value = null
                failed.value = true

                return
            }

            answer.value = (await response.json()) as VehicleSearchAnswer
            failed.value = false
        } catch (error) {
            if ((error as { name?: string }).name === 'AbortError' || mine !== sequence) {
                return
            }

            answer.value = null
            failed.value = true
        } finally {
            if (mine === sequence) {
                loading.value = false
            }
        }
    }

    function run(query: string | null, make: string | null = null): void {
        stop()

        if (query === null) {
            answer.value = null
            loading.value = false
            failed.value = false

            return
        }

        loading.value = true
        timer = setTimeout(() => {
            timer = undefined
            void ask(query, make)
        }, PAUSE_MS)
    }

    return { answer, loading, failed, run }
}
