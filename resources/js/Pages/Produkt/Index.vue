<script setup lang="ts">
/**
 * The product page.
 *
 * Two rules govern it. Configuration NARROWS but never rejects: a size that exists but is not
 * permitted on the chosen car is shown, struck through, with the reason — hiding it would let the
 * customer believe the wheel is not made in that size. And price, stock and verdict change in ONE
 * commit when a size is chosen; they come from the same config object, so there is no frame in
 * which a new price sits beside an old legal answer.
 *
 * The verdict sits directly above the basket button, never beside or below it: the legal status is
 * never separated from the control that acts on it.
 *
 * The panel asks one question before the price: Nur Felgen or Komplettrad (the client's #18). The
 * Komplettrad goes on in its own steps from the size on screen (the Gutachten rework §9), or the page says in one sentence why there
 * is none; the offer travels inside the configuration, so a size change swaps it in the same commit as the price. Switching keeps the
 * finish, the size and the amount of rims.
 *
 * On a phone the price and the button follow the customer down the page once the main button has
 * scrolled away — the one persistent bar the storefront uses, because it is the page's next action.
 *
 * A seeded demonstration model (`demo`) shows "Beispielsortiment" rather than "Auf Lager" and says it
 * cannot be ordered yet. Its basket button stays usable, so the flow can be reviewed; the server
 * refuses the order at the checkout (ACCURACY.md D4).
 *
 * The main photograph opens large in a dialog: a button around the image, focus trapped while it
 * is open, Escape or the close button to leave, focus back on the photograph after.
 */

import { Head, Link, router, useForm, usePage, useRemember } from '@inertiajs/vue3'
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { computed, onBeforeUnmount, onMounted, reactive, ref, toRef, watch } from 'vue'
import AppLayout from '../../Layouts/AppLayout.vue'
import AmountStepper from '../../Components/Product/AmountStepper.vue'
import BuyModeChoice from '../../Components/Product/BuyModeChoice.vue'
import FitmentDetail from '../../Components/Product/FitmentDetail.vue'
import RimifyCheckBox from '../../Components/Fitment/RimifyCheckBox.vue'
import DimensionSelect, { type DimensionGroupView } from '../../Components/Product/DimensionSelect.vue'
import KomplettradRefusal from '../../Components/Product/KomplettradRefusal.vue'
import ProductPhoto from '../../Components/Product/ProductPhoto.vue'
import Icon from '../../Components/Ui/Icon.vue'
import Picture, { type ImageView } from '../../Components/Ui/Picture.vue'
import ValueText from '../../Components/Ui/ValueText.vue'
import { sellable, useConfigurator } from '../../composables/useConfigurator'
import { usePhotoSwap } from '../../composables/usePhotoSwap'
import { priceTerms } from '../../composables/usePriceTerms'
import { useShared } from '../../composables/useShared'
import { claimBottomEdge } from '../../composables/useShell'
import { ABNAHME_REQUIRED, ENTRY_REQUIRED } from '../../fitment/papers'
import { decimal, withUnit } from '../../format'
import { OFFLINE_ADD } from '../../lib/basketAdd'
import { contactHref as contactFormHref } from '../../lib/contact'
import { useVehicleChangeHref } from '../../lib/vehicleChange'
import type { ProduktConfig, ProduktProps } from '../../types/pages'
import { setSummary } from '../Komplettrad/komplettradFlow'

import { useShopText } from '../../composables/useShopText'
import TEXTS_PRODUKT from '../../../texts/shop/produkt.json'

const tx = useShopText(TEXTS_PRODUKT)
defineOptions({ layout: AppLayout })

/** The load rating per wheel travels with each configuration; null where none is verified. */
type RatedConfig = ProduktConfig & { maxLoadKg?: number | null }

const props = defineProps<ProduktProps & { demo?: boolean; acceptance?: boolean }>()

const shared = useShared()
const terms = computed(() => priceTerms(shared.value.smallBusiness === true))
const page = usePage()
/*
 * The address decides what the page opens on: `groesse` in a link — the RIMIFY-Check's „Alles zur Felge“ — the size it answered
 * (CHECK-13), which names its colour too; else `ausfuehrung`. Back brings the props of the first load under the address as it was
 * left, so the first finish of the props is only what is left where the address names neither (the interaction review of Phase 3).
 */
const linked = new URL(page.url ?? '/', 'http://localhost').searchParams
const linkedSize = Number(linked.get('groesse')) || null
const linkedFinish = props.finishes.find((item) => item.id === Number(linked.get('ausfuehrung')))?.id ?? null
/* A set named in the link names its colour too. */
const linkedSetFinish = (props.wheelSets ?? []).find((item) => item.key === linked.get('satz'))?.finishId ?? null
const openingFinish = props.configs.find((item) => item.id === linkedSize)?.finishId ?? linkedSetFinish ?? linkedFinish ?? props.finishes[0]?.id ?? 0
/*
 * Nur Felgen or Komplettrad (the client's #18): one choice in the panel, and switching keeps everything else — the finish, the size
 * and the amount of rims. The Komplettrad goes on in its own steps from the size on screen (the Gutachten rework §9): tyres, extras,
 * basket. Here it is only said whether there is one, why not, and from what price.
 */
type Mode = 'felgen' | 'komplettrad'

/* Back finds what the address does not hold as it was left: kept in the history entry, per product. A link opens on the mode it
 * names (`modus=komplettrad`, D-529) — read from the address the server rendered too, so both draw the same page. */
const kept = useRemember(reactive({ mode: (linked.get('modus') === 'komplettrad' ? 'komplettrad' : 'felgen') as Mode, amount: 4 }), `produkt-${props.product.modelId}`) as { mode: Mode; amount: number }
const mode = toRef(kept, 'mode')
const isSet = computed(() => mode.value === 'komplettrad')

/* Front and rear different only as Kompletträder (D-529, Storefront 2.1 item 16): „Nur Felgen“ offers single sizes alone. */
const config = useConfigurator(() => props.configs, openingFinish, linkedSize, () => props.openOn ?? {}, () => props.wheelSets ?? [], linked.get('satz'), () => isSet.value)

const finish = computed(() => props.finishes.find((f) => f.id === config.finishId.value) ?? null)
const selected = computed(() => config.selected.value)
/* Two versions, front and rear, bought as one (the client's fourth change): what the price, the answer and the button then speak for. */
const chosenSet = computed(() => config.selectedSet.value)
/* „Nur Felgen“ with a set the papers name for this colour: said once, with the way to it (D-529). */
const setsElsewhere = computed(() => !isSet.value && (props.wheelSets ?? []).some((set) => set.finishId === config.finishId.value))
/*
 * „Nur Felgen“ on a version the car may have on one axle only — where the colour has no other (D-529): not sold alone, so no
 * answer of its own either, which would say „Freigegeben“ for one axle beside a button that stays off (D-425). Its axle, and the way on.
 */
const axleOnlyHere = computed(() => !isSet.value && selected.value?.onlyInSet === true)
const axleOnlyLine = computed(() => {
    const axle = config.others.value.find((other) => other.id === selected.value?.id)?.axle ?? null

    return `Diese Ausführung ist für dein Fahrzeug ${axle === null ? 'nur für eine Achse' : axle === 'vorne' ? 'nur für die Vorderachse' : 'nur für die Hinterachse'} freigegeben.`
})
/* What the panel answers for: the set, or the version on screen. */
const offerNow = computed(() => chosenSet.value ?? selected.value)

/*
 * D-487 (the client's round of 18.11.2026, item 3): with „Kompletträder“ chosen, the rim's plain green answer is not what
 * the customer buys — the combination with its tyres is, and the steps say that one in full before anything is added. So
 * the box makes way for its two links. Anything but plain green stays: an Auflage, a colour, an open half, a no.
 */
// No Auflage, no Hinweis: plain green. `hint` is not read — the server sends „yellow“ for every verdict without a coded
// Auflage (FitmentVerdict::hintColour), PERMITTED ones included, so it cannot tell plain green apart (D-487).
const plainGreenForSet = computed(() => {
    const verdict = offerNow.value?.verdict

    return isSet.value && shared.value.vehicle !== null && verdict?.status === 'PERMITTED'
        && (verdict.conditions ?? []).length === 0 && verdict.notesOnly !== true
})

/*
 * The version a person chose stays in the address, beside the car (the Gutachten rework §8): a link opens on it and Back
 * finds it. Only then, so the address names a choice and never the page's own opening size. Through Inertia, or Back would
 * restore the address the page opened with (useEtRechner).
 */
watch([config.finishId, config.configId, config.setKey, mode], ([finishId, configId, setKey, chosenMode]) => {
    const url = new URL(window.location.href)

    if (chosenMode === 'komplettrad') {
        url.searchParams.set('modus', 'komplettrad')
    } else {
        url.searchParams.delete('modus')
    }

    if (setKey === null) {
        url.searchParams.delete('satz')
    } else {
        url.searchParams.set('satz', setKey)
    }

    url.searchParams.set('ausfuehrung', String(finishId))

    if (configId === null) {
        url.searchParams.delete('groesse')
    } else {
        url.searchParams.set('groesse', String(configId))
    }

    router.replace({ url: url.pathname + url.search + url.hash, preserveScroll: true, preserveState: true })
})

/* The others are asked for; a version the car may not have that is on the page already is said at once, never swapped. */
const othersAsked = ref(false)
const selectedIsOther = computed(() => config.others.value.some((other) => other.id === selected.value?.id))
const othersShown = computed(() => othersAsked.value || selectedIsOther.value)

watch([config.finishId, () => selected.value?.diameterIn], () => {
    othersAsked.value = false
})

/* In words true for each: ruled out by a paper, no approval on record, or a paper that names the car with something still open (D-383, D-405, R-17). */
const STANDING_WORD = { refused: 'nicht freigegeben', none: 'keine Freigabe vorliegend', open: 'noch nicht bestätigt', axle: 'nur für eine Achse freigegeben' } as const
/* A version for one axle, named by it where the record says which (D-529). */
const AXLE_WORD = { vorne: 'nur für die Vorderachse freigegeben', hinten: 'nur für die Hinterachse freigegeben' } as const

const othersLine = computed(() => {
    const count = (standing: string): number => config.others.value.filter((other) => other.standing === standing).length
    // „Weitere“ only beside versions on the page: with none shown there is nothing for it to add to.
    const more = config.versions.value.length > 0 ? 'weitere ' : ''
    const stated = (n: number, word: string): string => `${n} ${more}${n === 1 ? 'Ausführung ist' : 'Ausführungen sind'} für dein Fahrzeug ${word}`
    const none = count('none')
    const parts = [
        count('refused') > 0 ? stated(count('refused'), 'nicht freigegeben') : '',
        none > 0 ? `für ${none} ${more}${none === 1 ? 'Ausführung' : 'Ausführungen'} liegt uns für dein Fahrzeug keine Freigabe vor` : '',
        count('open') > 0 ? stated(count('open'), 'noch nicht bestätigt') : '',
        count('axle') > 0 ? stated(count('axle'), 'nur für eine Achse freigegeben') : '',
    ].filter(Boolean)
    const line = parts.join('; ')

    return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`
})

/**
 * GPSR's electronic address: a web address as its link, an e-mail address as text to copy — no button on the shop opens
 * a mail program (the client's #26); the maker's address is the maker's, so it cannot lead to our contact form either.
 */
function webAddress(contact: string): string | null {
    return /^https?:\/\//i.test(contact.trim()) ? contact.trim() : null
}

/* Where the maker's details are missing, a question to us goes through the contact form (#26). */
const askAboutMaker = computed(() =>
    contactFormHref({ subject: `Herstellerangaben: ${props.product.brandName} ${props.product.modelName}`, from: page.url })
)

/*
 * Finding 103: the tyres a customer wants checked by hand — the contact form with this wheel and size as the subject and
 * this page as where they wrote from; the chosen car is ticked there by itself.
 */
const askAboutTyres = computed(() =>
    contactFormHref({
        subject: `Wunschreifen prüfen: ${props.product.brandName} ${props.product.modelName}${selected.value ? `, ${selected.value.sizeLabel}` : ''}`,
        from: page.url,
    })
)

/* The finish's photographs: the front view (the manifest itself), then its other angles. */
const shots = computed<ImageView[]>(() => {
    const image = finish.value?.image ?? null

    if (image === null) {
        return []
    }

    const { views = [], ...front } = image

    return [{ ...front, label: front.label ?? 'Ansicht von vorn' }, ...views]
})
const shotIndex = ref(0)
const shot = computed(() => shots.value[shotIndex.value] ?? null)
/* What the frame shows: the asked view once it can paint at once, the one before it until then (D-530). */
const photo = usePhotoSwap(() => shots.value, () => shot.value)
const shown = photo.shown
const photoRoot = photo.root
// An uploaded photo carries the sentence the admin wrote for it; a studio shot is named by its angle.
const shotAlt = computed(() => shown.value?.alt ?? `${props.product.brandName} ${props.product.modelName} in ${finish.value?.name ?? ''}, ${shown.value?.label ?? ''}`)

/*
 * A photograph shows the wheel whose approval is stamped on it (the manifest's `stamp`). Where the size on
 * screen carries another number, the page says which size the picture is of: the Borbet DB8GT2's photographs
 * are of the 18-inch wheel (KBA 53841), and the 19-inch has its own approval, ABE 55255 (Block D, item 12).
 */
const photoNote = computed(() => {
    const stamp = finish.value?.image?.stamp
    const current = selected.value

    if (!stamp || current === null || !current.kbaNumber || current.kbaNumber === stamp) {
        return null
    }

    const pictured = props.configs.find((c) => c.kbaNumber === stamp)

    return pictured ? `Abbildung zeigt die ${decimal(pictured.diameterIn, Number.isInteger(pictured.diameterIn) ? 0 : 1)}-Zoll-Ausführung.` : null
})

/*
 * Why a size is struck through, as true as the answer behind it (R-07): „nicht freigegeben“ only where a
 * document says no; where we hold no answer for the car, that is what is said.
 */
const blockedNote = computed(() => {
    const standings = new Set(config.sizes.value.flatMap((s) => s.standings))

    if (standings.has('axle') && standings.size === 1) {
        return 'Durchgestrichene Größen sind für dein Fahrzeug nur für eine Achse freigegeben.'
    }

    const refused = standings.has('refused')
    const none = standings.has('none')
    const open = standings.has('open')

    if (refused && none) {
        return open
            ? 'Durchgestrichene Größen: für dein Fahrzeug nicht freigegeben, keine Freigabe vorliegend oder noch nicht bestätigt.'
            : 'Durchgestrichene Größen sind für dein Fahrzeug nicht freigegeben, oder uns liegt für sie keine Freigabe vor.'
    }

    if (refused) {
        return `Durchgestrichene Größen sind für dein Fahrzeug nicht freigegeben${open ? ', oder wir können sie noch nicht bestätigen.' : '.'}`
    }

    if (none) {
        return `Für durchgestrichene Größen liegt uns für dein Fahrzeug keine Freigabe vor${open ? ', oder wir können sie noch nicht bestätigen.' : '.'}`
    }

    return open ? 'Durchgestrichene Größen können wir für dein Fahrzeug noch nicht bestätigen.' : null
})

/*
 * Grey is not struck through (finding 103): the wheel is approved for the car and only the tyre size is unconfirmed.
 * The legend says the difference in plain words — unverified is neither forbidden nor unavailable.
 */
const unconfirmedNote = computed(() =>
    config.sizes.value.some((s) => s.unconfirmed)
        ? 'Grau markierte Größen können wir für dein Fahrzeug noch nicht bestätigen. Das heißt nicht, dass sie unzulässig sind, sondern dass uns die Unterlagen dazu fehlen.'
        : null
)

// Another finish starts on its own front view.
watch(
    () => config.finishId.value,
    () => {
        shotIndex.value = 0
    }
)

const reviews = computed(() => props.reviews ?? [])

function starsLabel(n: number): string {
    return n === 1 ? '1 von 5 Sternen' : `${n} von 5 Sternen`
}

/* What a car is chosen for comes back here: to this wheel and this version. */
const carHref = useVehicleChangeHref()

/* The large view of the photograph on screen. */
const zoomOpen = ref(false)

const basket = useForm({
    kind: 'WHEEL' as const,
    wheelConfigId: 0,
    /* A set: the rear axle's version, and `wheelConfigId` the front's. */
    rearWheelConfigId: null as number | null,
    tyreVariantId: null as number | null,
    quantity: 4,
    /* The car this page answers for: an add under another, chosen meanwhile in another window, is refused rather than made for it. */
    vehicleId: null as number | null,
})
const offline = ref(false)


/*
 * A1 (the operator's brief of 22.11.2026, D-509), behind the D6 switch and off: one dropdown of every dimension for Nur
 * Felgen and of every combination for Kompletträder, in place of the chips and tiles. It lists what the configurator offers
 * and calls its own select functions, so the query state, the mode, the verdict, the basket and the Komplettrad flow are the
 * chips' own; a version the car may not have stands disabled with its reason, a set only whole — never one the paper lacks.
 */
const d6 = computed(() => shared.value.switches?.d6 === true)
const d6Value = computed(() => (chosenSet.value !== null ? `s:${chosenSet.value.key}` : selected.value !== null ? `v:${selected.value.id}` : null))
const d6Groups = computed<DimensionGroupView[]>(() => {
    const marks = (inStock: boolean, unconfirmed: boolean): string[] => [inStock ? '' : 'auf Anfrage', unconfirmed ? 'noch nicht bestätigt' : ''].filter((m) => m !== '')
    // Their own group across every diameter: each names its diameter, as the groups above do.
    const struck = config.dimensions.value.flatMap((group) => group.others.map((v) => ({ value: `v:${v.id}`, text: `${group.label} Zoll · ${v.label} – ${v.axle ? AXLE_WORD[v.axle] : v.standing ? STANDING_WORD[v.standing] : 'nicht wählbar'}`, disabled: true })))
    // One unit in one list (D-515): Nur Felgen prices a rim and a set its four rims; a Komplettrad option its lowest four
    // wheels, and a set of two versions — priced only with its tyres — says so instead of a unit of its own.
    const sets = config.sets.value.map((set) => ({ value: `s:${set.key}`, text: [set.label, isSet.value ? 'Preis nach der Reifenwahl' : `${set.price} für 4 Felgen`, ...marks(set.inStock, false)].join(' · ') }))
    const groups: DimensionGroupView[] = []

    if (!isSet.value) {
        for (const group of config.dimensions.value) {
            if (group.versions.length > 0) {
                groups.push({ label: `${group.label} Zoll`, options: group.versions.map((v) => ({ value: `v:${v.id}`, text: [v.label, `${v.config.price} pro Felge`, ...marks(v.config.inStock, v.unconfirmed)].join(' · ') })) })
            }
        }
    } else {
        // By diameter, as Nur Felgen: a version is named by its width, ET and Lochkreis, and its diameter is the group's.
        for (const group of config.dimensions.value) {
            const four = group.versions.map((v) => {
                const offer = setSummary(v.config)

                return { value: `v:${v.id}`, text: [`4 × ${v.label}`, offer.fromForFour !== null ? `ab ${offer.fromForFour} für 4 Räder` : offer.refusal !== null ? 'kein Komplettrad' : '', ...marks(v.config.inStock, v.unconfirmed)].filter((t) => t !== '').join(' · ') }
            })

            if (four.length > 0) {
                groups.push({ label: `${group.label} Zoll · vier gleiche Räder`, options: four })
            }
        }
    }

    if (sets.length > 0) {
        groups.push({ label: 'Vorne und hinten verschieden', options: sets })
    }

    if (struck.length > 0) {
        groups.push({ label: 'Nicht für dein Fahrzeug', options: struck })
    }

    return groups
})

function onD6(value: string): void {
    if (value.startsWith('s:')) {
        const set = config.sets.value.find((item) => item.key === value.slice(2))

        if (set !== undefined) {
            config.selectSet(set)
        }

        return
    }

    const option = config.dimensions.value.flatMap((group) => group.versions).find((v) => `v:${v.id}` === value)

    if (option !== undefined) {
        config.selectVariant(option)
    }
}
const setOffer = computed(() => setSummary(offerNow.value as ProduktConfig | null))
const setFrom = computed(() => setOffer.value.from)
const setFromUnit = computed(() => setOffer.value.fromUnit)
/* No „mit Montage“ above „Ohne Montage und Auswuchten“: where nobody has named the fee, the figure holds none. */
const setWords = computed(() => (setOffer.value.priceOpen ? 'Komplettrad' : 'Komplettrad mit Montage'))
const komplettradHref = computed(() => {
    if (chosenSet.value !== null) {
        return `/komplettraeder?groesse=${chosenSet.value.frontId}&hinten=${chosenSet.value.rearId}`
    }

    return selected.value ? `/komplettraeder?groesse=${selected.value.id}` : '/felgen'
})

/* A refusal of the last add belongs to the choice it was made under: another mode or size starts clean (PDP-09). */
watch([mode, () => selected.value?.id, config.setKey], () => {
    basket.clearErrors()
    offline.value = false
})

/*
 * How many rims (#17): four preselected — a car takes four — and the price beside it is the server's figure for that
 * amount (`amounts`, LinePrice, D-102): the page picks a number, it never multiplies one. The button adds exactly the
 * amount on screen; before, it added four under one rim's price without a word (the client's #14).
 */
const amount = toRef(kept, 'amount')

/* The Radtypenbezeichnung beside the name only where the name does not already hold it (D-298). */
const designationApart = computed(() => {
    const designation = props.product.typeDesignation?.trim() ?? ''

    return designation !== '' && !`${props.product.brandName} ${props.product.modelName}`.toLocaleLowerCase('de-DE').includes(designation.toLocaleLowerCase('de-DE'))
})

/* No count caps the amount (his admin item 7, D-299): a size is available or not, and any amount the page offers goes. */
const maxAmount = computed(() => {
    const offered = selected.value?.amounts?.map((a) => a.quantity) ?? []

    return Math.max(1, ...offered)
})

// A size that offers fewer amounts than the one chosen brings the amount down to what it offers; one that offers none is no answer.
watch(maxAmount, (max) => {
    if ((selected.value?.amounts?.length ?? 0) > 0) {
        amount.value = Math.min(Math.max(1, amount.value), max)
    }
}, { immediate: true })

// Another amount is another choice too: a refusal about the shelf was about the amount it was made with (PDP-09).
watch(amount, () => basket.clearErrors())

const amountPrice = computed(() => selected.value?.amounts?.find((a) => a.quantity === amount.value) ?? null)

/*
 * `4 × 229,00 € = 916,00 €` (the operator's wording for the client's #17): the amount, one rim's price and the total in
 * one line, so the figure beside the stepper can never be read as one rim's. Both prices are the server's — the line
 * shows the sum, it does not compute it.
 */
const amountNote = computed(() => {
    const current = selected.value

    if (current === null || amountPrice.value === null) {
        return `pro Felge, ${terms.value.note}`
    }

    return `${amount.value} × ${current.price} = ${amountPrice.value.text}, ${terms.value.note}`
})

/*
 * A size not available (his admin item 7, D-350): „Anfrage“ takes the basket button's place — the contact form, its
 * subject the rim, the size and the ET from the server, the car ticked there by itself.
 */
const enquiryHref = computed(() => {
    const current = offerNow.value

    // A version the car may not have is nothing to enquire about.
    return current === null || current.inStock || !current.enquiry || selectedIsOther.value ? null : contactFormHref({ subject: current.enquiry, from: page.url })
})

/*
 * The availability tag — available or not, never a count (his admin item 7, D-299). Demo stock is example data, so it
 * never reads as „Verfügbar“ — and never in the colour that means a positive answer.
 */
const stockLabel = computed(() => {
    const inStock = offerNow.value?.inStock === true

    if (props.demo === true) {
        return inStock ? 'Beispielsortiment' : 'Beispielsortiment · nicht verfügbar'
    }

    return inStock ? 'Verfügbar' : 'Nicht verfügbar'
})

/*
 * A size not available: the way on, in one sentence under its tag — another size or colour, where one can be bought
 * (D-304). With a car chosen, only one the shop sells for that car counts: a struck size is no way on.
 */
const unavailableHint = computed(() => {
    const current = offerNow.value

    if (current === null || current.inStock) {
        return ''
    }

    // A set is another choice only where sets are on offer: as Kompletträder (D-529).
    if (props.configs.some((c) => c.id !== selected.value?.id && c.inStock && sellable(c)) || (isSet.value && (props.wheelSets ?? []).some((set) => set.key !== chosenSet.value?.key && set.inStock))) {
        return 'Wähl eine andere Größe oder Farbe.'
    }

    return current.verdict === null
        ? 'Diese Felge ist zurzeit in keiner Größe oder Farbe verfügbar.'
        : 'Für dein Fahrzeug ist diese Felge zurzeit in keiner anderen Größe oder Farbe verfügbar.'
})

const stockTone = computed(() => {
    if (props.demo === true) {
        return 'tag--unknown'
    }

    return offerNow.value?.inStock === true ? 'tag--ok' : 'tag--danger'
})

/*
 * The figures under „Felgendetails“: the version on screen, or both of a set, each under its axle's name.
 *
 * The Mittenlochbohrung is not a property of the rim alone (client, 2026-09-23): the approval
 * states its own bore for the vehicle it covers, and that is the number a customer with a chosen
 * car must read. So the details carry up to two rows, each named after what it is — the document's
 * figure for this car, and the rim's own — and never one row that could be taken for both.
 *
 * `centreBore` on the verdict is null when the covering documents state no bore (`UNSTATED`) or
 * state different ones (`CONFLICTING`). Neither case borrows the rim's figure: the page says what
 * it knows and leaves the gap open (CLAUDE.md §2). With a car chosen, the rim's own figure is named
 * as the rim's, so it cannot read as the car's. A load rating shows only where somebody verified one.
 */
function specView(config: ProduktConfig, title: string | null) {
    const kg = (config as RatedConfig).maxLoadKg
    const grams = config.weightG

    return {
        title,
        config,
        documentBore: config.verdict?.centreBore ?? null,
        boreConflict: config.verdict?.centreBoreSource === 'CONFLICTING',
        rimBoreLabel: config.verdict ? 'Mittenlochbohrung der Felge' : 'Mittenlochbohrung',
        maxLoad: typeof kg === 'number' && kg > 0 ? withUnit(decimal(kg, 0), 'kg') : null,
        weight: grams === null || grams === undefined ? null : withUnit(decimal(grams / 1000, 1), 'kg'),
    }
}

const specViews = computed(() => {
    const set = chosenSet.value
    const versionOf = (id: number): ProduktConfig | undefined => props.configs.find((config) => config.id === id)

    if (set !== null) {
        const front = versionOf(set.frontId)
        const rear = versionOf(set.rearId)

        if (front !== undefined && rear !== undefined) {
            return [specView(front, 'Vorne'), specView(rear, 'Hinten')]
        }
    }

    return selected.value === null ? [] : [specView(selected.value, null)]
})

const canBuy = computed(() => {
    const current = offerNow.value

    if (current === null || !current.inStock) {
        return false
    }

    // A version sold only within a set, with no set on offer: nothing to add.
    if (chosenSet.value === null && selected.value?.onlyInSet === true) {
        return false
    }

    // A Komplettrad goes on in its steps, not from this button.
    if (isSet.value) {
        return false
    }

    // With no vehicle the wheel can still be bought — RIMIFY simply makes no claim about it. With a
    // vehicle, an unsellable verdict is a hard stop — save the rim alone, where it sells while the tyres wait for the
    // car's papers and the wheel's approval does not (D-289).
    return current.verdict === null || current.verdict.sellable || current.verdict.rimSellable === true
})

const buyLabel = computed(() => {
    if (basket.processing) {
        return 'Wird hinzugefügt …'
    }

    // Not available: the tag above says so and the sentence under it the way on, so the button keeps its own words
    // and is only switched off — never „Nicht verfügbar“ said twice.
    if (offerNow.value !== null && !offerNow.value.inStock) {
        return 'In den Warenkorb'
    }

    if (isSet.value) {
        return 'Komplettrad gerade nicht möglich'
    }

    return 'In den Warenkorb'
})

/* The price beside the button, and its line: the rims of the amount chosen, or what a Komplettrad starts from. */
const shownPrice = computed(() => {
    if (isSet.value) {
        return setFrom.value === null ? null : `ab ${setFrom.value}`
    }

    if (chosenSet.value !== null) {
        return chosenSet.value.price
    }

    return amountPrice.value?.text ?? selected.value?.price ?? config.fromPrice.value
})

const shownNote = computed(() => {
    if (!isSet.value) {
        return chosenSet.value !== null ? `${chosenSet.value.priceNote}, ${terms.value.note}` : amountNote.value
    }

    return setFrom.value === null ? '' : `${setFromUnit.value}, ${setWords.value}, ${terms.value.note}`
})

const addError = computed(() => basket.errors.tyreVariantId ?? basket.errors.wheelConfigId ?? basket.errors.quantity ?? (offline.value ? OFFLINE_ADD : null))

function addToBasket(): void {
    // One add at a time: a second press while the first is on its way does nothing.
    if (selected.value === null || !canBuy.value || basket.processing) {
        return
    }

    basket.wheelConfigId = chosenSet.value?.frontId ?? selected.value.id
    basket.rearWheelConfigId = chosenSet.value?.rearId ?? null
    basket.tyreVariantId = null
    basket.quantity = chosenSet.value !== null ? 2 : amount.value
    basket.vehicleId = shared.value.vehicle?.id ?? null
    offline.value = false
    // The address the page has by the time the answer comes: a version picked meanwhile stays in it.
    basket.post('/warenkorb', {
        preserveScroll: true,
        preserveUrl: true,
        onNetworkError: () => {
            offline.value = true

            return false
        },
    })
}

/* The sticky bar appears only once the main button has left the screen. */
const buyButton = ref<HTMLElement | null>(null)
const buyVisible = ref(true)
let observer: IntersectionObserver | null = null

onMounted(() => {
    if (buyButton.value === null || typeof IntersectionObserver === 'undefined') {
        return
    }

    observer = new IntersectionObserver(([entry]) => {
        buyVisible.value = entry?.isIntersecting ?? true
    })
    observer.observe(buyButton.value)
})

onBeforeUnmount(() => observer?.disconnect())

/* While the bar shows, it owns the bottom edge and the compare tray steps aside (PDP-02). No one action, no bar. */
const stickyShown = computed(() => !buyVisible.value && Boolean(selected.value))
claimBottomEdge(() => stickyShown.value)
</script>

<template>
    <Head :title="`${product.brandName} ${product.modelName}`" />

    <!-- D-493 (the client's annotated release 43): the content starts higher — less room above the crumbs and under them. -->
    <section class="section-dense pdp-page">
        <div class="wrap">
            <nav class="pdp__crumbs t-small" aria-label="Brotkrumen">
                <Link href="/">{{ tx('produkt.startseite') }}</Link>
                <span aria-hidden="true">/</span>
                <Link href="/felgen">{{ tx('produkt.felgen') }}</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page" translate="no">{{ product.brandName }} {{ product.modelName }}</span>
            </nav>

            <div class="pdp">
                <!-- Gallery: the selected finish's own studio photograph, with a thumbnail per
                     further angle — only real shots, never drawings posing as three views. A
                     finish without a photograph is drawn, alone. The finish is chosen once, with
                     the swatches in the purchase panel. -->
                <div class="pdp__gallery">
                    <div class="well pdp__well" :class="{ 'pdp__well--photo': shown }">
                        <!-- The photograph is its own button: it opens the large view. Every view of the finish stands in it,
                             stacked; the one on screen changes only once the next is decoded (D-530). -->
                        <button
                            v-if="shown"
                            ref="photoRoot"
                            type="button"
                            class="pdp__zoom"
                            aria-haspopup="dialog"
                            :aria-label="`Foto vergrößern: ${shotAlt}`"
                            @click="zoomOpen = true"
                        >
                            <Picture
                                v-for="view in photo.layers.value"
                                :key="view.name"
                                :data-layer="view.name"
                                :image="view"
                                :alt="view.name === shown.name ? shotAlt : ''"
                                :aria-hidden="view.name === shown.name ? undefined : 'true'"
                                sizes="(min-width: 900px) 56vw, 100vw"
                                :eager="view.name === shots[0]?.name"
                                :soon="view.name !== shots[0]?.name"
                                class="pdp__picture"
                                :class="{ 'pdp__picture--on': view.name === shown.name }"
                            />
                        </button>
                        <ProductPhoto
                            v-else
                            :spokes="product.spokes"
                            :finish="finish?.artFinish ?? 'graphite'"
                            :size="560"
                        />
                    </div>

                    <div v-if="shots.length > 1" class="pdp__thumbs" role="group" aria-label="Ansichten">
                        <button
                            v-for="(view, i) in shots"
                            :key="view.name"
                            type="button"
                            class="pdp__thumb"
                            :aria-pressed="i === shotIndex"
                            :aria-label="view.label"
                            @click="shotIndex = i"
                        >
                            <!-- On the first screen beside the photograph: loaded at once, after it (the image rule). -->
                            <Picture :image="view" alt="" sizes="72px" soon class="pdp__thumb-picture" />
                        </button>
                    </div>

                    <p v-if="photoNote" class="t-small quiet pdp__photo-note">{{ photoNote }}</p>

                    <!-- The large view. Reka traps the focus, closes on Escape and on the scrim,
                         and hands the focus back to the photograph. -->
                    <DialogRoot v-model:open="zoomOpen">
                        <DialogPortal>
                            <DialogOverlay class="overlay" />
                            <DialogContent class="dialog pdp-zoom" aria-describedby="">
                                <div class="dialog__head">
                                    <DialogTitle class="pdp-zoom__title">{{ shotAlt }}</DialogTitle>
                                    <DialogClose class="icon-btn dialog__close" aria-label="Schließen">
                                        <Icon name="close" :size="24" />
                                    </DialogClose>
                                </div>
                                <div class="pdp-zoom__frame">
                                    <Picture
                                        v-if="shown"
                                        :key="`zoom-${shown.name}`"
                                        :image="shown"
                                        :alt="shotAlt"
                                        sizes="(min-width: 900px) 80vw, 100vw"
                                        eager
                                        class="pdp-zoom__picture"
                                    />
                                </div>
                            </DialogContent>
                        </DialogPortal>
                    </DialogRoot>
                </div>

                <!-- The purchase panel. The H1 names the brand; no eyebrow repeats it above. -->
                <div class="pdp__buy">
                    <!-- The brand, the model and the type designation are names and codes, never
                         words: a page translator would turn them into English. -->
                    <h1 class="t-h1" translate="no">{{ product.brandName }} {{ product.modelName }}</h1>
                    <!-- One line under the name (D-493): „Felge DB8GT2-8518“ — only where the name does not hold it already (D-298). -->
                    <p v-if="designationApart" class="data pdp__type">{{ tx('produkt.felge') }} <ValueText :text="product.typeDesignation ?? ''" whole /></p>
                    <!-- Stars typed in the admin (#19, D-344, D-345), only ever beside the shop's sentence about them: no
                         link, for there are no reviews here to lead to, and never called a checked purchase.
                         Otherwise the buyers' stars, computed from their reviews alone (D-103), leading to them; until
                         there are any, what the page can prove instead — never an empty row of stars. -->
                    <p v-if="product.statedRating" class="stars pdp__rating pdp__rating--stated" data-stated-rating>
                        <!-- One line in the source, so the spaces between the parts stay: the sentence runs on beside the
                             stars and wraps back to the edge, as a sentence does. -->
                        <span class="stars__glyph" aria-hidden="true">★</span> <span class="tabular"><ValueText :text="product.statedRating.label" /></span><span class="pdp__rating-origin">{{ ' – ' + product.statedRating.disclosure }}</span>
                    </p>
                    <a v-else-if="product.rating !== null && product.ratingCount > 0" href="#bewertungen" class="stars pdp__rating">
                        <span class="stars__glyph" aria-hidden="true">★</span>
                        <span class="tabular"><ValueText :text="product.ratingLabel ?? ''" /></span>
                    </a>

                    <div class="pdp__block">
                        <!-- The colour's name stands on its button; the label says what the buttons are (D-493). -->
                        <span class="label">{{ tx('produkt.farbe') }}</span>
                        <div class="pdp__swatches">
                            <button
                                v-for="item in finishes"
                                :key="item.id"
                                class="pdp__swatch"
                                :class="{ 'pdp__swatch--on': item.id === config.finishId.value }"
                                type="button"
                                :aria-pressed="item.id === config.finishId.value"
                                @click="config.selectFinish(item.id)"
                            >
                                <!-- The finish's real colour is catalogue data, not a design
                                     value, so it arrives as a custom property from the row — and
                                     the style inventory is told not to hold it to the palette. -->
                                <span class="pdp__dot" data-qa-ignore :style="item.hex ? { '--swatch': item.hex } : undefined" />
                                <span translate="no">{{ item.name }}</span>
                            </button>
                        </div>
                        <!-- Never a swap in silence: what the person chose, and what stands there instead. -->
                        <p v-if="config.colourLacks.value && selected" class="t-small pdp__colour-note" role="status">In <span translate="no">{{ finish?.name }}</span> führen wir <ValueText :text="config.colourLacks.value.fullLabel" /> {{ tx('produkt.nicht-du-siehst-stattdessen') }} <ValueText :text="selected.fullLabel" />.</p>
                    </div>

                    <!-- A1 (D-509), behind the D6 switch: one dropdown for every dimension or combination; off, the chips and tiles below. -->
                    <div v-if="d6" id="groessen" class="pdp__block pdp__d6">
                        <DimensionSelect id="pdp-d6" :label="isSet ? 'Kombination' : 'Ausführung'" :groups="d6Groups" :model-value="d6Value" @update:model-value="onD6" />
                        <p v-if="!isSet && !chosenSet" class="price-note pdp__version-terms">Preise pro Felge, {{ terms.note }}</p>
                        <p v-if="!hasVehicle" class="t-small pdp__version-hint pdp__version-hint--car">
                            <Icon name="car" :size="20" />
                            <span>Wähle dein Fahrzeug, dann zeigen wir nur die Ausführungen, die dafür freigegeben sind.</span>
                        </p>
                        <p v-if="selected && !chosenSet" class="t-small quiet pdp__chosen">{{ tx('produkt.gewaehlt') }} <ValueText :text="selected.fullLabel" /></p>
                    </div>
                    <template v-else>
                        <!-- `#groessen`: where the compare page's "Größe wählen" lands. -->
                        <div id="groessen" class="pdp__block">
                            <span class="label">Durchmesser (<span translate="no">{{ tx('produkt.zoll') }}</span>)</span>
                            <div class="chip-row pdp__chips">
                                <button
                                    v-for="size in config.sizes.value"
                                    :key="size.diameter"
                                    class="chip"
                                    :class="{
                                        'chip--on': chosenSet ? chosenSet.diameters.includes(size.diameter) : selected?.id === size.config.id,
                                        'chip--blocked': size.blocked,
                                        'chip--unconfirmed': size.unconfirmed,
                                    }"
                                    type="button"
                                    :disabled="size.blocked"
                                    :aria-pressed="chosenSet ? chosenSet.diameters.includes(size.diameter) : selected?.id === size.config.id"
                                    :title="size.reason ?? undefined"
                                    @click="config.selectSize(size)"
                                >
                                    <!-- The number only: `title` carries the German reason a size is
                                     blocked, and a marked button would keep that untranslated too. -->
                                    <span translate="no">{{ size.label }}</span>
                                </button>
                            </div>

                            <!-- Shown, not hidden: it tells the customer something true about their car. -->
                            <p v-if="blockedNote" class="t-small quiet pdp__note">{{ blockedNote }}</p>
                            <p v-if="unconfirmedNote" class="t-small quiet pdp__note" data-note="unconfirmed">{{ unconfirmedNote }}</p>
                        </div>

                        <!-- Two versions a paper names for the car, front and rear (the client's fourth change): one thing to buy, two and two, each at its own price. -->
                        <div v-if="config.setsHere.value.length" class="pdp__block pdp__sets" data-wheel-sets>
                            <span id="pdp-sets-label" class="label">{{ tx('produkt.satz-vorne-und-hinten-verschieden') }}</span>
                            <div class="pdp__versions" role="group" aria-labelledby="pdp-sets-label">
                                <button
                                    v-for="item in config.setsHere.value"
                                    :key="item.key"
                                    class="pdp__version pdp__version--set"
                                    :class="{ 'pdp__version--on': chosenSet?.key === item.key }"
                                    type="button"
                                    :aria-pressed="chosenSet?.key === item.key"
                                    @click="config.selectSet(item)"
                                >
                                    <span class="pdp__version-spec" translate="no"><span v-for="axle in item.axles" :key="axle" class="pdp__version-axle">{{ axle }}</span><span class="pdp__version-bolt">{{ item.bolt }}</span></span>
                                    <span class="pdp__version-price" translate="no">{{ item.price }}</span>
                                    <span v-if="!item.inStock" class="tag tag--unknown pdp__version-tag">{{ tx('produkt.auf-anfrage') }}</span>
                                    <span class="pdp__version-check" aria-hidden="true"><Icon name="check" :size="20" /></span>
                                </button>
                            </div>
                            <p class="price-note pdp__version-terms">Preis für 4 Felgen, {{ terms.note }}</p>
                        </div>
                        <!-- „Nur Felgen“ sells no set (D-529): where the car's papers name one for this colour, the way to it. -->
                        <p v-else-if="setsElsewhere && !axleOnlyHere" class="t-small quiet pdp__note" data-sets-hint>
                            {{ tx('produkt.vorne-und-hinten-verschiedene-groessen') }} <button class="link" type="button" @click="mode = 'komplettrad'">{{ tx('produkt.komplettraeder') }}</button>.
                        </p>

                        <!-- One chip per version of the rim (the Gutachten rework §8, finding 138): width, ET, bolt pattern and
                         price chosen together, so nothing can combine into a wheel that does not exist. -->
                        <div v-if="config.variants.value.length" class="pdp__block pdp__variants">
                            <span id="pdp-variants-label" class="label">{{ tx('produkt.ausfuehrung') }}</span>
                            <div v-if="config.versions.value.length" class="pdp__versions" role="group" aria-labelledby="pdp-variants-label">
                                <button
                                    v-for="version in config.versions.value"
                                    :key="version.id"
                                    class="pdp__version"
                                    :class="{ 'pdp__version--on': selected?.id === version.id, 'pdp__version--unconfirmed': version.unconfirmed }"
                                    type="button"
                                    :aria-pressed="selected?.id === version.id"
                                    :title="version.reason ?? undefined"
                                    @click="config.selectVariant(version)"
                                >
                                    <span class="pdp__version-spec" translate="no">{{ version.label }}</span>
                                    <span class="pdp__version-price" translate="no">{{ version.config.price }}</span>
                                    <span v-if="!version.config.inStock" class="tag tag--unknown pdp__version-tag">{{ tx('produkt.auf-anfrage') }}</span>
                                    <span v-if="version.unconfirmed" class="tag tag--unknown pdp__version-tag">Noch nicht bestätigt</span>
                                    <span class="pdp__version-check" aria-hidden="true"><Icon name="check" :size="20" /></span>
                                </button>
                            </div>
                            <p v-if="config.versions.value.length" class="price-note pdp__version-terms">Preise pro Felge, {{ terms.note }}</p>

                            <p v-if="!hasVehicle" class="t-small pdp__version-hint pdp__version-hint--car">
                                <Icon name="car" :size="20" />
                                <span>Wähle dein Fahrzeug, dann zeigen wir nur die Ausführungen, die dafür freigegeben sind.</span>
                            </p>
                            <p v-else-if="config.others.value.length" class="t-small pdp__version-hint">
                                {{ othersLine }}
                                <button
                                    v-if="!selectedIsOther"
                                    class="link pdp__version-more"
                                    type="button"
                                    :aria-expanded="othersAsked"
                                    @click="othersAsked = !othersAsked"
                                >
                                    {{ othersAsked ? 'Ausblenden' : 'Anzeigen' }}
                                </button>
                            </p>
                            <div v-if="othersShown && config.others.value.length" class="pdp__versions pdp__versions--others">
                                <span
                                    v-for="version in config.others.value"
                                    :key="version.id"
                                    class="pdp__version pdp__version--struck"
                                    :class="{ 'pdp__version--on': selected?.id === version.id, 'pdp__version--open': version.standing === 'open' }"
                                >
                                    <span class="pdp__version-spec" translate="no">{{ version.label }}</span>
                                    <span class="pdp__version-why">{{ version.axle ? AXLE_WORD[version.axle] : version.standing ? STANDING_WORD[version.standing] : '' }}</span>
                                </span>
                            </div>

                            <p v-if="selected && !chosenSet" class="t-small quiet pdp__chosen">{{ tx('produkt.gewaehlt') }} <ValueText :text="selected.fullLabel" /></p>
                        </div>
                    </template>

                    <div v-if="chosenSet" class="t-small quiet pdp__chosen pdp__chosen--set" data-set-chosen>
                        <p>{{ tx('produkt.vorne') }} <ValueText :text="chosenSet.frontFull" /></p>
                        <p>{{ tx('produkt.hinten') }} <ValueText :text="chosenSet.rearFull" /></p>
                    </div>

                    <!-- Nur Felgen or Komplettrad (#18): switching keeps the finish, the size, the amount and the tyre. -->
                    <BuyModeChoice v-model="mode" class="pdp__block pdp__mode" :rim-price="chosenSet ? null : (offerNow?.price ?? null)" :rim-price-unit="'pro Felge'" :set-from="setFrom" :set-from-unit="setFromUnit" />

                    <!-- Why this size has no Komplettrad, with the way forward; where it has one, its steps are the button below. -->
                    <KomplettradRefusal v-if="isSet && setOffer.refusal" class="pdp__block" :sentence="setOffer.refusal" :code="setOffer.refusalCode" />

                    <div class="pdp__price">
                        <!-- The price of the amount chosen beside it, as the basket will charge it, and one rim's in the line under it.
                             A refused Komplettrad has no price; the stock and the shipping below stand all the same. -->
                        <div v-if="shownPrice" class="pdp__price-row">
                            <div>
                                <p class="price price--lg pdp__total" translate="no">{{ shownPrice }}</p>
                                <p class="price-note pdp__each">{{ shownNote }}</p>
                                <p v-if="isSet && selected?.komplettrad?.priceOpen" class="price-note">{{ tx('produkt.ohne-montage-und-auswuchten') }}</p>
                            </div>
                            <AmountStepper
                                v-if="!isSet && selected && amountPrice && !chosenSet"
                                v-model="amount"
                                class="pdp__amount"
                                :label="tx('produkt.anzahl')"
                                :min="1"
                                :max="maxAmount"
                                :disabled="!canBuy"
                            />
                        </div>
                        <!-- Einstellungen › Verkäufer & Versand: only what is given, never a placeholder (Shipping::summary). -->
                        <p v-if="shipping" class="price-note pdp__shipping">{{ shipping }}</p>
                        <span class="tag pdp__stock" :class="stockTone">{{ stockLabel }}</span>
                        <p v-if="unavailableHint" id="pdp-unavailable" class="t-small pdp__unavailable">{{ unavailableHint }}</p>
                        <p v-if="demo" class="t-small pdp__demo">
                            {{ tx('produkt.beispielsortiment-diese-felge-kannst-du') }}
                        </p>
                        <!-- The acceptance set (rimify:demo --abnahme): demo data, ordered with the test payment only. -->
                        <p v-else-if="acceptance" class="t-small pdp__demo">
                            {{ tx('produkt.demodaten-zum-ausprobieren-bestellen-geh') }}
                        </p>
                    </div>

                    <div ref="buyButton">
                        <!-- Not available: the question in the button's place (his admin item 7, D-350). -->
                        <Link
                            v-if="enquiryHref"
                            :href="enquiryHref"
                            class="btn btn--primary btn--block btn--lg pdp__enquiry"
                            :aria-describedby="unavailableHint ? 'pdp-unavailable' : undefined"
                        >
                            {{ ' ' + tx('produkt.anfrage') + ' ' }}
                        </Link>
                        <!-- The Komplettrad's way on: its steps, from this size. -->
                        <Link v-else-if="isSet && setOffer.ready" :href="komplettradHref" class="btn btn--primary btn--block btn--lg pdp__next">
                            {{ ' ' + tx('produkt.weiter-zum-komplettrad') }}
                            <Icon name="arrow-right" :size="20" />
                        </Link>
                        <!-- Busy, never disabled, while it sends: a disabled button drops the focus to the page (#16). -->
                        <button
                            v-else
                            class="btn btn--primary btn--block btn--lg pdp__add"
                            type="button"
                            :disabled="!canBuy"
                            :aria-busy="basket.processing ? 'true' : undefined"
                            :aria-describedby="unavailableHint ? 'pdp-unavailable' : undefined"
                            @click="addToBasket"
                        >
                            {{ buyLabel }}
                        </button>
                        <p v-if="axleOnlyHere" class="notice pdp__axle-only" data-axle-only>
                            <Icon name="info" :size="20" />
                            <span>{{ axleOnlyLine }}<template v-if="setsElsewhere">{{ ' ' + tx('produkt.vorne-und-hinten-verschieden-gibt') }} <button class="link" type="button" @click="mode = 'komplettrad'">{{ tx('produkt.komplettraeder') }}</button>.</template></span>
                        </p>
                        <p v-if="addError" class="notice notice--bad pdp__add-error" role="alert">
                            <Icon name="warning" :size="20" />
                            <span>{{ addError }}</span>
                        </p>
                    </div>
                </div>
            </div>

            <!-- The RIMIFY-Check under the purchase, the page's full width, right above what the Gutachten asks — on a phone right
                 after „In den Warenkorb“ (the client's lists: Storefront 2.1 items 10 and 12; D-528). -->
            <RimifyCheckBox
                v-if="!axleOnlyHere"
                class="pdp__check"
                :verdict="offerNow?.verdict ?? null"
                :vehicle="shared.vehicle"
                :texts="checkTexts ?? {}"
                :config-id="chosenSet ? null : (selected?.id ?? null)"
                :ask-href="askAboutTyres"
                :links-only="plainGreenForSet"
            >
                <Link v-if="!hasVehicle" :href="carHref" class="btn btn--secondary btn--sm pdp__fit-cta">{{ tx('produkt.fahrzeug-waehlen') }}</Link>
            </RimifyCheckBox>

            <!-- What the Gutachten asks of the car, in full: the box above says the rim's own and links here. -->
            <!-- The papers' sentence is the verdict's (#21): not listed here a second time. -->
            <FitmentDetail
                v-if="!axleOnlyHere && offerNow?.verdict?.detail && shared.vehicle"
                :detail="offerNow.verdict.detail"
                :vehicle-label="shared.vehicle.label"
                :omit="[ENTRY_REQUIRED, ABNAHME_REQUIRED]"
            />

            <!-- Felgendetails: the measured values, mono and right-aligned, for the size chosen above. -->
            <section v-if="selected" class="pdp__specs" aria-labelledby="pdp-specs">
                <h2 id="pdp-specs" class="t-h2">{{ tx('produkt.felgendetails') }}</h2>
                <template v-for="view in specViews" :key="view.config.id">
                    <h3 v-if="view.title" class="t-h3 pdp__specs-axle" :data-spec-axle="view.title">{{ view.title }}</h3>
                    <!-- Four figures joined by separators: each is marked and unbreakable on its own,
                         so the line still wraps between them on a phone. -->
                    <p class="t-small quiet pdp__specs-for">{{ tx('produkt.fuer') }} <ValueText :text="view.config.fullLabel" /></p>

                    <!-- Every `dd` is a measured value with its unit, a token or a number. The `dt`
                         beside it is the German term and stays translatable. -->
                    <dl class="spec">
                        <div class="spec__row">
                            <dt>{{ tx('produkt.groesse') }}</dt>
                            <dd class="t-mono" translate="no">{{ view.config.sizeLabel }}</dd>
                        </div>
                        <div class="spec__row">
                            <dt>{{ tx('produkt.lochkreis') }}</dt>
                            <dd class="t-mono" translate="no">{{ view.config.boltPattern }}</dd>
                        </div>
                        <!-- The bore the document states for the chosen car comes first: it is the
                             one that decides whether the wheel centres on this hub. -->
                        <div v-if="view.documentBore" class="spec__row spec__row--doc">
                            <dt>
                                Mittenlochbohrung für dein Fahrzeug
                                <span class="spec__hint">laut Gutachten</span>
                            </dt>
                            <dd class="t-mono" translate="no">{{ view.documentBore }}</dd>
                        </div>
                        <div class="spec__row">
                            <dt>{{ view.rimBoreLabel }}</dt>
                            <dd class="t-mono" translate="no">{{ view.config.centreBore }}</dd>
                        </div>
                        <div class="spec__row">
                            <dt>{{ tx('produkt.einpresstiefe-et') }}</dt>
                            <dd class="t-mono" translate="no">{{ withUnit(view.config.etMm, 'mm') }}</dd>
                        </div>
                        <div v-if="view.config.hump" class="spec__row">
                            <dt>{{ tx('produkt.hump') }}</dt>
                            <dd class="t-mono" translate="no">{{ view.config.hump }}</dd>
                        </div>
                        <div v-if="finish" class="spec__row">
                            <dt>{{ tx('produkt.farbe') }}</dt>
                            <dd class="t-mono" translate="no">{{ finish.name }}</dd>
                        </div>
                        <div v-if="product.spokes > 0" class="spec__row">
                            <dt>{{ tx('produkt.speichen') }}</dt>
                            <dd class="t-mono" translate="no">{{ product.spokes }}</dd>
                        </div>
                        <div v-if="view.weight" class="spec__row">
                            <dt>{{ tx('produkt.gewicht-pro-felge') }}</dt>
                            <dd class="t-mono" translate="no">{{ view.weight }}</dd>
                        </div>
                        <div v-if="view.maxLoad" class="spec__row">
                            <dt>{{ tx('produkt.traglast') }}</dt>
                            <dd class="t-mono" translate="no">{{ view.maxLoad }}</dd>
                        </div>
                        <div v-if="view.config.kbaNumber" class="spec__row">
                            <dt>KBA-Nummer</dt>
                            <dd class="t-mono" translate="no">{{ view.config.kbaNumber }}</dd>
                        </div>
                        <div class="spec__row">
                            <dt>{{ tx('produkt.artikelnummer') }}</dt>
                            <dd class="t-mono" translate="no">{{ view.config.sku }}</dd>
                        </div>
                    </dl>

                    <!-- Two covering documents that state different bores for this car: the page names
                         neither of them, because picking one would be a guess about the figure that
                         decides whether the wheel centres on the hub (CLAUDE.md §2). -->
                    <p v-if="view.boreConflict" class="t-small quiet pdp__specs-note">
                        Für dein Fahrzeug nennen die Gutachten unterschiedliche Mittenlochbohrungen.
                        Wir zeigen dir deshalb nur das Maß der Felge.
                    </p>
                </template>

                <p v-if="product.descriptionDe" class="t-body pdp__desc">{{ product.descriptionDe }}</p>
            </section>

            <!--
                The buyers' reviews (#19, D-103), only where there are some: no empty shell. § 5b Abs. 3 UWG asks a shop that
                shows reviews to say whether and how it checks them — the sentence under the heading does.
            -->
            <section v-if="reviews.length > 0" id="bewertungen" class="pdp__reviews" aria-labelledby="pdp-reviews">
                <h2 id="pdp-reviews" class="t-h2">{{ tx('produkt.bewertungen') }}</h2>
                <p v-if="product.ratingLabel" class="stars pdp__reviews-sum">
                    <span class="stars__glyph" aria-hidden="true">★</span>
                    <span class="tabular"><ValueText :text="product.ratingLabel" /></span>
                </p>
                <!-- „Diese“, not „Alle“: stars typed in the admin may stand under the name, and they are not these (D-344). -->
                <p class="t-small quiet pdp__reviews-check">
                    Diese Bewertungen stammen von Kundinnen und Kunden, die diese Felge hier gekauft haben. Wir prüfen das über
                    die Bestellnummer.
                </p>
                <ul class="pdp__review-list">
                    <li v-for="review in reviews" :key="review.id" class="pdp__review">
                        <p class="pdp__review-head">
                            <span class="pdp__review-stars" role="img" :aria-label="starsLabel(review.rating)">
                                <Icon v-for="n in 5" :key="n" name="star" :size="16" :class="n <= review.rating ? 'pdp__star-on' : 'pdp__star-off'" />
                            </span>
                            <span class="t-small quiet">{{ tx('produkt.gepruefter-kauf') }}<template v-if="review.at"> · {{ review.at }}</template></span>
                        </p>
                        <p v-if="review.body" class="t-body pdp__review-body">{{ review.body }}</p>
                        <p v-if="review.reply" class="t-small pdp__review-reply"><strong>{{ tx('produkt.antwort-von-rimify') }}</strong> {{ review.reply }}</p>
                    </li>
                </ul>
            </section>

            <!--
                GPSR (Verordnung (EU) 2023/988, Art. 19): the manufacturer as they name themselves, the responsible
                person in the EU where there is one, the product's identification and the manufacturer's safety
                information — entered per brand in Katalog › Marken, never filled in by the shop.
            -->
            <section class="pdp__gpsr" aria-labelledby="pdp-gpsr">
                <h2 id="pdp-gpsr" class="t-h3">{{ tx('produkt.hersteller-und-produktsicherheit') }}</h2>
                <dl v-if="product.manufacturer" class="pdp__gpsr-list">
                    <div class="pdp__gpsr-row">
                        <dt>{{ tx('produkt.hersteller') }}</dt>
                        <dd class="pdp__gpsr-value">{{ product.manufacturer.name }}<br>{{ product.manufacturer.address }}<br><a v-if="webAddress(product.manufacturer.contact)" class="link" :href="webAddress(product.manufacturer.contact) ?? undefined" rel="noopener" target="_blank">{{ product.manufacturer.contact }}</a><span v-else translate="no">{{ product.manufacturer.contact }}</span></dd>
                    </div>
                    <div v-if="product.manufacturer.euResponsible" class="pdp__gpsr-row">
                        <dt>{{ tx('produkt.verantwortliche-person-in-der-eu') }}</dt>
                        <dd class="pdp__gpsr-value">
                            {{ product.manufacturer.euResponsible.name }}<template v-if="product.manufacturer.euResponsible.address"><br>{{ product.manufacturer.euResponsible.address }}</template><template v-if="product.manufacturer.euResponsible.contact"><br>{{ product.manufacturer.euResponsible.contact }}</template>
                        </dd>
                    </div>
                    <div class="pdp__gpsr-row">
                        <dt>{{ tx('produkt.produkt') }}</dt>
                        <dd class="pdp__gpsr-value">
                            {{ product.brandName }} {{ product.modelName }}<template v-if="designationApart">{{ ' ' + tx('produkt.radtypenbezeichnung-radtyp', { radtyp: product.typeDesignation }) }}</template><template v-if="selected">{{ ' ' + tx('produkt.artikelnummer-artikelnummer', { artikelnummer: selected.sku }) }}</template>
                        </dd>
                    </div>
                    <div v-if="product.manufacturer.safetyNote" class="pdp__gpsr-row">
                        <dt>{{ tx('produkt.sicherheitshinweise') }}</dt>
                        <dd class="pdp__gpsr-value">{{ product.manufacturer.safetyNote }}</dd>
                    </div>
                </dl>
                <p v-else class="t-small quiet">
                    Die Angaben des Herstellers zu dieser Felge liegen uns noch nicht vor. Fragen dazu beantworten wir dir
                    gern – <Link :href="askAboutMaker">{{ tx('produkt.schreib-uns') }}</Link>.
                </p>
            </section>
        </div>
    </section>

    <!-- The sticky bar: price and the one action, once the main button is off screen — on every width (D-132). -->
    <div v-if="stickyShown" class="stickybar pdp__sticky">
        <div v-if="shownPrice" class="pdp__sticky-price">
            <p class="price" translate="no">{{ shownPrice }}</p>
            <p v-if="isSet" class="price-note">{{ setFromUnit }}, {{ setWords }}</p>
            <p v-else class="price-note">{{ chosenSet ? 'für 4 Felgen' : amountPrice ? (amount === 1 ? 'für 1 Felge' : `für ${amount} Felgen`) : 'pro Felge' }}</p>
            <!-- The PAngV line beside every price, the bar's too (the operator's brief of 14.10.2026 §8). -->
            <p class="price-legal pdp__sticky-legal">{{ terms.note }}</p>
        </div>
        <Link v-if="enquiryHref" :href="enquiryHref" class="btn btn--primary pdp__sticky-btn">{{ tx('produkt.anfrage') }}</Link>
        <Link v-else-if="isSet && setOffer.ready" :href="komplettradHref" class="btn btn--primary pdp__sticky-btn">{{ tx('produkt.weiter-zum-komplettrad') }}</Link>
        <button
            v-else
            class="btn btn--primary pdp__sticky-btn"
            type="button"
            :disabled="!canBuy"
            :aria-busy="basket.processing ? 'true' : undefined"
            @click="addToBasket"
        >
            <!-- The bar stands away from the tag and its sentence: here the button says it itself. -->
            {{ unavailableHint ? 'Nicht verfügbar' : buyLabel }}
        </button>
    </div>
</template>

<style scoped>
.pdp__gpsr {
    max-width: 75ch;
    margin-top: var(--space-7);
    padding-top: var(--space-5);
    border-top: 1px solid var(--line);
}

.pdp__gpsr-list {
    margin: var(--space-3) 0 0;
    border-top: 1px solid var(--line);
}

/* Term and value on one baseline, the value column even; stacked on a phone. */
.pdp__gpsr-row {
    display: grid;
    gap: var(--space-1);
    padding-block: var(--space-3);
    border-bottom: 1px solid var(--line);
}

.pdp__gpsr-row dt {
    color: var(--ink2);
}

.pdp__gpsr-row dd {
    margin: 0;
}

@media (min-width: 768px) {
    .pdp__gpsr-row {
        grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
        gap: var(--space-4);
        align-items: baseline;
    }
}

/* An address is lines as the manufacturer wrote them; the value is prose, not a measurement. */
.pdp__gpsr-value {
    white-space: pre-line;
}

/* The content starts higher (D-493): 16 px under the header instead of the dense section's 48, 8 px under the crumbs. */
.pdp-page {
    padding-top: var(--sp-16);
}

.pdp__crumbs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--sp-8);
    color: var(--ink3);
}

.pdp__crumbs a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    /* `Felgen` came out 42px wide — two short of a thumb, which is still short (DIRECTION §6). */
    min-width: 44px;
    min-height: 44px;
    color: var(--ink2);
    text-decoration: none;
}

.pdp {
    display: grid;
    gap: var(--space-6);
    align-items: start;
}

/* On a phone the frame is capped so the purchase panel is reachable without a long scroll. */
.pdp__well {
    max-width: min(100%, 56vh);
    margin-inline: auto;
}

/* A photograph stands on the studio white it was taken on: where it is not square (a 4:3 shot), the well around it is that
   white, never the field's grey or the placeholder's colour as two bars (D-492). A drawn wheel keeps the field. */
.pdp__well--photo,
.pdp-zoom__frame {
    background: var(--c-surface);
}

/* The photograph fills the square well; the cut-out is framed in the pipeline, so no padding. The views stand stacked and
   only the one on screen is seen: no fade, so two angles never show at once (D-530). */
.pdp__picture {
    position: absolute;
    inset: 0;
    opacity: 0;
}

.pdp__picture--on {
    opacity: 1;
}

.pdp__picture :deep(img),
.pdp__thumb-picture :deep(img),
.pdp-zoom__picture :deep(img) {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

/* The photograph as a button: it fills the well and shows it can be enlarged. */
.pdp__zoom {
    position: absolute;
    inset: 0;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: zoom-in;
}

.pdp__zoom:focus-visible {
    outline: 2px solid var(--c-blue);
    outline-offset: -4px;
}

/* The large view: the dialog surface, as wide as the screen allows, the photograph square inside. */
.pdp-zoom {
    width: calc(100vw - 2 * var(--sp-20));
    max-width: 1080px;
    padding: var(--sp-16);
}

.pdp-zoom__title {
    font-size: var(--fs-small);
    font-weight: 500;
    color: var(--c-ink-2);
}

.pdp-zoom__frame {
    position: relative;
    width: min(100%, calc(100dvh - 2 * var(--sp-20) - 2 * var(--sp-16) - 64px));
    aspect-ratio: 1 / 1;
    margin-inline: auto;
}

.pdp-zoom__picture {
    position: absolute;
    inset: 0;
}

.pdp__thumbs {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--sp-8);
    margin-top: var(--sp-12);
}

/* Which size the photograph is of, under it: said where the size on screen is another. */
.pdp__photo-note {
    margin: var(--sp-8) 0 0;
    text-align: center;
}

.pdp__thumb {
    display: grid;
    width: 72px;
    height: 72px;
    padding: var(--sp-4);
    border: 1px solid var(--c-line);
    border-radius: var(--r-tile);
    /* The photographs' own white, as the well (D-492): a 4:3 thumbnail has no bars above and below. */
    background: var(--c-surface);
    cursor: pointer;
}

.pdp__thumb[aria-pressed='true'] {
    border-color: var(--c-ink);
    outline: 1px solid var(--c-ink);
    outline-offset: -2px;
}

@media (hover: hover) and (pointer: fine) {
    .pdp__thumb:hover {
        border-color: var(--c-ink-3);
    }
}

.pdp__type {
    margin-top: var(--space-1);
}

.pdp__rating {
    margin-top: var(--space-2);
}

/* Typed stars and their sentence as one run of text: the sentence follows the stars and wraps back to the edge, never
   squeezed into a column beside them, never cut. */
.pdp__rating--stated {
    display: block;
    margin-bottom: 0;
    overflow-wrap: anywhere;
    text-wrap: pretty;
}

.pdp__block {
    margin-top: var(--space-5);
}

.pdp__swatches {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-top: var(--space-2);
}

.pdp__swatch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 44px;
    padding-inline: var(--space-3);
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius-sm);
    font-size: var(--text-small);
    font-weight: 700;
    color: var(--ink2);
    cursor: pointer;
}

.pdp__swatch--on {
    border-color: var(--border-strong);
    color: var(--ink);
}

/* The swatch shows the finish's catalogue colour; a finish without one falls back to neutral ink. */
.pdp__dot {
    width: 16px;
    height: 16px;
    border-radius: var(--radius-round);
    border: 1px solid var(--line);
    background: var(--swatch, var(--ink2));
}

.pdp__chips {
    margin-top: var(--space-2);
}

/* A wheel name with one long word wraps inside the column, never past the phone's edge (at 320 px it ran 53 px over). */
.pdp__buy {
    min-width: 0;
}

.pdp__buy .t-h1 {
    overflow-wrap: anywhere;
}

.pdp__note {
    margin-top: var(--space-2);
}

/* One version of the rim: its whole spec and its price, a tile to press rather than a chip of a few characters. */
.pdp__versions {
    display: grid;
    gap: var(--sp-8);
    margin-top: var(--space-2);
    container-type: inline-size;
}

.pdp__version {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--sp-4) var(--sp-12);
    min-height: 48px;
    padding: var(--sp-8) var(--sp-40) var(--sp-8) var(--sp-16);
    border: 1px solid var(--c-line);
    border-radius: var(--r-control);
    background: var(--c-surface);
    color: var(--c-ink);
    font: inherit;
    font-size: var(--fs-small);
    line-height: var(--lh-small);
    text-align: left;
    cursor: pointer;
    transition: border-color var(--d-1) var(--ease-std), background-color var(--d-1) var(--ease-std);
}

/* A narrow chip keeps its spec on one line and the price under it, so a group of chips is one height. */
@container (width < 480px) {
    .pdp__version {
        grid-template-columns: minmax(0, 1fr);
    }
}

/* One selected state for every tile on the page: 2 px blue and the check, no tint (D-132). */
.pdp__version--on {
    padding: calc(var(--sp-8) - 1px) calc(var(--sp-40) - 1px) calc(var(--sp-8) - 1px) calc(var(--sp-16) - 1px);
    border: 2px solid var(--c-blue);
}

button.pdp__version:active {
    background: var(--c-band);
}

button.pdp__version:focus-visible {
    outline: 2px solid var(--c-blue);
    outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
    button.pdp__version:hover {
        border-color: var(--c-ink-3);
    }

    button.pdp__version--on:hover {
        border-color: var(--c-blue);
    }
}

/* Unverified is neither forbidden nor unavailable (finding 103): dashed as its diameter's chip, and it can be chosen. */
.pdp__version--unconfirmed {
    border-style: dashed;
    border-color: var(--c-ink-3);
}

.pdp__version--unconfirmed.pdp__version--on {
    border-style: dashed;
    border-color: var(--c-blue);
}

@media (hover: hover) and (pointer: fine) {
    button.pdp__version--unconfirmed:not(.pdp__version--on):hover {
        border-color: var(--c-ink);
    }
}

.pdp__version-spec {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
}

/* A set's chip: its two axles one under the other, whatever the width, and the bolt pattern under them. */
.pdp__version-axle {
    display: block;
}

.pdp__version-bolt {
    display: block;
    color: var(--c-ink-2);
    font-weight: 400;
}

.pdp__chosen--set {
    display: grid;
    gap: var(--sp-4);
}

.pdp__version-price {
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.pdp__version-tag {
    grid-column: 1 / -1;
    justify-self: start;
}

.pdp__version-check {
    position: absolute;
    top: 50%;
    right: var(--sp-12);
    display: none;
    color: var(--c-blue);
    transform: translateY(-50%);
}

.pdp__version--on .pdp__version-check {
    display: inline-flex;
}

/* Off, not a choice: the band's fill and no frame, as the design's disabled state (§6) — but the chosen one keeps its frame. */
.pdp__version--struck {
    background: var(--c-band);
    color: var(--c-ink-3);
    cursor: default;
}

.pdp__version--struck:not(.pdp__version--on) {
    border-color: transparent;
}

.pdp__version--struck .pdp__version-spec {
    font-weight: 400;
    text-decoration: line-through;
    text-decoration-thickness: 1px;
}

/* A paper names the car and something is open: no refusal, and never drawn as one (finding 103, R-07). */
.pdp__version--open .pdp__version-spec {
    text-decoration: none;
}

.pdp__version-why {
    color: var(--c-ink-2);
    font-size: var(--fs-micro);
    line-height: var(--lh-micro);
    white-space: nowrap;
}

.pdp__version-hint {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-4) var(--sp-8);
    margin-top: var(--space-2);
    color: var(--c-ink-2);
}

.pdp__versions + .pdp__version-hint {
    margin-top: var(--sp-12);
}

.pdp__version-hint--car {
    flex-wrap: nowrap;
    align-items: flex-start;
    gap: var(--sp-8);
}

.pdp__version-hint--car :deep(svg) {
    flex: none;
}

@media (pointer: fine) {
    .pdp__version-more {
        min-height: 24px;
    }
}

.pdp__version-more:active {
    color: var(--c-blue-press);
}

.pdp__colour-note,
.pdp__version-terms {
    margin: var(--sp-8) 0 0;
}

.pdp__chosen {
    margin-top: var(--sp-16);
}

.pdp__check {
    margin-top: var(--space-6);
}

.pdp__fit-cta {
    justify-self: start;
}

.pdp__price {
    margin-top: var(--space-5);
}

a.pdp__rating {
    color: inherit;
    text-decoration: none;
}

@media (hover: hover) and (pointer: fine) {
    a.pdp__rating:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
    }
}

/* ── The buyers' reviews (D-103) ── */
.pdp__reviews {
    margin-top: var(--space-8);
    max-width: 880px;
}

.pdp__reviews-sum,
.pdp__reviews-check {
    margin: var(--space-2) 0 0;
}

.pdp__review-list {
    display: grid;
    margin: var(--space-4) 0 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--line);
}

.pdp__review {
    display: grid;
    gap: var(--space-2);
    padding-block: var(--space-4);
    border-bottom: 1px solid var(--line-s);
}

.pdp__review-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
    margin: 0;
}

.pdp__review-stars {
    display: inline-flex;
    gap: 2px;
}

/* `--c-star`: ratings only (DIRECTION §2). */
.pdp__star-on {
    color: var(--c-star);
}

.pdp__star-off {
    color: var(--c-line);
}

.pdp__review-body,
.pdp__review-reply {
    margin: 0;
    max-width: 72ch;
}

.pdp__review-reply {
    padding-left: var(--space-3);
    border-left: 2px solid var(--line);
    color: var(--ink2);
}

.pdp__review-reply strong {
    color: var(--ink);
}

/* The price and how many, side by side; the stepper drops under the price when the column is narrow. */
.pdp__price-row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-3) var(--space-5);
}

.pdp__amount {
    flex: none;
}

.pdp__stock {
    margin-top: var(--space-2);
}

/* The way on under a size marked not available, quiet beside the tag that says so. */
.pdp__unavailable {
    margin: var(--space-2) 0 0;
    color: var(--ink2);
}

.pdp__demo {
    margin-top: var(--space-2);
    color: var(--ink2);
}

.pdp__add,
.pdp__enquiry {
    margin-top: var(--space-4);
}

.pdp__add-error,
.pdp__axle-only {
    margin-top: var(--space-3);
}

.pdp__specs {
    margin-top: var(--space-8);
    max-width: 880px;
}

.pdp__specs-for {
    margin-top: var(--space-1);
}

.spec {
    margin: var(--space-4) 0 0;
    border-top: 1px solid var(--line);
}

.spec__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    min-height: 44px;
    padding-block: var(--space-2);
    border-bottom: 1px solid var(--line-s);
}

.spec__row dt {
    color: var(--ink2);
}

/* Which source a figure comes from, under the term it belongs to — never beside the value, where
   it would read as part of the measurement. */
.spec__hint {
    display: block;
    color: var(--ink3);
    font-size: var(--text-small);
    font-weight: 400;
}

/* The document's own figure is the row that answers the customer's question, so it carries the
   weight the rim's row does not. */
.spec__row--doc dt,
.spec__row--doc dd {
    color: var(--ink);
    font-weight: 700;
}

.pdp__specs-note {
    margin-top: var(--space-3);
}

.spec__row dd {
    margin: 0;
    text-align: right;
    color: var(--ink);
}

.pdp__desc {
    margin-top: var(--space-5);
    color: var(--ink2);
}

.pdp__sticky-price {
    flex: 1;
    min-width: 0;
}

/* A price is one figure: it never breaks across lines; the note under it may, at 320 px (PDP-03). */
.pdp__sticky-price .price {
    white-space: nowrap;
}

.pdp__sticky-btn {
    flex: none;
}

@media (min-width: 900px) {
    .pdp {
        grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
        gap: var(--space-7);
    }

    .pdp__well {
        max-width: none;
    }

    .pdp__buy {
        position: sticky;
        top: calc(var(--header-h) + var(--space-4));
    }

    /*
     * On a desktop too, once the button has left the screen (D-132): with the verdict and the Komplettrad's choices above
     * it, the button stood at 1.470 px — 2.227 px with Komplettrad — on a 900 px screen. The price and the button stand
     * at the content's right edge, under the purchase column.
     */
    .pdp__sticky {
        justify-content: flex-end;
        padding-inline: max(var(--page-margin), calc((100% - var(--content-max)) / 2));
    }

    .pdp__sticky-price {
        flex: none;
        text-align: right;
    }

    .pdp__sticky-btn {
        min-width: 240px;
    }
}
</style>
