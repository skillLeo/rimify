<script setup lang="ts">
/**
 * The vehicle selector: the key numbers and the guided route, side by side from 900 px — in that order in the markup,
 * so what is seen first is what Tab and a screen reader reach first.
 *
 * Two routes in, because the two halves of this audience are genuinely different. Someone who
 * knows their car picks Marke → Modell → Fahrzeugform → Typ → Fahrzeugname → the car (the client's lists of 26.11.2026,
 * D-519, and „Storefront 2.1“ #15, D-531); someone holding their Fahrzeugschein types four characters and three — or
 * scans it —, which is faster.
 * Both can end on several cars with one name — HSN, TSN and even VSN repeat in the vehicle data —, and both
 * then show what tells them apart: never one picked silently (D-517).
 *
 * Marke and Modell are server-driven (a shareable URL, Back works); the model's cars come in one answer, and
 * Fahrzeugform, Typ and Fahrzeugname group them here — a level with one entry is skipped.
 *
 * The search box finds a car by Hersteller, Modell, Form, Typ, Name, HSN and TSN, case and spaces ignored (D-531):
 * before a model is chosen it asks the server over the whole list (or the chosen make's part of it) and lists the cars
 * that match — or, above a page of them, where they stand; inside a model it narrows the tree to the branches that
 * hold a match, and stays while the customer drills on. The homepage uses this same component (#15).
 *
 * Three outcomes, and none of them is a dead end (R-09):
 *   one match       → the vehicle is written and the listing opens;
 *   several matches → the card expands into a chooser. NEVER an error — a confirmation;
 *   no match        → everything typed stays on screen and three ways forward are offered.
 *
 * The drill is server-driven, so the back button works and a chosen make is a shareable URL.
 *
 * Where the key numbers are found is written next to the fields, not hidden in the FAQ: it is the
 * question this form is asked most often, and an answer one tap away is not an answer.
 */

import { Link, router, useForm, usePage } from '@inertiajs/vue3'
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import DocFacsimile from '../Art/DocFacsimile.vue'
import Icon from '../Art/Icon.vue'
import DocumentScan from '../Home/DocumentScan.vue'
import type { DocVariant } from '../../art'
import { anzahl } from '../../format'
import { cleanTsn, splitKeys } from '../../lib/fahrzeugschein'
import { contactHref } from '../../lib/contact'
import { isSearch, nameMatches, searchCars } from '../../lib/vehicleSearch'
import { useVehicleSearch, type VehicleSearchCar, type VehicleSearchGroup } from '../../composables/useVehicleSearch'
import type { LookupResult, VariantOption } from '../../types/pages'
import type { ContactProp } from '../../types/rimify'

import { useShopText } from '../../composables/useShopText'
import TEXTS_FAHRZEUG from '../../../texts/shop/fahrzeug.json'

const tx = useShopText(TEXTS_FAHRZEUG)
const props = withDefaults(
    defineProps<{
        makes: { make: string; models: number }[]
        models: { model: string; variants: number }[]
        variants: VariantOption[]
        selectedMake: string | null
        selectedModel: string | null
        /** Where a drill step navigates to — the selector page or the check page. */
        basePath?: string
        /** What else the page's address carries and every drill step keeps — the RIMIFY-Check's wheel (#28). */
        baseQuery?: Record<string, string | number | null>
        /** Where the visitor goes once the car is chosen: back to this page (the RIMIFY-Check) instead of the listing. */
        returnTo?: string | null
        /** The homepage fold is tighter than the full-page version. */
        compact?: boolean
        /**
         * The level of the two routes' headings: 3 under a section's own h2 (the RIMIFY-Check), 2 where the page's h1
         * stands directly above (the vehicle picker) — a screen reader announces a skipped level as a gap (finding 111).
         */
        headingLevel?: 2 | 3
        /**
         * The props a drill step reloads where the selector stands on a page with more on it (the homepage): the rest
         * of the page stays as it is, and so does its state. Unset, a step is a visit of its own (/felgen-suchen).
         */
        reloadOnly?: string[] | null
        /**
         * `page`: the routes side by side from 900 px, stacked below (/felgen-suchen, the RIMIFY-Check). `tabs`: one route
         * at a time in a box of the height its parent gives, the list scrolling inside — the homepage's hero, whose height
         * the photograph stage beside it follows (PROTECTED.md P1), and the phone's panel under its stage (#15, D-531).
         */
        layout?: 'page' | 'tabs'
    }>(),
    { basePath: '/felgen-suchen', baseQuery: () => ({}), returnTo: null, compact: false, headingLevel: 3, reloadOnly: null, layout: 'page' }
)

/* A drill step's address: the step's own parameters over what the page keeps; an empty value is left out. */
function drill(params: Record<string, string | number | null>): Record<string, string | number> {
    return Object.fromEntries(Object.entries({ ...props.baseQuery, ...params }).filter((entry): entry is [string, string | number] => entry[1] !== null && entry[1] !== ''))
}

/* „Stattdessen Marke wählen“: the make step again, keeping what the page keeps. */
const restartHref = computed(() => {
    const query = new URLSearchParams(Object.entries(drill({})).map(([k, v]) => [k, String(v)])).toString()

    return query === '' ? props.basePath : `${props.basePath}?${query}`
})

const page = usePage<{ lookup?: LookupResult; contact?: ContactProp; keyNumbersClosed?: string | null }>()
/* No vehicle dataset yet (KeyNumberSearch): the key-number column says so instead of offering a form that finds nothing. */
const keysClosed = computed(() => page.props.keyNumbersClosed ?? null)
const lookup = computed(() => page.props.lookup ?? null)

/* What the address holds beyond Marke and Modell: a search's group opens the tree there (D-531). */
function fromUrl(name: string): string | null {
    const value = new URLSearchParams(page.url.split('?')[1] ?? '').get(name)

    return value === null || value.trim() === '' ? null : value
}

const query = ref(fromUrl('suche') ?? '')
const doc = ref<DocVariant>('neu')
const helpOpen = ref(false)
const tsnField = ref<HTMLInputElement | null>(null)

/*
 * The routes as tabs (`layout: 'tabs'`): Marke & Modell first; a key-number answer that needs the customer — several
 * cars, or none — opens the key numbers, where it is shown.
 */
type Route = 'fahrzeug' | 'nummern' | 'scan'
const ROUTES: { key: Route; long: string; short: string }[] = [
    { key: 'fahrzeug', long: 'Marke & Modell', short: 'Marke & Modell' },
    { key: 'nummern', long: 'HSN/TSN', short: 'HSN/TSN' },
    { key: 'scan', long: 'Fahrzeugschein scannen', short: 'Scannen' },
]
const tabs = computed(() => props.layout === 'tabs')
const uid = useId()
const route = ref<Route>(page.props.lookup ? 'nummern' : 'fahrzeug')
const tabId = (key: Route): string => `${uid}-tab-${key}`
const panelId = (key: Route): string => `${uid}-panel-${key}`

/*
 * The answer to the key numbers — the chooser or the miss — stands under the form; as tabs the route's panel scrolls, and
 * at the hero's height the form fills it. So the panel scrolls to the answer when one arrives.
 */
const keysCol = ref<HTMLElement | null>(null)

function answerInView(): void {
    const col = keysCol.value
    const answer = col?.querySelector<HTMLElement>('.vsel__chooser, .vsel__miss')

    if (!tabs.value || !col || !answer) {
        return
    }

    const top = col.scrollTop + answer.getBoundingClientRect().top - col.getBoundingClientRect().top
    const still = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

    col.scrollTo?.({ top: Math.max(0, top - 8), behavior: still ? 'auto' : 'smooth' })
}

watch(
    () => page.props.lookup,
    (value) => {
        if (value) {
            route.value = 'nummern'
            void nextTick(answerInView)
        }
    },
)

onMounted(() => {
    if (page.props.lookup) {
        void nextTick(answerInView)
    }
})

/* Arrow keys move between the tabs, Home and End to the ends (the ARIA tabs pattern); the move selects. */
function onTabKey(event: KeyboardEvent): void {
    const at = ROUTES.findIndex((r) => r.key === route.value)
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: ROUTES.length - 1 }[event.key]

    if (to === undefined) {
        return
    }

    event.preventDefault()
    route.value = ROUTES[(to + ROUTES.length) % ROUTES.length]!.key
    void nextTick(() => document.getElementById(tabId(route.value))?.focus())
}

const keys = useForm({ hsn: '', tsn: '', zurueck: null as string | null })
const choice = useForm({ fahrzeug: 0, zurueck: null as string | null })

/*
 * The third way forward after a miss (R-09) is a question to us: the contact form (#26), opening with the key numbers
 * that found nothing already in its subject and this page as the way back.
 */
const missHref = computed(() => {
    const miss = lookup.value

    return contactHref({ subject: `Fahrzeug nicht gefunden: HSN ${miss?.hsn ?? keys.hsn} · TSN ${miss?.tsn ?? keys.tsn}`, from: page.url })
})

/* An empty list with nothing typed: no car at all to choose from yet. */
const emptyHref = computed(() => contactHref({ subject: 'Mein Fahrzeug ist nicht dabei', from: page.url }))

/*
 * Inside a model (D-519, D-531): the form chosen, then the type, then the name. Kept here, not in the address — the
 * model's cars are all on the page already — and cleared whenever the model changes; a search's group, which opens the
 * tree at a form and a type, brings them in the address.
 */
const chosenForm = ref<string | null>(fromUrl('form'))
const chosenType = ref<string | null>(fromUrl('typ'))
const chosenName = ref<string | null>(null)
const NO_FORM = 'Ohne Angabe'
const NO_TYPE = 'Ohne Typangabe'
const formOf = (v: { form?: string | null }): string => (typeof v.form === 'string' && v.form.trim() !== '' ? v.form : NO_FORM)
const typeOf = (v: { typeDesignation?: string | null }): string => (typeof v.typeDesignation === 'string' && v.typeDesignation.trim() !== '' ? v.typeDesignation : NO_TYPE)
const sorted = (values: string[]): string[] => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'de', { numeric: true }))

watch(
    () => [props.selectedMake, props.selectedModel],
    () => {
        chosenForm.value = fromUrl('form')
        chosenType.value = fromUrl('typ')
        chosenName.value = null
        query.value = fromUrl('suche') ?? ''
    },
)

/* The forms of the model, in the data's own words; one form is no step. A form the address names that is not there opens nothing. */
const forms = computed(() => sorted(props.variants.map(formOf)))
const formChosen = computed(() => forms.value.length > 1 && chosenForm.value !== null && forms.value.includes(chosenForm.value))
const inForm = computed(() => (formChosen.value ? props.variants.filter((v) => formOf(v) === chosenForm.value) : props.variants))
/* The types in the form (`fahrzeug_typ`, the client's #15): where „E36“ stands. A car without one is „Ohne Typangabe“. */
const types = computed(() => sorted(inForm.value.map(typeOf)))
const typeChosen = computed(() => types.value.length > 1 && chosenType.value !== null && types.value.includes(chosenType.value))
const inType = computed(() => (typeChosen.value ? inForm.value.filter((v) => typeOf(v) === chosenType.value) : inForm.value))
const names = computed(() => [...new Set(inType.value.map((v) => v.variant))])
const inName = computed(() => (chosenName.value === null ? inType.value : inType.value.filter((v) => v.variant === chosenName.value)))

/* Inside a model the search narrows the tree: a row stands while a car under it matches (D-531). */
const searching = computed(() => isSearch(query.value))
const matched = computed(() => new Set(searchCars(props.variants, query.value, props.selectedMake ?? '', props.selectedModel ?? '')))
const hits = <T extends VariantOption>(cars: T[]): T[] => (searching.value ? cars.filter((v) => matched.value.has(v)) : cars)

const level = computed<'make' | 'model' | 'form' | 'type' | 'name' | 'variant'>(() => {
    if (props.selectedMake === null) {
        return 'make'
    }

    if (props.selectedModel === null) {
        return 'model'
    }

    if (forms.value.length > 1 && !formChosen.value) {
        return 'form'
    }

    if (types.value.length > 1 && !typeChosen.value) {
        return 'type'
    }

    // One record in the type: no name to choose between, the record itself is shown.
    if (inType.value.length > 1 && names.value.length > 1 && chosenName.value === null) {
        return 'name'
    }

    return 'variant'
})

const stepLabel = computed(() => {
    return {
        make: 'Marke wählen',
        model: 'Modell wählen',
        form: 'Fahrzeugform wählen',
        type: 'Typ wählen',
        name: 'Fahrzeugname wählen',
        variant: 'Variante wählen',
    }[level.value]
})

/* What the back link names: what was chosen above the step it goes back to. */
const backLabel = computed(() => {
    const inside = level.value === 'variant' || level.value === 'name' || level.value === 'type'

    if (level.value === 'variant' && chosenName.value !== null) {
        return (typeChosen.value ? chosenType.value : null) ?? (formChosen.value ? chosenForm.value : null) ?? props.selectedModel ?? 'Zurück'
    }

    if ((level.value === 'variant' || level.value === 'name') && typeChosen.value) {
        return (formChosen.value ? chosenForm.value : null) ?? props.selectedModel ?? 'Zurück'
    }

    if (inside && formChosen.value) {
        return props.selectedModel ?? 'Zurück'
    }

    return level.value === 'model' ? 'Zurück' : (props.selectedMake ?? 'Zurück')
})

/*
 * A record's line (D-517): HSN, TSN, VSN, the power — and, where two records read the same in every one of these, the
 * dataset's own number, small and grey. Two options nobody can tell apart are never shown as such.
 */
function power(v: VariantOption): string | null {
    const kw = typeof v.powerKw === 'number' ? v.powerKw : null

    // What the record holds, never a figure worked out from another (D-517).
    if (kw !== null && v.powerPs !== null) {
        return `${kw}\u00A0kW (${v.powerPs}\u00A0PS)`
    }

    return kw !== null ? `${kw}\u00A0kW` : v.powerPs !== null ? `${v.powerPs}\u00A0PS` : null
}

const lineOf = (v: VariantOption): string =>
    [v.hsn ? `HSN ${v.hsn}` : null, v.tsn ? `TSN ${v.tsn}` : null, v.vsn ? `VSN ${v.vsn}` : null, power(v)].filter(Boolean).join(' · ')

/* Two records that read the same in every line shown (D-517): the dataset's number tells them apart. */
function twinsOf(cars: VariantOption[]): Map<string, number> {
    const seen = new Map<string, number>()

    for (const v of cars) {
        const look = `${v.variant}|${lineOf(v)}|${v.buildWindow}`
        seen.set(look, (seen.get(look) ?? 0) + 1)
    }

    return seen
}

interface Row {
    key: string
    label: string
    sub: string | null
    note: string
    blocked: boolean
    number: number | null
}

/* A car's row — in the tree under its name, and among the search's hits. */
function carRow(v: VariantOption, twins: Map<string, number>): Row {
    return {
        key: `car:${v.id}`,
        label: v.variant,
        // Feld K tells apart the halves a Gutachten splits one car into, where no key numbers do yet: its own
        // line under the name, never squeezed beside it. Else the key numbers, VSN and power (D-517).
        sub: v.approval ?? (lineOf(v) || null),
        // Beside Feld K an unknown build window says nothing, and at 375 px it squeezed the number.
        note: v.approval && v.buildKnown === false ? '' : v.buildWindow,
        // A vehicle we could not characterise can never produce a positive verdict, so it is
        // offered but named as incomplete rather than silently leading to UNKNOWN (R-03).
        blocked: v.needsReview,
        number: (twins.get(`${v.variant}|${lineOf(v)}|${v.buildWindow}`) ?? 0) > 1 && typeof v.number === 'number' ? v.number : null,
    }
}

const plain = (key: string, label: string, note: string): Row => ({ key, label, sub: null, note, blocked: false, number: null })

/* A car's row says which car it is (`data-vehicle`): what a test or a support screenshot can name. */
const carOf = (key: string): string | undefined => (key.startsWith('car:') ? key.slice('car:'.length) : undefined)

/* The tree's rows at this step; inside a model, only the branches that hold a match while a search is typed. */
const rows = computed<Row[]>(() => {
    if (level.value === 'make') {
        return props.makes.filter((m) => nameMatches(m.make, query.value)).map((m) => plain(`make:${m.make}`, m.make, anzahl(m.models, 'Modell', 'Modelle')))
    }

    if (level.value === 'model') {
        return props.models
            .filter((m) => nameMatches(m.model, query.value))
            .map((m) => plain(`model:${m.model}`, m.model, anzahl(m.variants, 'Fahrzeug', 'Fahrzeuge')))
    }

    if (level.value === 'form') {
        return forms.value
            .map((f) => ({ f, cars: hits(props.variants.filter((v) => formOf(v) === f)) }))
            .filter(({ cars }) => cars.length > 0)
            .map(({ f, cars }) => plain(`form:${f}`, f, anzahl(cars.length, 'Fahrzeug', 'Fahrzeuge')))
    }

    if (level.value === 'type') {
        return types.value
            .map((t) => ({ t, cars: hits(inForm.value.filter((v) => typeOf(v) === t)) }))
            .filter(({ cars }) => cars.length > 0)
            .map(({ t, cars }) => plain(`type:${t}`, t, anzahl(cars.length, 'Fahrzeug', 'Fahrzeuge')))
    }

    if (level.value === 'name') {
        return names.value
            .map((n) => ({ n, cars: hits(inType.value.filter((v) => v.variant === n)) }))
            .filter(({ cars }) => cars.length > 0)
            .map(({ n, cars }) => ({
                ...plain(`name:${n}`, n, cars.length === 1 ? cars[0]!.buildWindow : anzahl(cars.length, 'Variante', 'Varianten')),
                // One car under the name: its period here already, and a tap chooses it.
                blocked: cars.length === 1 && cars[0]!.needsReview,
            }))
    }

    const cars = hits(inName.value)
    const twins = twinsOf(cars)

    return cars.map((v) => carRow(v, twins))
})

/*
 * Before a model is chosen, the search asks the server over the whole list — or the chosen make's part of it — and its
 * hits stand under the makes or models whose name matched (D-531).
 */
const remote = useVehicleSearch()
const asksServer = computed(() => (level.value === 'make' || level.value === 'model') && searching.value)

function askServer(): void {
    remote.run(asksServer.value ? query.value.trim() : null, props.selectedMake)
}

watch([query, asksServer, () => props.selectedMake], askServer)
onMounted(askServer)

const placeOf = (p: { make: string; model: string; form?: string | null; type?: string | null; typeDesignation?: string | null }): string =>
    [`${p.make} ${p.model}`, formOf({ form: p.form ?? null }), typeOf({ typeDesignation: p.type ?? p.typeDesignation ?? null })].join(' · ')

interface Block {
    key: string
    title: string | null
    rows: Row[]
}

const groups = computed<VehicleSearchGroup[]>(() => remote.answer.value?.groups ?? [])
const found = computed<VehicleSearchCar[]>(() => remote.answer.value?.cars ?? [])

/* The search's hits: the cars under where they stand, or — above a page of them — the places, each with its count. */
const foundBlocks = computed<Block[]>(() => {
    if (!asksServer.value) {
        return []
    }

    if (found.value.length > 0) {
        // The server sorts Marke › Modell › Form › Typ › Name: a place's cars stand together.
        const at = new Map<string, VehicleSearchCar[]>()

        for (const car of found.value) {
            at.set(placeOf(car), [...(at.get(placeOf(car)) ?? []), car])
        }

        return [...at].map(([title, cars]) => {
            const twins = twinsOf(cars)

            return { key: `at:${title}`, title, rows: cars.map((car) => carRow(car, twins)) }
        })
    }

    return [
        {
            key: 'groups',
            title: null,
            rows: groups.value.map((g, i) => ({
                key: `group:${i}`,
                label: `${g.make} ${g.model}`,
                sub: `${formOf({ form: g.form })} · ${typeOf({ typeDesignation: g.type })}`,
                note: anzahl(g.count, 'Fahrzeug', 'Fahrzeuge'),
                blocked: false,
                number: null,
            })),
        },
    ]
})

/* One line over the hits: how many, and — where they do not fit a list — what narrows them. */
const foundLine = computed(() => {
    const answer = remote.answer.value

    if (!asksServer.value || answer === null || answer.total === 0) {
        return null
    }

    if (answer.cars.length > 0) {
        return `${anzahl(answer.total, 'Fahrzeug', 'Fahrzeuge')} gefunden.`
    }

    return `${anzahl(answer.total, 'Fahrzeug', 'Fahrzeuge')} gefunden – wähl, wo deins steht, oder such genauer, zum Beispiel „316i E36“.`
})

/* Nothing anywhere for what was typed: the tree's rows are empty and the server, once asked, found nothing either. */
const nothingFound = computed(
    () => query.value.trim() !== '' && rows.value.length === 0 && (!asksServer.value || (!remote.loading.value && !remote.failed.value && (remote.answer.value?.total ?? 0) === 0)),
)

/* Where the search looks, in its placeholder: everywhere, in the make, in the model. */
const searchHint = computed(() => {
    if (props.selectedMake === null) {
        return 'Suchen, z. B. 3er E36 oder 0005 683'
    }

    return props.selectedModel === null ? `In ${props.selectedMake} suchen, z. B. E36` : `In ${props.selectedModel} suchen`
})

/*
 * A drill step under way: the rows wait. The second press of a double-click would otherwise land on the row that has
 * just appeared under the pointer — a model, or a car nobody read (CHECK-03).
 */
const drilling = ref(false)

function drillTo(params: Record<string, string | number | null>): void {
    drilling.value = true
    router.get(props.basePath, drill(params), {
        preserveScroll: true,
        ...(props.reloadOnly === null ? {} : { only: props.reloadOnly, preserveState: true }),
        onFinish: () => {
            drilling.value = false
        },
    })
}

function step(key: string, event?: MouseEvent): void {
    if (drilling.value || (event !== undefined && event.detail > 1)) {
        return
    }

    const [kind, ...rest] = key.split(':')
    const value = rest.join(':')

    if (kind === 'make') {
        drillTo({ marke: value })

        return
    }

    if (kind === 'model') {
        drillTo({ marke: props.selectedMake, modell: value })

        return
    }

    if (kind === 'group') {
        // The tree opens where the group stands, and the search goes along to narrow it there.
        const group = groups.value[Number(value)]

        if (group !== undefined) {
            drillTo({ marke: group.make, modell: group.model, form: formOf({ form: group.form }), typ: typeOf({ typeDesignation: group.type }), suche: query.value.trim() })
        }

        return
    }

    if (kind === 'form') {
        chosenForm.value = value

        return
    }

    if (kind === 'type') {
        chosenType.value = value

        return
    }

    if (kind === 'name') {
        const cars = hits(inType.value.filter((v) => v.variant === value))

        // One car under the name: chosen at once — its line already showed its period.
        if (cars.length === 1) {
            pick(cars[0]!.id)

            return
        }

        chosenName.value = value

        return
    }

    pick(Number(value))
}

/** Choosing a variant writes the vehicle and opens the listing — or returns to the page that asked (`returnTo`). */
function pick(vehicleId: number): void {
    choice.fahrzeug = vehicleId
    choice.zurueck = props.returnTo
    choice.post('/fahrzeug', { preserveScroll: true })
}

function back(): void {
    // Inside the model first: the name, then the type, then the form (D-519, D-531).
    if (level.value === 'variant' && chosenName.value !== null) {
        chosenName.value = null

        return
    }

    if ((level.value === 'variant' || level.value === 'name') && typeChosen.value) {
        chosenType.value = null

        return
    }

    if ((level.value === 'variant' || level.value === 'name' || level.value === 'type') && formChosen.value) {
        chosenForm.value = null

        return
    }

    query.value = ''

    if (level.value !== 'make' && level.value !== 'model') {
        drillTo({ marke: props.selectedMake })

        return
    }

    drillTo({})
}

/* The scan read both numbers and the customer confirmed them: the key-number route takes it from there. */
function onScanned(read: { hsn: string; tsn: string }): void {
    keys.hsn = read.hsn
    keys.tsn = read.tsn
    submitKeys()
}

function submitKeys(): void {
    keys.zurueck = props.returnTo
    keys.post('/fahrzeug/schluesselnummern', { preserveScroll: true })
}

/**
 * A pair typed, pasted or put in by the keyboard fills both fields (splitKeys). Four characters is a complete HSN, so
 * the caret moves on without being asked.
 */
function onHsn(event: Event): void {
    takeKeys(event.target as HTMLInputElement, (event.target as HTMLInputElement).value)
}

function onHsnPaste(event: ClipboardEvent): void {
    takeKeys(event.target as HTMLInputElement, event.clipboardData?.getData('text') ?? '')
}

function takeKeys(field: HTMLInputElement, raw: string): void {
    const split = splitKeys(raw)

    keys.hsn = split.hsn
    // The field shows what was kept, also when the kept part did not change („0005“ + „/582“).
    field.value = split.hsn

    if (split.tsn !== null) {
        keys.tsn = split.tsn
    }

    if (split.hsn.length === 4) {
        tsnField.value?.focus()
    }
}

function onTsn(event: Event): void {
    keys.tsn = cleanTsn((event.target as HTMLInputElement).value)
}
</script>

<template>
    <div class="vsel" :class="{ 'vsel--compact': compact, 'vsel--tabs': tabs }">
        <!-- As tabs (the homepage, #15): one route at a time, the three in one cell — the tallest sets the height, so a
             change of tab moves nothing below it (#7, D-112). -->
        <div v-if="tabs" class="tabs__list vsel__tabs" role="tablist" aria-label="Fahrzeug wählen">
            <button
                v-for="r in ROUTES"
                :id="tabId(r.key)"
                :key="r.key"
                class="tabs__trigger"
                type="button"
                role="tab"
                :aria-selected="route === r.key"
                :aria-controls="panelId(r.key)"
                :tabindex="route === r.key ? 0 : -1"
                :data-state="route === r.key ? 'active' : 'inactive'"
                :aria-label="r.long === r.short ? undefined : r.long"
                @click="route = r.key"
                @keydown="onTabKey"
            >
                <span class="vsel__tab-long">{{ r.long }}</span><span v-if="r.long !== r.short" class="vsel__tab-short" aria-hidden="true">{{ r.short }}</span>
            </button>
        </div>

        <!-- Route one: the key numbers off the registration document — first in the markup, as a person reads and tabs it,
             on every width; the layout only spaces, it never reorders. -->
        <section
            :id="tabs ? panelId('nummern') : undefined"
            ref="keysCol"
            class="vsel__col vsel__col--keys"
            :role="tabs ? 'tabpanel' : undefined"
            :aria-labelledby="tabs ? tabId('nummern') : 'vsel-keys-title'"
            :data-state="tabs ? (route === 'nummern' ? 'active' : 'inactive') : undefined"
        >
            <component :is="`h${headingLevel}`" id="vsel-keys-title" class="t-h3 vsel__title" :class="{ 'visually-hidden': tabs }">{{ tx('fahrzeug.mit-schluesselnummern') }}</component>

            <!-- No vehicle dataset yet (KeyNumberSearch): one sentence, and Marke & Modell beside it is the way that works. -->
            <p v-if="keysClosed" class="vsel__closed">{{ keysClosed }}</p>

            <form v-else @submit.prevent="submitKeys">
                <div class="vsel__keys">
                    <div>
                        <label class="field-label" :for="`hsn-${basePath}`">{{ tx('fahrzeug.hsn') }}</label>
                        <input
                            :id="`hsn-${basePath}`"
                            class="field field--key"
                            :class="{ 'field--error': keys.errors.hsn }"
                            :value="keys.hsn"
                            inputmode="numeric"
                            autocomplete="off"
                            enterkeyhint="next"
                            placeholder="0005"
                            :aria-invalid="keys.errors.hsn ? 'true' : undefined"
                            @input="onHsn"
                            @paste.prevent="onHsnPaste"
                        />
                    </div>

                    <div>
                        <label class="field-label" :for="`tsn-${basePath}`">{{ tx('fahrzeug.tsn') }}</label>
                        <input
                            :id="`tsn-${basePath}`"
                            ref="tsnField"
                            class="field field--key"
                            :class="{ 'field--error': keys.errors.tsn }"
                            :value="keys.tsn"
                            maxlength="3"
                            autocomplete="off"
                            autocapitalize="characters"
                            spellcheck="false"
                            enterkeyhint="go"
                            placeholder="582"
                            :aria-invalid="keys.errors.tsn ? 'true' : undefined"
                            @input="onTsn"
                        />
                    </div>
                </div>

                <span class="field-error">{{ keys.errors.hsn ?? keys.errors.tsn ?? '' }}</span>

                <!-- The answer to the question this form is asked most, next to the fields. -->
                <p class="field-help">
                    Beide stehen in deiner Zulassungsbescheinigung Teil I – die HSN in Feld 2.1, die
                    TSN in Feld 2.2.
                    <button class="vsel__helplink" type="button" @click="helpOpen = !helpOpen">
                        {{ helpOpen ? 'Abbildung ausblenden' : 'Abbildung zeigen' }}
                    </button>
                </p>

                <button
                    class="btn btn--primary btn--block vsel__go"
                    type="submit"
                    :disabled="keys.processing"
                >
                    {{ keys.processing ? 'Wird geprüft …' : 'Fahrzeug wählen' }}
                </button>
            </form>

            <!-- The Fahrzeugschein read on the customer's own device: it fills the two fields above and asks with them
                 (F5). On every page the selector stands on — the homepage's own route before #15, now everyone's. -->
            <DocumentScan v-if="!keysClosed && !tabs" class="vsel__scan" @confirm="onScanned" />

            <!-- Several matches. A confirmation, not a failure: the rows carry exactly what
                 differs between the candidates and nothing that does not. -->
            <div v-if="lookup?.status === 'ambiguous' && lookup.distinction" class="vsel__chooser">
                <p class="t-h3 vsel__chooser-title">
                    {{ tx('fahrzeug.zu-dieser-schluesselnummer-gibt-es') }}
                </p>

                <p v-if="lookup.distinction.indistinguishable" class="quiet vsel__chooser-note">
                    Die Varianten unterscheiden sich in keinem Feld, das wir anzeigen können. Die
                    VSN aus deiner Zulassungsbescheinigung hilft weiter.
                </p>

                <button
                    v-for="row in lookup.distinction.rows"
                    :key="row.id"
                    class="vsel__candidate"
                    type="button"
                    @click="pick(row.id)"
                >
                    <span class="vsel__candidate-text">
                        <span class="vsel__candidate-name">{{ row.label }}</span>
                        <span class="data vsel__candidate-values">
                            <!-- Each attribute its own item: bare text in this flex row ran together („05/2023Leistung“ at 390). -->
                            <span
                                v-for="attribute in lookup.distinction.attributes"
                                :key="attribute"
                                class="vsel__candidate-value"
                            >{{ lookup.distinction.labels[attribute] }}: {{ row.values[attribute] }}</span>
                            <span v-if="row.vsn" class="vsel__candidate-value">{{ tx('fahrzeug.vsn-vsn', { vsn: row.vsn }) }}</span>
                        </span>
                        <span v-if="row.number" class="data vsel__number">{{ tx('fahrzeug.datensatz-nr-nummer', { nummer: row.number }) }}</span>
                    </span>
                    <span class="btn btn--secondary btn--sm vsel__candidate-cta">{{ tx('fahrzeug.das-ist-meins') }}</span>
                </button>
            </div>

            <!-- No match. Everything typed stays; three ways forward. -->
            <div v-else-if="lookup?.status === 'not_found'" class="vsel__miss">
                <p class="vsel__miss-title">
                    <Icon name="warning" :size="20" />
                    {{ tx('fahrzeug.zu-dieser-kombination-haben-wir') }}
                </p>
                <div class="vsel__miss-actions">
                    <button class="btn btn--secondary btn--sm" type="button" @click="helpOpen = true">
                        {{ tx('fahrzeug.schluesselnummern-pruefen') }}
                    </button>
                    <Link :href="restartHref" class="btn btn--secondary btn--sm">{{ ' ' + tx('fahrzeug.stattdessen-marke-waehlen') + ' ' }}</Link>
                    <Link :href="missHref" class="btn btn--quiet btn--sm">{{ tx('fahrzeug.bei-uns-nachfragen') }}</Link>
                </div>
                <p class="field-help vsel__miss-note">{{ tx('fahrzeug.deine-hsn-und-tsn-stehen') }}</p>
            </div>

            <div v-if="helpOpen" class="vsel__doc">
                <div class="vsel__toggle" role="group" aria-label="Fahrzeugschein">
                    <button
                        class="pill"
                        :class="{ 'pill--on': doc === 'neu' }"
                        type="button"
                        :aria-pressed="doc === 'neu'"
                        @click="doc = 'neu'"
                    >
                        Neue Zulassungsbescheinigung
                    </button>
                    <button
                        class="pill"
                        :class="{ 'pill--on': doc === 'alt' }"
                        type="button"
                        :aria-pressed="doc === 'alt'"
                        @click="doc = 'alt'"
                    >
                        {{ tx('fahrzeug.alter-fahrzeugschein') }}
                    </button>
                </div>

                <DocFacsimile :variant="doc" :width="520" />
            </div>
        </section>

        <div v-if="!tabs" class="vsel__divider" aria-hidden="true"><span>{{ tx('fahrzeug.oder') }}</span></div>

        <!-- As tabs, the scan is a route of its own; on a page it stands under the key numbers it fills. -->
        <section
            v-if="tabs"
            :id="panelId('scan')"
            class="vsel__col vsel__col--scan"
            role="tabpanel"
            :aria-labelledby="tabId('scan')"
            :data-state="route === 'scan' ? 'active' : 'inactive'"
        >
            <p v-if="keysClosed" class="vsel__closed">{{ keysClosed }}</p>
            <DocumentScan v-else @confirm="onScanned" />
        </section>

        <!-- Route two: the guided drill. -->
        <section
            :id="tabs ? panelId('fahrzeug') : undefined"
            class="vsel__col vsel__col--drill"
            :role="tabs ? 'tabpanel' : undefined"
            :aria-labelledby="tabs ? tabId('fahrzeug') : 'vsel-drill-title'"
            :data-state="tabs ? (route === 'fahrzeug' ? 'active' : 'inactive') : undefined"
        >
            <div class="vsel__head">
                <button v-if="level !== 'make'" class="vsel__back" type="button" @click="back">
                    <Icon name="chevron-right" :size="20" />
                    {{ backLabel }}
                </button>
                <component :is="`h${headingLevel}`" id="vsel-drill-title" class="t-h3 vsel__title">{{ stepLabel }}</component>
            </div>

            <label class="visually-hidden" :for="`vsel-q-${basePath}`">{{ tx('fahrzeug.fahrzeug-suchen-marke-modell') }}</label>
            <div class="vsel__search">
                <Icon name="search" :size="20" />
                <input
                    :id="`vsel-q-${basePath}`"
                    v-model="query"
                    class="field vsel__input"
                    type="search"
                    :placeholder="searchHint"
                    autocomplete="off"
                    spellcheck="false"
                    enterkeyhint="search"
                />
            </div>

            <div class="row-list vsel__rows" :aria-busy="asksServer && remote.loading.value ? 'true' : undefined">
                <button
                    v-for="row in rows"
                    :key="row.key"
                    class="row-item"
                    type="button"
                    :data-vehicle="carOf(row.key)"
                    :disabled="choice.processing || drilling"
                    @click="step(row.key, $event)"
                >
                    <span class="vsel__main">
                        <span class="vsel__label">
                            {{ row.label }}
                            <span v-if="row.blocked" class="tag tag--unknown vsel__flag">{{ ' ' + tx('fahrzeug.daten-unvollstaendig') + ' ' }}</span>
                        </span>
                        <span v-if="row.sub" class="data vsel__sub">{{ row.sub }}</span>
                        <span v-if="row.number" class="data vsel__number">{{ tx('fahrzeug.datensatz-nr-nummer', { nummer: row.number }) }}</span>
                    </span>
                    <span v-if="row.note" class="data vsel__note">{{ row.note }}</span>
                </button>

                <!-- The search over the list (D-531): how many, then the cars under where they stand — or the places. -->
                <div v-if="asksServer" class="vsel__found" aria-live="polite">
                    <p v-if="remote.failed.value" class="quiet vsel__found-line">
                        {{ tx('fahrzeug.die-suche-laesst-sich-gerade') }}
                    </p>
                    <p v-else-if="foundLine" class="t-small quiet vsel__found-line">{{ foundLine }}</p>
                    <p v-else-if="remote.loading.value" class="t-small quiet vsel__found-line">{{ tx('fahrzeug.suche-laeuft') }}</p>

                    <template v-for="block in foundBlocks" :key="block.key">
                        <p v-if="block.title" class="label vsel__found-head">{{ block.title }}</p>
                        <button
                            v-for="row in block.rows"
                            :key="row.key"
                            class="row-item"
                            type="button"
                            :data-vehicle="carOf(row.key)"
                            :disabled="choice.processing || drilling"
                            @click="step(row.key, $event)"
                        >
                            <span class="vsel__main">
                                <span class="vsel__label">
                                    {{ row.label }}
                                    <span v-if="row.blocked" class="tag tag--unknown vsel__flag">{{ ' ' + tx('fahrzeug.daten-unvollstaendig') + ' ' }}</span>
                                </span>
                                <span v-if="row.sub" class="data vsel__sub">{{ row.sub }}</span>
                                <span v-if="row.number" class="data vsel__number">{{ tx('fahrzeug.datensatz-nr-nummer', { nummer: row.number }) }}</span>
                            </span>
                            <span v-if="row.note" class="data vsel__note">{{ row.note }}</span>
                        </button>
                    </template>
                </div>

                <p v-if="nothingFound" class="quiet vsel__empty">
                    {{ tx('fahrzeug.kein-treffer-pruefe-die-schreibweise') }}
                </p>
                <!-- Nothing typed and still nothing: no car is in the shop yet (an emptied test environment) — said as
                     that, never as a miss the visitor caused, and with the one way on that works. -->
                <p v-else-if="rows.length === 0 && query.trim() === ''" class="quiet vsel__empty">
                    {{ tx('fahrzeug.hier-ist-noch-kein-fahrzeug') }}
                    <Link :href="emptyHref">{{ tx('fahrzeug.schreib-uns-welches-auto-du') }}</Link>.
                </p>
            </div>
        </section>
    </div>
</template>

<style scoped>
.vsel {
    display: grid;
    gap: var(--space-5);
    align-items: start;
}

.vsel__col {
    min-width: 0;
}

.vsel__head {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
}

.vsel__title {
    margin: 0;
}

.vsel__back {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: 44px;
    padding-inline: var(--space-2);
    background: transparent;
    border: 0;
    color: var(--blue);
    font-size: var(--text-small);
    font-weight: 700;
    cursor: pointer;
}

.vsel__back :deep(svg) {
    transform: rotate(180deg);
}

.vsel__search {
    position: relative;
    display: flex;
    align-items: center;
    color: var(--ink3);
}

.vsel__search :deep(svg) {
    position: absolute;
    left: var(--space-3);
    pointer-events: none;
}

.vsel__input {
    padding-left: 44px;
}

.vsel__rows {
    margin-top: var(--space-3);
}

.vsel__label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.vsel__flag {
    flex: none;
}

/* The name, and under it Feld K where the row has one: the column that gives way, the note beside it stays. */
.vsel__main {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-width: 0;
    text-align: left;
}

.vsel__main .vsel__label {
    max-width: 100%;
}

/* Two records that read the same in every line shown (D-517): the dataset's number, small and grey. */
.vsel__number {
    display: block;
    font-size: var(--fs-small);
    font-weight: 400;
    line-height: var(--lh-small);
    color: var(--c-ink-3);
}

.vsel__sub {
    font-size: var(--fs-small);
    font-weight: 400;
    line-height: var(--lh-small);
    color: var(--c-ink-2);
    /* Breaks at its spaces, and inside the number only when a line holds nothing else: never shrinks for it. */
    overflow-wrap: break-word;
}

.vsel__note {
    flex: none;
}

.vsel__empty {
    padding: var(--space-4) 0;
}

/* The search's hits under the tree's rows: a line over them, and each place's name over its cars. */
.vsel__found-line {
    margin: var(--space-3) 0 0;
}

.vsel__found-head {
    margin: var(--space-4) 0 var(--space-1);
    color: var(--c-ink-2);
}

.vsel__scan {
    margin-top: var(--space-4);
}

/* "oder" between the two routes: a hairline through the gap, not a heading. */
.vsel__divider {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    color: var(--ink3);
    font-size: var(--text-small);
}

.vsel__divider::before,
.vsel__divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--line);
}

.vsel__keys {
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: var(--space-3);
    margin-top: var(--space-3);
}

/* Its own line, and a full 44px tall: a text-sized link inside a sentence is too small to tap. */
.vsel__helplink {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0;
    background: transparent;
    border: 0;
    color: var(--blue);
    font-size: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
}

.vsel__go {
    margin-top: var(--space-4);
}

.vsel__chooser {
    margin-top: var(--space-5);
}

.vsel__chooser-title {
    margin-bottom: var(--space-3);
}

.vsel__chooser-note {
    margin-bottom: var(--space-3);
    font-size: var(--text-small);
}

/* A list of cars, not an error panel. */
.vsel__candidate {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    width: 100%;
    min-height: 72px;
    padding: var(--space-3);
    margin-bottom: var(--space-2);
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius-sm);
    text-align: left;
    cursor: pointer;
}

@media (hover: hover) and (pointer: fine) {
    .vsel__candidate:hover {
        border-color: var(--ink2);
    }
}

.vsel__candidate-text {
    display: grid;
    gap: var(--space-1);
    min-width: 0;
}

.vsel__candidate-name {
    font-weight: 700;
}

/* A long German word breaks where German breaks it („Höchst-geschwindigkeit:“), never mid-syllable (CHECK-21). */
.vsel__candidate-values {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    hyphens: auto;
    overflow-wrap: break-word;
}

.vsel__candidate-cta {
    flex: none;
}

.vsel__miss {
    margin-top: var(--space-4);
    padding: var(--space-4);
    background: var(--warn-w);
    border-radius: var(--radius-md);
}

.vsel__miss-title {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
    color: var(--warn);
    font-size: var(--text-small);
    font-weight: 700;
}

.vsel__miss-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
}

.vsel__miss-note {
    margin-top: var(--space-3);
}

/*
 * As tabs (#15, D-531): the tab row, then the three routes in one cell — the parent gives the height, the list takes
 * what the drill's head and search leave, and a key-number answer that needs more scrolls inside its own route.
 */
.vsel--tabs {
    container-type: inline-size;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    gap: var(--space-4);
    height: 100%;
    min-height: 0;
}

.vsel--tabs > .vsel__col {
    grid-area: 2 / 1;
    /* The cell's height, whatever the route holds: a long chooser or the document scrolls inside the panel, never out of it. */
    align-self: stretch;
    min-height: 0;
    overflow-y: auto;
}

.vsel--tabs > .vsel__col[data-state='inactive'] {
    visibility: hidden;
}

.vsel--tabs > .vsel__col--drill {
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

/*
 * The other routes take the height the drill sets and scroll inside it: a key-number answer never makes the panel grow
 * (contain: size — their content does not count towards the row).
 */
.vsel--tabs > .vsel__col:not(.vsel__col--drill) {
    contain: size;
}

.vsel--tabs .vsel__head {
    min-height: 44px;
    margin-bottom: var(--space-2);
}

/* The step's name over the list, a size down: the tabs above already say which route this is. */
.vsel--tabs .vsel__title {
    font-size: var(--fs-h4);
    line-height: var(--lh-h4);
}

/*
 * Never fewer than three and a half rows (Storefront 2.1 #19, D-544): the half row says the list scrolls. The rows' own
 * content does not size the panel (contain: size), only this floor does — the panel keeps its height, and grows only where
 * the floor needs it, as beside the „Zuletzt gewählt“ chips.
 */
.vsel--tabs .vsel__rows {
    contain: size;
    flex: 1 1 auto;
    /* A row is 48 px (.row-item): three rows, their gaps and half a fourth. */
    min-height: calc(3.5 * var(--sp-48) + 3 * var(--space-2));
    max-height: none;
    margin-top: var(--space-2);
    /* A short list (one make, or a search that leaves one) keeps its rows at their height, at the top of the room. */
    align-content: start;
}

.vsel--tabs .vsel__keys {
    margin-top: 0;
}

.vsel__tab-short {
    display: none;
}

/* Too narrow for the whole row: the third tab reads „Scannen“; its name stays the full one (WCAG 2.5.3). */
@container (width < 420px) {
    .vsel__tab-long:has(+ .vsel__tab-short) {
        display: none;
    }

    .vsel__tab-short {
        display: inline;
    }
}

/* The key-number column while no vehicle dataset is loaded: one sentence in place of the form. */
.vsel__closed {
    margin: 0;
    color: var(--c-ink-2);
}

/* A long address breaks rather than widening the card past a 320px screen. */
.vsel__doc {
    margin-top: var(--space-4);
}

.vsel__toggle {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
}

/*
 * The key-number route comes first — faster for anyone holding their papers — because it is first in the markup, not
 * because the layout moves it: the order on screen is the order a keyboard and a screen reader meet it. "oder" sits
 * between the two routes. From 900 px the same order stands in three columns.
 */
@media (min-width: 900px) {
    .vsel {
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        gap: var(--space-6);
    }

    .vsel--compact {
        gap: var(--space-5);
    }

    /* As tabs, one route at a time at every width. */
    .vsel--tabs {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-4);
    }

    .vsel__divider {
        flex-direction: column;
        align-self: stretch;
    }

    .vsel__divider::before,
    .vsel__divider::after {
        width: 1px;
        height: auto;
    }
}
</style>
