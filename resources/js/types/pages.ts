/**
 * Page props, declared once and used three times each — by `Index.vue`, which forwards them, and
 * by the `Desktop.vue` and `Mobile.vue` that render them.
 *
 * Declaring them here rather than per file is what makes a renamed controller key a build failure
 * instead of an empty section nobody notices until a client review. The two device variants of a
 * page always receive exactly the same data: the split is presentation, never content.
 */

import type {
    BasketLine,
    BasketTotals,
    BasketTpms,
    BasketWeightOption,
    ConditionGroupsView,
    ContactProp,
    Facets,
    ImageManifest,
    ProductCardProp,
    VerdictStatus,
} from './rimify'

export interface MakeOption {
    make: string
    models: number
}

/**
 * The homepage's vehicle selector (#15, D-531): the same tree /felgen-suchen draws — the makes, and once chosen in the
 * address the make's models and the model's cars.
 */
export interface HomeSelector {
    makes: MakeOption[]
    models?: ModelOption[]
    variants?: VariantOption[]
    selectedMake?: string | null
    selectedModel?: string | null
}

export interface ModelOption {
    model: string
    variants: number
}

export interface VariantOption {
    id: number
    variant: string
    typeDesignation: string | null
    keyNumbers: string
    hsn: string
    tsn: string
    vsn: string | null
    /** `12/1999 – 01/2004`, `1999 – 2004`, `seit 2020` — as the record states it (D-516). */
    buildWindow: string
    /** Whether `buildWindow` names one; beside a Feld K line an unknown one is left out. */
    buildKnown?: boolean
    powerKw?: number | null
    powerPs: number | null
    bodyForm: string | null
    /** The dataset's own form name („Wohnmobil“), the selector's grouping (D-519). */
    form?: string | null
    /** The dataset's own number of the car, shown only where two records would otherwise read the same (D-517). */
    number?: number | null
    /** Shown, never hidden: an incomplete row is named as incomplete rather than guessed at. */
    needsReview: boolean
    /** `Feld K: e1*2007/46*0283, ab *04` — a car without key numbers, told apart from its twin by its papers. */
    approval?: string | null
    /** `Feld K ab *04` — the range alone, where a line has no room for the number. */
    approvalShort?: string | null
    [key: string]: unknown
}

/**
 * The hero's photograph (PROTECTED.md P1): a brand asset chosen in Inhalte › Seiten › Startseite, there with or without
 * a catalogue (`App\Support\HeroPhotos`). The licensed cut-out with its anchors and stamp, the same wheel in its other
 * finish behind it, and what it shows, for the alt text.
 */
export interface HeroPhoto {
    brand: string
    name: string
    finish: string
    imageManifest: ImageManifest | null
    companion?: { finish: string; imageManifest: ImageManifest } | null
    /**
     * The photographed wheel's values as its document states them for the stamped size — the leaders, the caption and
     * the spec line — in every state of the catalogue (the client's #4: the hero asks the catalogue nothing). Null where
     * the photograph's record names none; absent in an older fixture.
     */
    facts?: HeroProduct['facts'] | null
}

/**
 * The wheel in the hero's photograph, once it is published: one configuration's own values
 * (`StartseiteController::heroConfig`, docs/phase0/ACCURACY.md §3.0 and §4) — for the numbers section (H8) and the band.
 * Null with the catalogue empty or the wheel a draft (D-155); the hero itself stands on the photograph's own values.
 */
export interface HeroProduct {
    slug: string
    name: string
    brand: string
    finish: string
    fromPriceCents: number
    fromPrice: string
    /**
     * The hero finish's own cut-out (`wheel_finishes.image_manifest`): the square frame with its
     * `anchors`, the shadowless `bare` frame, the `stamp` read off the wheel, and the 4:3 frame
     * under `wide`. Null (the server always sends the key) or absent (a fixture): no photograph,
     * and the hero draws the outline.
     */
    imageManifest?: ImageManifest | null
    /**
     * The same wheel in its other photographed finish (the Borbet DB8GT2: Bronze matt beside Schwarz matt), drawn behind
     * the leading wheel and rolling in a beat after it; no callouts. Null or absent: one wheel.
     */
    companion?: { finish: string; imageManifest: ImageManifest } | null
    /** True when there is no photograph of this product: the outline is drawn and no product is named. */
    symbolic: boolean
    /**
     * In the shop at a price. False for a published wheel still priced at zero: its photograph and its
     * values are shown, never a price or a link. Absent (an older fixture) reads as true.
     */
    published?: boolean
    config: {
        widthIn: number
        diameterIn: number
        etMm: number
        boltHoles: number
        boltCircleMm: number
        centreBoreMm: number
    }
    /** The configuration's facts, formatted on the server by GermanFormat (R-10). */
    facts: {
        /** `8,5J` */
        width: string
        /** `19` */
        diameter: string
        /** `ET 45` */
        et: string
        /** `5 × 112` */
        boltPattern: string
        /** `66,6 mm` */
        centreBore: string
        /** `53810` — only when the photographed stamp belongs to this configuration. */
        kba: string | null
        /** `620 kg` — only when verified. */
        maxLoad: string | null
        /** `8,5J × 19 · ET 45 · LK 5 × 112 · MLB 66,6 mm · Traglast 620 kg` */
        specLine: string
    }
}

export interface HomeStats {
    gutachten: number
    variants: number
    wheels: number
    brands: number
}

export type TyreClass = 'A' | 'B' | 'C' | 'D' | 'E'

export interface EuTyreLabel {
    title: string
    fuel: TyreClass
    wet: TyreClass
    noiseDb: number
    noiseClass: 'A' | 'B' | 'C'
    /** The label's pictograms, as on record (D-302). */
    snowGrip: boolean
    iceGrip: boolean
    eprelId: string | null
}

/** The vehicle's original size, the calculator's *Aktuell* — real data from the documents, or null. */
export interface CalculatorPrefill {
    widthIn: number
    diameterIn: number
    etMm: number
    tyreWidth: number
    aspect: number
}

/** One side of the Felgenrechner since its rebuild after the client's example (#11): width, ET and spacer. */
export interface RechnerSetup {
    widthIn: number
    etMm: number
    spacerMm: number
}

/**
 * /felgenrechner: the vehicle's prefill as the homepage has it, and the comparison a shared link
 * carried in `?rechner=` — parsed on the server so the first paint already shows it; null when
 * the parameter is absent or not something the form offers (never an error page).
 */
export interface FelgenrechnerProps {
    prefill: CalculatorPrefill | null
    state: { current: RechnerSetup; next: RechnerSetup } | null
}

/** A photographed wheel for the dark band (#9): the shadowless cut-out and where the wheel is in it, in fractions. */
export interface BandWheel {
    brand: string
    name: string
    finish: string
    image: ImageManifest
    anchor: { x: number; y: number; r: number }
    /** The wheel's own page: it is in the shop (the client's #9). Absent in an older fixture. */
    href?: string | null
}

export interface GuideTeaser {
    slug: string
    title: string
    teaser: string
    minutes: number
}

export interface FaqPreview {
    id: number
    question: string
    answer: string
}

/**
 * The homepage. `garage`, `vehicle`, `serviceStatus` and `contact` come from the shared props;
 * everything here is data from the database or the configuration — nothing on the page is typed
 * into a template (docs/design/sections/home.md §0.7).
 */
export interface StartseiteProps {
    hero: {
        title: string
        subline: string
        /** The phone document's shorter sentence; the desktop one when absent. */
        sublineMobile?: string
        /** Null only where the release shipped without the photograph (rimify:smoke reports it); absent in an older fixture. */
        photo?: HeroPhoto | null
    }
    /** The counts the story (H4) shows. */
    stats: HomeStats
    /** The wheel in the hero's photograph where the shop sells it, for the numbers section (H8); null otherwise. */
    /** The numbers section's wheel (H8, PROTECTED.md P4): the hero's photograph with its own values, never a catalogue row (D-444). */
    photoWheel: HeroPhoto | null
    selector: HomeSelector
    /** F1 for the shared vehicle, in the first paint; null without a vehicle. `shopEmpty`: no wheel published at all. */
    fitmentCount: { count: number; permitted: number; conditional: number; shopEmpty?: boolean } | null
    promises: { title: string; text: string; icon: string }[]
    /**
     * The shelf (the client's #5): „Meistgekaufte Felgen“ by the paid order lines of the last 90 days, or before the
     * first sale „Neu im Shop“, newest first. With a vehicle the cards are that car's answer. Null — no shelf at all —
     * while fewer than four wheels are on sale.
     */
    popular: {
        title: string
        /** What leads the shelf (D-353): sales, the team's picks before the first sale, or the newest rims. */
        ranking: 'meistgekauft' | 'empfohlen' | 'neu'
        cards: ProductCardProp[]
        /** The listing's count for the vehicle; null without one. */
        total: number | null
    } | null
    /** No wheel on sale at all (a test environment reset to an empty shop). */
    shopEmpty: boolean
    recentlyViewed: ProductCardProp[]
    /** `fitting`: how many of the size's models a document permits on the vehicle; null without one. */
    sizes: { inch: number; count: number; fitting: number | null; href: string }[]
    /**
     * Every wheel brand (`brands.is_wheel_brand`), stock or not, plus any brand with a published
     * model that has an in-stock configuration. `count`: published models with stock, 0 allowed;
     * `href`: the listing link, null when there is nothing to list — a brand without stock is
     * greyed and is never a link (CLAUDE.md §2).
     * `logo`: absolute path to a one-colour, transparent, tight-bounds file used as a CSS mask;
     * `logoAspect`: its width / height, 3 decimals — both null when there is no usable logo. The
     * sample range (`slug` `demo`) never has one (docs/design/sections/home-brands.md §4.2).
     */
    brands: { name: string; slug: string; logo: string | null; logoAspect: number | null; count: number; href: string | null }[]
    /** `wheel`: the photographed wheel that turns in the dark band (#9), null where none is photographed. */
    komplettrad: { tyre: EuTyreLabel | null; wheel?: BandWheel | null }
    calculator: { prefill: CalculatorPrefill | null }
    partners: { enabled: boolean; demo: boolean }
    guides: GuideTeaser[]
    faq: FaqPreview[]
    /**
     * True while any published wheel model is seeded demo data (`wheel_models.is_demo`). The page
     * then shows the *Demodaten* note; the flag disappears with the rows before launch.
     */
    demo: boolean
}

export interface SelectorProps {
    makes: MakeOption[]
    models: ModelOption[]
    variants: VariantOption[]
    selectedMake: string | null
    selectedModel: string | null
}

/** The RIMIFY-Check (#28): the car's selector, the wheel's three choices, and the answer for the pair. */
export interface CheckProps extends SelectorProps {
    wheelBrands: { slug: string; name: string }[]
    wheelModels: { slug: string; name: string }[]
    /** The wheel's finishes (`ausfuehrung`), chosen on their own. */
    wheelFinishes?: { id: number; name: string }[]
    /** `8,5J × 19 · ET 35`, one per configuration of the chosen finish. */
    wheelSizes: { id: number; label: string }[]
    chosen: { brand: string | null; wheel: string | null; finish?: number | null; size: number | null }
    /** A link naming a wheel (`felge`) or a size (`groesse`) the shop no longer has: which of the two. */
    notFound?: 'wheel' | 'size' | null
    /** „Ändern“ pressed on a chosen car (`aendern=1`): the selector stays open through its drill steps. */
    changing?: boolean
    /** Only for a pair: a car and one size of one wheel. The product page's own row, built by the same code. */
    answer: CheckAnswer | null
}

export interface CheckAnswer {
    product: { slug: string; brandName: string; modelName: string; finishId: number; finishName: string }
    config: ProduktConfig
    komplettradOptions: KomplettradOptionsProp | null
}

/**
 * What a key-number lookup flashes back.
 *
 * `ambiguous` is not an error state. More than one car behind one pair of key numbers is ordinary,
 * and the chooser it opens is a confirmation — `1860`/`AAS` is two Audi RS 4 Avants whose top
 * speeds differ by 10 km/h, which is exactly the field the legal tyre requirement turns on.
 */
export interface LookupResult {
    /** `closed`: no vehicle dataset is loaded, the search by key numbers is not open yet (KeyNumberSearch). */
    status: 'ambiguous' | 'not_found' | 'closed'
    hsn: string
    tsn: string
    distinction?: {
        required: boolean
        /** Nothing displayable differs — the VSN and the reading help are all we honestly have. */
        indistinguishable: boolean
        attributes: string[]
        labels: Record<string, string>
        rows: {
            id: number
            label: string
            vsn: string | null
            values: Record<string, string>
            /** The dataset's number, where two records read the same in every line shown (D-517). */
            number?: number | null
        }[]
    }
}

export interface FelgenProps {
    hasVehicle: boolean
    cards: ProductCardProp[]
    total: number | null
    /** What the filters narrowed from — the range, or the car's wheels, unfiltered; null while no filter is set. */
    unfiltered?: number | null
    facets: Facets
    filters: Record<string, unknown>
    page?: number
    /** True while any published wheel model is seeded demo data; the listing shows the *Demodaten* note. */
    demo: boolean
    /** Those demo wheels are the acceptance set and sold here with the test payment: the note says that instead. */
    acceptance?: boolean
    /** What of the chosen car the page's answers wait for — `bodyForm`, `driveAxle` (§1.1). Additive. */
    missing?: string[]
    /** The fields of the car's papers its tyres wait for — `8.1`, `8.2`, `T` (D-286). Additive. */
    owed?: string[]
}

export interface ProduktProps {
    /** The RIMIFY-Check's words per answer, as the admin worded them (Inhalte › Texte, D-528): `freigegeben.titel`, … Additive. */
    checkTexts?: Record<string, string>
    /** The sets of two versions the car's papers name. */
    wheelSets?: ProduktSet[]
    product: {
        modelId: number
        slug: string
        modelName: string
        brandName: string
        typeDesignation: string | null
        descriptionDe: string | null
        spokes: number
        rating: number | null
        ratingCount: number
        ratingLabel: string | null
        /**
         * Stars typed in the admin (#19, D-344, D-345): shown under the name only with the shop's sentence beside them —
         * never as a checked purchase, never added to the buyers' rating. Null (or absent in older fixtures) without either.
         */
        statedRating?: { label: string; disclosure: string } | null
        /** GPSR, as entered per brand; null (or absent in older fixtures) until it is. */
        manufacturer?: {
            name: string
            address: string
            contact: string
            euResponsible: { name: string; address: string | null; contact: string | null } | null
            safetyNote: string | null
        } | null
        /** While the wheel has no reviews, what the page can prove instead: its released documents and the cars (D-103). */
        proof?: { gutachten: number; variants: number }
    }
    /** The buyers' visible reviews, newest first (D-103). The rating is computed from them alone. */
    reviews?: ProductReview[]
    /** `image`: the finish's own studio photograph and its other angles, or null — then it is drawn. */
    finishes: { id: number; name: string; hex: string | null; artFinish: string; image: ImageManifest | null }[]
    configs: ProduktConfig[]
    /** Finish id → the size the page opens on, picked on the server by the rule the cards follow (OpeningSize, M-6). */
    openOn?: Record<string, number | null>
    hasVehicle: boolean
    /** `Lieferzeit 3–5 Werktage · Versand 4,90 €` (Shipping::summary): only what is given; null while nothing is. */
    shipping?: string | null
    /** What goes with a Komplettrad (#15): the active Wuchtgewichte colours and the RDKS question for a set; null without a car. */
    komplettradOptions?: KomplettradOptionsProp | null
}

export interface KomplettradOptionsProp {
    colours: BasketWeightOption[]
    /** The basket's own RDKS block for the set this page adds; `yesTotal` is what „Ja“ would add. */
    tpms: BasketTpms & { yesTotal: string | null; yesTotalCents?: number | null }
}

/** One buyer's review as the product page shows it: no name, a verified purchase by construction (D-103). */
export interface ProductReview {
    id: number
    rating: number
    body: string | null
    at: string | null
    reply: string | null
}

/** One amount the product page offers and its price, `{quantity: 4, cents: 91600, text: '916,00 €'}`. */
export interface AmountPrice {
    quantity: number
    cents: number
    text: string
}

/** Two versions of the rim a paper names for the car, two wheels on each axle (the client's fourth change). The answer is the weaker of the engine's two. */
export interface ProduktSet {
    key: string
    frontId: number
    rearId: number
    finishId: number
    diameters: number[]
    /** `Vorne 2 × 8,5J × 18 ET 35 · Hinten 2 × 8,5J × 19 ET 35`, formatted on the server (R-10). */
    label: string
    /** The same, one row per axle. */
    axles: string[]
    bolt: string
    frontFull: string
    rearFull: string
    priceCents: number
    price: string
    /** `2 × 229,00 € + 2 × 269,00 €`. */
    priceNote: string
    inStock: boolean
    enquiry: string | null
    verdict: ProduktConfig['verdict']
    komplettrad?: ProduktConfig['komplettrad']
}

/** One PDF of a Gutachten as the customer opens it (D-494): its label, its date, where it opens. */
export interface DocumentFileLink {
    label: string
    date: string | null
    url: string
    page: number | null
    main: boolean
}

export interface ProduktConfig {
    /** The car may have this version on one axle, or only beside another: no chip of its own, never four of it. */
    onlyInSet?: boolean
    /** In the Komplettrad's steps for a set of two versions: the rear axle's; `id` is then the front's. */
    rearId?: number
    setAxles?: string[]
    setBolt?: string
    setBore?: string
    setPriceNote?: string
    /** Each axle's two rims, priced on the server, for the Komplettrad's lines (D-527). */
    setRims?: { axle: 'vorne' | 'hinten'; size: string; each: string; total: string }[]
    /** The set it stands in, for a page that answers for this one version. */
    setKey?: string | null
    id: number
    finishId: number
    sku: string
    diameterIn: number
    widthIn: number
    etMm: number
    sizeLabel: string
    /** One version of the rim, as its chip names it: `Breite 8,5J · ET 30 · Lochkreis 5 × 120` (the rework §8). */
    versionLabel: string
    fullLabel: string
    boltPattern: string
    /** The rim's own bore, `66,5 mm`. The bore a document states for the chosen car is in the verdict. */
    centreBore: string
    /** `H2` — the hump designation the wheel's approval prints; null where the record holds none. */
    hump?: string | null
    /** ONE rim (docs/specs/komplettrad.md §9). */
    priceCents: number
    price: string
    /** The set of four, formatted on the server; the page never multiplies cents. */
    priceForFour?: string
    /** The price of each amount the page offers (1–8), from LinePrice on the server (D-102): the browser only picks. */
    amounts?: AmountPrice[]
    /** Available or not, never a count (his admin item 7, D-299). */
    inStock: boolean
    /** Not available: the subject of the „Anfrage“ in the button's place (his admin item 7, D-350); null otherwise. */
    enquiry?: string | null
    kbaNumber: string | null
    weightG: number | null
    /** Null when no vehicle is chosen. Price, stock and verdict travel together, by design. */
    verdict: ConfigVerdict | null
    /**
     * The Komplettrad offer for this configuration, decided and priced on the server, travelling
     * with the price and the verdict so a size change swaps all of them in one commit. Absent only
     * in fixtures written before it existed; the server always sends it.
     */
    komplettrad?: KomplettradOfferProp | null
    /** Mischbereifung (#20, D-105): null where the document prints no pairing table — the page says nothing then. */
    mischbereifung?: MischbereifungProp | null
}

/**
 * What the Gutachten asks of this car, as the customer works through it (Block D, item 15): the Auflagen by
 * section — Abnahme, Arbeiten am Fahrzeug (with the millimetres for this Fahrzeugtyp), Befestigung, Reifen,
 * Hinweise — the bolts with their torque, each tyre size with its axle and printed minimum, and the document's
 * notes. Every line is a sentence of the answer's own documents.
 */
export interface FitmentDetailView {
    /**
     * `sizes`: the sizes a sentence belongs to where the document hangs it off some of the car's sizes, not all
     * (empty: every size). `own`: RIMIFY's sentence (the kW band), not the document's.
     */
    sections: { title: string; items: { text: string; measures: string[]; sizes?: string[]; own?: boolean }[] }[]
    /** `number`: the code the document's sentence names the set by (`S01`), null where it names it by type. */
    fasteners: { number?: string | null; thread: string; label: string; torque: string | null; article: string | null; limit: string | null }[]
    tyres: { label: string; axle: string; minimum: string | null; band: string | null }[]
    notices: string[]
    /**
     * The documents' sentences as printed, with their page, no section and nothing left out (#21). `sizes` as in
     * `sections`: the one thing kept with a sentence, so two sizes' sentences never stand in one list. Additive.
     */
    original?: { text: string; page: number | null; sizes?: string[] }[]
}

export interface ConfigVerdict {
    /** A set of two versions: the panel lists the tyre sizes per axle. */
    sizesPerAxle?: boolean
    status: VerdictStatus
    label: string
    /** The colour of the „Mit Auflagen“ hint (#23): how it looks, never what it says. */
    hint?: 'green' | 'yellow' | 'red'
    /** The rim's own box (D-528): the colour over the vehicle-general Auflagen alone, and whether the wheel itself needs the Abnahme. Additive. */
    wheelHint?: 'green' | 'yellow' | 'red'
    wheelEntry?: boolean
    /** Every Auflage a Hinweis (#23, D-104): „Freigegeben“, quietly „mit Hinweisen“. Additive. */
    notesOnly?: boolean
    sellable: boolean
    /**
     * The rim alone sells while the tyres wait for the car's papers, where the wheel's own approval does not (D-289) —
     * never a Komplettrad. Additive.
     */
    rimSellable?: boolean
    requiresEntry: boolean
    /** The document frees the papers from correction (§ 15 FZV): its own line (resources/js/fitment/papers.ts). Additive. */
    papersExempt?: boolean
    /** Additive: null for a wheel that may not go on the car, absent in an older payload. */
    detail?: FitmentDetailView | null
    entryNoteDe: string | null
    /** Full German sentences, never codes such as A02 (R-15) — every Auflage once, for counting. */
    conditions: string[]
    /** What the customer reads: the combination's once, each tyre size's with that size (ConditionGroups). Additive. */
    conditionGroups?: ConditionGroupsView
    /** Compare: only what holds for every size is in `conditions`; more depend on the size. Additive. */
    conditionsVary?: boolean
    /** Compare: the Abnahme or Eintragung depends on the size. Additive. */
    entryVaries?: boolean
    /**
     * `66,6 mm` — the Mittenlochbohrung the covering documents state for THIS car, additive and
     * optional. Null where they state none (`UNSTATED`) or name different ones (`CONFLICTING`):
     * the page then shows the rim's own figure, labelled as the rim's, and never silently
     * substitutes it for the document's.
     */
    centreBore?: string | null
    centreBoreSource?: 'DOCUMENT' | 'UNSTATED' | 'CONFLICTING'
    reason: string | null
    reasonCode: string | null
    /** What of the car an UNKNOWN answer waits for — `bodyForm`, `driveAxle` — asked for by name (§1.1). Additive. */
    missing?: string[]
    /**
     * pdf: the Gutachten itself, at the page the answer stands on; absent where no file is stored.
     * others: the further documents the answer rests on, named (the corrections memo §3).
     * notes: full sentences about the document itself — a Nachtrag without its base, the month a wheel
     * must be made from (§4).
     */
    document: {
        number: string | null
        issuer: string | null
        kind: string
        pdf?: { url: string; page: number | null } | null
        /** Every PDF the customer may open, the paper's own first (D-494); empty or absent where it has only that one. */
        files?: DocumentFileLink[]
        others?: string[]
        notes?: string[]
        /** An example document (decision 6, D-239): marked where it is shown, opened through its marked page. */
        example?: boolean
    } | null
    tyreSizes: string[]
    /* docs/specs/komplettrad.md §3.4 — the tyre side of the verdict, additive and optional. */
    /** `245/45 R18` per axle; `tyreSizes` above stays the front list. */
    tyreSizesFront?: string[]
    tyreSizesRear?: string[]
    tyreLayout?: 'SAME' | 'MIXED'
    /** The stricter axle's minimum; null while the engine could not derive one (R-03). */
    minLoadIndex?: number | null
    minSpeedSymbol?: string | null
    /** Which side of R-06 governed — combined, and per half, because a document may state only one. */
    minSource?: 'DOCUMENT' | 'DERIVED' | 'PAPERS'
    minLoadSource?: 'DOCUMENT' | 'DERIVED' | 'PAPERS'
    minSpeedSource?: 'DOCUMENT' | 'DERIVED' | 'PAPERS'
    /** `Für dein Fahrzeug brauchen die Reifen mindestens …` — a full sentence, never a bare number pair. */
    minSentence?: string | null
    /**
     * The two halves of the answer (R-03 as amended on 28.09.2026): the wheel, from the document alone,
     * and the tyres, from the car's axle loads (8.1, 8.2) and top speed (T). `status` is the weaker.
     * Absent on a negative verdict.
     */
    wheelStatus?: VerdictStatus | null
    wheelLabel?: string | null
    tyre?: {
        status: VerdictStatus
        label: string
        /** Full German sentences: the document's limits and the fields to compare, or the sum. */
        lines: string[]
        thresholds: { text: string; maxAxleLoad: string }[]
        fromVehicleData: boolean
        /** Always shown, with the car's figures: the binding axle and what it asks for — or why not. */
        summary?: string | null
        /** What it rests on: `Grundlage: Gutachten 55255 und die bei uns hinterlegte ETRTO-Tabelle zur Tragfähigkeit bei hoher Geschwindigkeit.` */
        basis?: string | null
        /** The sum („So haben wir gerechnet“) open at once: a no, or the customer's figures made it stricter. */
        open?: boolean
        /**
         * The fields of the papers the answer waits for — `8.1`, `8.2`, `T` — where the tyres are „Noch nicht bestätigt“ for
         * want of them (D-286): the way on is the customer's own Zulassungsbescheinigung. Additive.
         */
        owed?: string[]
    } | null
}

/**
 * Why no Komplettrad is offered: the engine's thirteen cases (`KomplettradRefusal`) plus the one
 * arm the storefront raises itself when no active Wuchtgewichte colour exists. The code picks the
 * route forward; the customer only ever reads the sentence beside it (R-15).
 */
export type KomplettradRefusalCode =
    | 'NO_VEHICLE'
    | 'VERDICT_NOT_PERMITTED'
    | 'VERDICT_UNKNOWN'
    | 'VERDICT_OPEN'
    | 'TYRES_UNKNOWN'
    | 'TYRES_AWAIT_PAPERS'
    | 'TYRES_NOT_PERMITTED'
    | 'VERDICT_RESTORED'
    | 'NO_PERMITTED_SIZES'
    | 'NO_USABLE_MINIMUM'
    | 'STAGGERED_LAYOUT'
    | 'TYRE_CHOICE_RESTRICTED'
    | 'DIAMETER_MISMATCH'
    | 'SIZE_NOT_PERMITTED'
    | 'BELOW_MINIMUM'
    | 'OUT_OF_STOCK'
    | 'NO_TYRE_AVAILABLE'
    | 'AXLE_LOAD_ABOVE_LIMIT'
    | 'NO_MIXED_PAIRING'
    | 'MIXED_PAIR_NOT_LISTED'
    | 'MIXED_NOT_ONE_MAKER'
    | 'AS_COMBINATION'
    | 'NO_COMBINATION'
    | 'MIXED_NOT_ONE_PROFILE'
    | 'NO_WEIGHT_COLOUR'

/**
 * A tyre's EU label as the server sends it (Basket::euLabel): a class not on record is null, never invented; the
 * snow and ice pictograms true only where „ja“ is on record (D-302).
 */
export interface TyreLabelProp {
    fuel: string | null
    wetGrip: string | null
    noiseDb: number | null
    noiseClass: string | null
    snowGrip: boolean | null
    iceGrip: boolean | null
    eprelId: string
}

/** One tyre the verdict permits on the chosen configuration, priced per wheel on the server. */
export interface KomplettradTyreProp {
    id: number
    brandName: string
    name: string
    season: 'sommer' | 'winter' | 'ganzjahres'
    /** `Sommerreifen` */
    seasonLabel: string
    /** `245/45 R18 100Y` */
    sizeLabel: string
    /** The tyre alone, per tyre. */
    tyrePriceCents: number
    tyrePrice: string
    /** Four of it alone, added up on the server. */
    tyreSetCents?: number
    tyreSet?: string
    /** `Lastindex 95: bis 690 kg je Reifen · Y: bis 300 km/h` */
    facts?: string
    /** Rim + tyre + mounting + weights for ONE wheel: the known components, an unpriced one left out. */
    perWheelCents: number
    perWheel: string
    /** `perWheel` × 4, formatted on the server (R-10); the page never multiplies cents. */
    forFourCents: number
    forFour: string
    /** The set priced with each active Wuchtgewichte colour (#15): the page picks the one chosen, never adds a surcharge. */
    prices?: { colourId: number; perWheel: string; forFourCents: number; forFour: string }[]
    /** The EU label, only where the tyre carries a verified EPREL id (ACCURACY D7). */
    label: TyreLabelProp | null
    isDemo: boolean
    /** The answer with this tyre fitted (#18): its size's Auflagen and Eintragung, as the basket line says them. Additive. */
    answer?: ConditionGroupsView | null
}

/**
 * The Komplettrad offer for one configuration (docs/specs/komplettrad.md §4.11). Either `tyres`
 * is non-empty or `refusal` carries the one German sentence saying why — never both empty, so no
 * surface can render an empty panel.
 */
export interface KomplettradOfferProp {
    refusal: string | null
    refusalCode: KomplettradRefusalCode | null
    minSentence: string | null
    /** A component of the price is not configured yet: the figure is the known sum and the page says so. */
    priceOpen: boolean
    /** What one click adds — a set. */
    quantity: number
    tyres: KomplettradTyreProp[]
    /**
     * Where the Gutachten lists its tyre combinations (D-335): the Komplettrad is one of them, two wheels per axle — these
     * in place of `tyres`, which is then empty. Absent everywhere else.
     */
    combinations?: MischbereifungPairProp[]
    /** Wheels per axle one click adds where `combinations` stands: 2. */
    perAxle?: number
    /** The page of the combinations' list in the Gutachten. */
    sourcePage?: number | null
}

/**
 * One tyre as a tile of the Komplettrad's tyre step (the client's lists: Storefront 2.1 item 4, D-532): `count` of it on its
 * axle — two, or four alike —, priced on that axle's version of the rim by the server, in every active Wuchtgewichte colour.
 */
export interface StepTyreProp {
    id: number
    brandName: string
    name: string
    season: 'sommer' | 'winter' | 'ganzjahres'
    seasonLabel: string
    /** `235/45 R19 95Y` */
    sizeLabel: string
    facts: string
    count: number
    tyrePrice: string
    /** `count` tyres alone. */
    tyresCents: number
    tyres: string
    /** One wheel complete, with the free colour. */
    perWheel: string
    /** `count` wheels complete, with the free colour; `prices` per colour. */
    wheelsCents: number
    wheels: string
    priceOpen: boolean
    prices: { colourId: number; wheelsCents: number; wheels: string }[]
    label: TyreLabelProp | null
    isDemo: boolean
    /** Two tiles of a combination go together exactly where theirs are equal (MixedPair::matchKey); null goes with none, and on four alike. */
    match: string | null
    /** Four alike: the answer for the tyre's own size (D-523). A combination's answer is the pair's. */
    answer: ConditionGroupsView | null
}

/** One row of the tyre step: an axle of the combination, or all four wheels alike — paged on the server (D-532). */
export interface StepRowProp {
    axle: 'alle' | 'vorne' | 'hinten'
    title: string
    /** The combination's size for this axle; on four alike the one size every tyre of the row has, or null. */
    size: string | null
    /** Four alike in one size: that size's answer, before a tyre is chosen (D-488). */
    answer: ConditionGroupsView | null
    count: number
    /** The tyres the filters leave, and all the row offers. */
    total: number
    offered: number
    /** The pages open: `tyres` holds up to `pages × pageSize`. */
    pages: number
    tyres: StepTyreProp[]
    /** The tyre the address names, wherever it stands — null where none is, or the engine does not permit it. */
    chosen: StepTyreProp | null
}

/** The Komplettrad's tyre step from the address (D-532): rows, filters and the page each row has open. */
export interface TyreStepProp {
    modes: { same: boolean; mixed: boolean }
    mode: 'same' | 'mixed' | null
    /** The combination shown, by its address name. */
    pair: string | null
    rows: StepRowProp[]
    /** A tyre the address names that the server no longer offers on its axle. */
    gone: boolean
    /* One season for the whole set, always one where tyres are offered (Storefront 2.1 item 18, D-545). */
    filter: { season: string | null; brands: string[]; sort: 'preis-auf' | 'preis-ab' | 'marke' }
    /* `available`: every row — both axles, or the four alike — offers tyres of that season. */
    facets: { seasons: { value: string; label: string; available: boolean }[]; brands: string[] }
    pageSize: number
    /** Tyre id → its model's photographs. */
    photos: Record<string, ImageManifest[]>
}

/** One front/rear pair the document's table permits for the car on this rim — or one of its combinations (D-335). */
export interface MischbereifungPairProp {
    key: string
    /** The table's entry number (`Nr. 8`). */
    number: number
    /** `235/45 R19` */
    front: string
    rear: string
    /** One size on both axles: a combination of the Gutachten's list (D-335). Additive. */
    sameSize?: boolean
    /** Each axle against its own load, and the axle that asks for more. */
    minSentence: string | null
    /** Why there is no set: the axle we have no tyre for, by name (D-335). Null where there are sets. Additive. */
    noSet?: string | null
    /** The Auflagen for each axle under its name, the Eintragung the set needs (ConditionGroups). Additive. */
    answer?: ConditionGroupsView
    /** The combination in the address of the tyre step (`225-35-19_255-30-19`, D-532). */
    slug: string
    /** How many tyres each axle offers. */
    tyres: { front: number; rear: number }
    /** The cheapest front and rear that go together, two of each complete, with the free colour; null where there is no set. */
    from: { forFourCents: number; forFour: string } | null
}

/** Mischbereifung for one configuration (D-105): pairs, or the one sentence saying why there are none. */
export interface MischbereifungProp {
    refusal: string | null
    refusalCode: string | null
    /** Wheels per axle one click adds. */
    perAxle: number
    /** The document's own words beyond the table: one maker, one profile per axle, the confirmation in the car. */
    rules: string | null
    /** The page of the pairs' numbering: the Auflage printing the table, or the document's own list of combinations (D-256). */
    sourcePage: number | null
    /** The page of the sentence `rules` comes from; absent from a payload rendered before D-256. */
    rulesPage?: number | null
    priceOpen: boolean
    pairs: MischbereifungPairProp[]
}

/** One column of `/vergleich`: the card plus the figures the table lines up (home-overhaul.md §2.6). */
export interface CompareItem extends ProductCardProp {
    specs: {
        /** `8 J × 18 · 8,5 J × 19` — one entry per distinct width × diameter. */
        sizes: string[]
        /** `ET 35 – ET 45`, or one value. */
        etRange: string
        /** `LK 5 × 112` */
        boltPattern: string
        /** `66,6 mm` */
        centreBore: string
        /** `example`: born demo — named as an example wherever it is shown (D-239). */
        documents: { kind: 'ABE' | 'Teilegutachten' | 'ECE' | 'EG-Genehmigung'; number: string | null; example?: boolean }[]
    }
    /** Merged toward caution across the model's configurations; null without a vehicle. */
    verdict: ConfigVerdict | null
    /** Decided on the server: the page never picks a size. */
    buy: { kind: 'basket'; configId: number; sizeLabel: string } | { kind: 'choose'; href: string; set?: boolean } | { kind: 'none' }
}

export interface VergleichProps {
    items: CompareItem[]
    /** Keys that were asked for and are no longer in the range. */
    missing: number
    cap: 4
    /** Any product on the page is seeded demo data: the page carries the note once. */
    demo: boolean
}

/** A printable RIMIFY-Check as it was issued: frozen whole, every sentence of it (29.09.2026). */
export interface CheckResultView {
    status: VerdictStatus
    statusLabel: string
    /** Every Auflage a Hinweis (#23, D-104). Additive. */
    notesOnly?: boolean
    vehicle: string | null
    wheel: string | null
    /** The wheel half, where the verdict has one. */
    wheelLabel: string | null
    /** A paper on record names the car and something is open: no sentence beside it says „kein Gutachten“ (D-405). */
    stillOpen?: boolean
    reason: string | null
    requiresEntry: boolean
    /** § 15 FZV as frozen with the answer: the papers need no correction. Additive. */
    papersExempt?: boolean
    entryNote: string | null
    conditions: string[]
    /** What is printed (ConditionGroups). Additive. */
    conditionGroups?: ConditionGroupsView
    front: string[]
    rear: string[]
    tyre: { statusLabel: string; granted?: boolean; summary: string | null; basis: string | null; lines: string[]; stricterByPapers: boolean } | null
    /** The figures the customer typed; one they were not asked for and did not give is null (D-291). */
    papers: { axleFrontKg: number | null; axleRearKg: number | null; topSpeedKmh: number | null; powerKw?: number | null } | null
    /** What the answer assumed that the vehicle data does not hold, and from where (G-02). Additive. */
    build?: { fact: string; value: string; source: string }[]
    document: { label: string; issuer: string | null; revision: number; page: number | null; example?: boolean; files?: DocumentFileLink[] } | null
    /** Said only when the document has changed since the result was issued. */
    documentToday: string | null
    issuedAt: string | null
    /** The last day the link opens this result; then it is deleted with the figures in it (D-292). Additive. */
    keptUntil?: string | null
}

export interface CheckErgebnisProps {
    token: string
    result: CheckResultView | null
    /** How long a result is kept, in months (CheckResult::KEEP_MONTHS, D-292). */
    keepMonths: number
    /** Kept, but its frozen answer can no longer be read: said as that, never as the expiry. Additive. */
    unreadable?: boolean
}

export interface BasketProps {
    lines: BasketLine[]
    totals: BasketTotals
}

/*
 * A page that passes `contact` passes the shared shape whole: the page prop replaces the shared
 * one, and the header and the footer read it too. Phone and WhatsApp are null until the client
 * gives them.
 */

export interface KasseProps extends BasketProps {
    contact: ContactProp
}

export interface BestellungProps {
    order: {
        number: string
        /** The key of the page's own requests and of its address, in place of the number (his admin item 18, D-354). */
        publicId: string
        status: string
        statusLabel: string
        placedAt: string | null
        vehicleLabel: string | null
        keyNumbers: string | null
        subtotal: string
        shipping: string
        /** `Versand (Express)`: the method as chosen, frozen (D-449). */
        shippingLabel?: string
        /** As shown before the order; null on an order from before D-449. */
        deliveryTime?: string | null
        tax: string
        /** Written at a VAT rate of 0 (a Kleinunternehmer's order, § 19 UStG): no VAT line. */
        smallBusiness?: boolean
        total: string
        trackingCode: string | null
    }
    lines: {
        id: number
        kind: string
        kindLabel: string
        label: string
        quantity: number
        unitPrice: string
        lineTotal: string
        /** A Komplettrad's rows as sold, each its own line (his #15, D-355); empty on a rim sold alone. */
        components?: { label: string; quantity: number; unitPrice: string; lineTotal: string }[]
        verdict: {
            status: VerdictStatus
            requiresEntry: boolean
            /** Every Auflage of the frozen answer a Hinweis (#23, D-104). Additive. */
            notesOnly?: boolean
            /** § 15 FZV as frozen at the purchase. Additive: an older order has none, and claims none. */
            papersExempt?: boolean
            documentRevision: number
            detail: Record<string, unknown>
            /** The Auflagen as the customer read them (ConditionGroups); null where the snapshot cannot be read. Additive. */
            conditionGroups?: ConditionGroupsView | null
            /** A rim sold alone (D-289): our own sentence as shown at the purchase, never among the Auflagen. Additive. */
            rimAloneNote?: string | null
        } | null
    }[]
    /** Where the payment stands; null on a seeded order. Only the provider's webhook ever makes it `paid`. */
    payment?: OrderPaymentState | null
    /** „Konto anlegen“ is offered: paid, this browser placed it, no account with a password yet. */
    accountOffer?: boolean
    /** The invoice as issued, by a signed link; null until one is. */
    invoice?: { number: string; href: string } | null
    contact: ContactProp
}

export interface OrderPaymentState {
    state: 'paid' | 'confirming' | 'processing' | 'failed' | 'closed'
    /** Keep asking /bestellung/{number}/status while the provider has not answered. */
    poll: boolean
    email: string | null
    /** The confirmation mail went out (audited); the page mentions it only then. */
    mailed?: boolean
    statusLabel?: string
}

export interface FaqProps {
    groups: { key: string; entries: { id: number; question: string; answer: string }[] }[]
    contact: ContactProp
}

export interface KontaktProps {
    contact: ContactProp
    /** What the page that linked here knew (#26): a subject and the path the visitor came from. */
    prefill?: { subject: string; from: string | null }
    /** When the server handed the form out, sealed (#12): sent back with the message. */
    ticket?: string
    /** The one address a copy of the message goes to: the signed-in customer's own, confirmed (D-218). Null for a guest. */
    copyTo?: string | null
}

export interface RechtlichesProps {
    tabs: { slug: string; title: string }[]
    active: string
    blocks: { id: number; type: string; data: Record<string, unknown> }[]
    /**
     * The Impressum's facts from the seller data (§ 5 DDG); null on every other tab. A field not given carries its
     * marker as `value` and `missing` (D-319); the test environment's operator rows give `value` null instead.
     * `placeholder`: the values are the admin's placeholders, shown here only, and marked.
     */
    provider?: { rows: { label: string; value: string | null; missing?: boolean }[]; complete: boolean; placeholder?: boolean; notice?: string } | null
    /** The page's text is a placeholder (D-319): `blocks` is empty and the page shows `notice` alone. */
    placeholder: boolean
    /** The placeholder's one notice (LegalTexts::NOTICE). */
    notice: string
}

export interface AdminAnmeldenProps {
    /** `credentials`, or `totp` while a password waits for its second step (D-514, five minutes). */
    stage: 'credentials' | 'totp'
}

/** Bestätigung in zwei Schritten (D-514): setting it up, or the recovery codes shown once. */
export type AdminZweiFaktorProps =
    | {
          stage: 'setup'
          email: string
          /** The Super-Admin's is required: no way past this page but setting it up or signing out. */
          required: boolean
          /** An active one is being moved to a new phone; the old one works until this is confirmed. */
          replacing: boolean
          /** One was set up but its key can no longer be read (an earlier APP_KEY). */
          unreadable: boolean
          /** The QR code as SVG markup, drawn on the server. */
          qr: string
          /** The key in groups of four, for typing it in by hand. */
          manualKey: string
      }
    | { stage: 'codes'; codes: string[]; next: string }

export interface AdminUebersichtProps {
    /** Only the figures of areas the viewer may open; `href` only where the list exists. */
    tiles: { key: string; label: string; value: string; hint: string; href: string | null }[]
    /** `26.09.2026, 13:40 Uhr` in Europe/Berlin — when the figures were counted. */
    asOf: string
}

export interface AdminGutachtenProps {
    documents: {
        id: number
        reportNumber: string
        kind: string
        issuer: string
        kbaNumber: string | null
        issuedOn: string | null
        revision: number
        status: string
        pageCount: number | null
        fitmentCount: number
        publishedCount: number
        /** A draft: the cars with tyres entered, of the cars chosen (the Gutachten rework §7). */
        progress: { done: number; cars: number } | null
        /** A released document with a new Fassung in the works. */
        newVersion: boolean
        /** Seeded as an example: the list says „Demodaten“ beside the number. */
        demo?: boolean
        href: string
    }[]
    /** One page of what the search and the chips find (the admin audit's F-31): `found` over every page, `total` on file. */
    found: number
    total: number
    released: number
    search: string
    status: string
    kind: string
    statusOptions: { value: string; count: number }[]
    kindOptions: { value: string; count: number }[]
    pagination: { current: number; last: number; total: number; prev: string | null; next: string | null }
    can: { create: boolean }
}

export interface AdminBenachrichtigungenProps {
    /**
     * `waiting`: confirmed, still subscribed, not yet told — the rail's count. `found`: what the search finds, over every
     * page. `vehicles`: how many vehicles have someone waiting — the ranking shows the most asked-for of them.
     */
    summary: { waiting: number; total: number; found: number; vehicles?: number }
    search: string
    pagination: { current: number; last: number; total: number; prev: string | null; next: string | null }
    subscriptions: {
        id: number
        email: string
        vehicle: string
        keyNumbers: string
        status: string
        requestedAt: string
        notifiedAt: string | null
    }[]
    demand: { vehicle: string; keyNumbers: string; waiting: number }[]
}

export interface AdminRollenProps {
    roles: {
        id: number
        name: string
        label: string
        description: string | null
        isSystem: boolean
        users: number
    }[]
    modules: {
        module: string
        label: string
        actions: { action: string; label: string; roles: Record<number, boolean> }[]
    }[]
    /**
     * Whether this admin holds `roles × ändern`. It decides only whether the grid draws checkboxes
     * or ticks and dashes; the server refuses the write regardless (R-11).
     */
    can: { update: boolean }
}

/**
 * Wuchtgewichte-Farben (docs/specs/komplettrad.md §6.5). Prices arrive formatted by GermanFormat
 * beside their raw cents: the table prints the string, the form edits it, and nothing on the page
 * multiplies cents.
 */
export interface AdminWuchtgewichteProps {
    colours: {
        id: number
        nameDe: string
        /** Derived from the name on the server; never posted. */
        slug: string
        /** `#C8CCD2`, or null — then a neutral chip is drawn rather than a wrong colour. */
        swatchHex: string | null
        /** Per wheel, never per set. */
        surchargeCents: number
        /** `2,50 €` */
        surcharge: string
        isDefault: boolean
        active: boolean
        sortOrder: number
        /** Seeded as an example: the list says „Demodaten“ beside the name. */
        demo?: boolean
        /** The colour as loaded (EditStamp): „Bearbeiten“ sends it, a save against an older state is refused. */
        stamp?: string
    }[]
    /**
     * `Montage und Auswuchten` per wheel — one shop-wide fee, edited on this page (§13, D-032).
     * `cents` is null while nobody has named one, and then no Komplettrad can be ordered at all.
     */
    mounting: { cents: number | null; typed: string }
    /** What the page may offer. The server refuses regardless (R-11); this only hides. */
    can: { create: boolean; update: boolean; delete: boolean }
}

/** RDKS-Sensorpreise je Marke (docs/specs/komplettrad.md §6.5): one price per car make, per sensor. */
export interface AdminRdksProps {
    prices: {
        id: number
        /** `volkswagen` — MakeName::key(), the only key a per-make price may use. */
        makeKey: string
        /** `Volkswagen` — what a human reads. */
        makeLabelDe: string
        priceCents: number
        /** `49,00 €` */
        price: string
        active: boolean
        /** Seeded as an example: the list says „Demodaten“ beside the make. */
        demo?: boolean
        /** The price as loaded (EditStamp): „Bearbeiten“ sends it, a save against an older state is refused. */
        stamp?: string
    }[]
    /** The makes present in `vehicles`, for the datalist. Free text stays allowed. */
    makes: string[]
    /**
     * What a make with no row above is charged per sensor (§13, D-030). `cents` is null while there
     * is no default, and then only the makes listed above can have sensors at all.
     */
    default: { cents: number | null; typed: string }
    can: { create: boolean; update: boolean; delete: boolean }
}

export interface AdminProfilProps {
    profile: {
        name: string
        email: string
        /** The German role label; null means the address stands in for it. */
        role: string | null
        /** `26.09.2026, 13:10` in Europe/Berlin, or null before the first sign-in was recorded. */
        lastLogin: string | null
        twoFactor: boolean
    }
    /** Bestätigung in zwei Schritten (D-514). */
    twoFactor: {
        active: boolean
        /** Set up once, its key no longer readable: to be set up again. */
        unreadable: boolean
        /** The Super-Admin's cannot be switched off. */
        required: boolean
        recoveryLeft: number
    }
}
