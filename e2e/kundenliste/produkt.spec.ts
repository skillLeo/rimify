import { expect, test, type Locator, type Page } from '../fixtures'
import { ABNAHME, PRODUCT, box, consent, newVisitor, onSize, open, pageProps, shot, shotAround, throughExtras, topSpeed, toTyres, withCar } from './support'

/*
 * The client's list on the product page, against the acceptance shop (rimify:demo --abnahme): the BORBET DB8GT2 at 18
 * Zoll for 229,00 € and at 19 Zoll for 269,00 €, on its two real Gutachten, for three demo cars —
 *
 * - the BMW X3 (E83): Komplettrad at 19 Zoll with three tyres, one of them (255/40 R19) needing the Abnahme;
 * - the BMW 3er (E46): 19 Zoll with Auflagen and front/rear pairs only (V19), 18 Zoll unanswered (no high-speed table);
 * - the BMW 3er (E90): as the E46, with its own pairs.
 *
 * Without a car the rims are sold without a claim about any car, which is how #14 and #17 are tested.
 */

const NNBSP = ' '
const RIM = 22_900

/** `1.145,00 €` — as the shop writes money (R-10). */
function euro(cents: number): string {
    return `${new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cents / 100)}${NNBSP}€`
}

test.beforeEach(async ({ context }) => {
    await consent(context, ABNAHME)
})

/** The stepper beside the price, set to `n` from wherever it stands. */
async function amount(page: Page, n: number): Promise<void> {
    const shown = page.locator('.pdp__amount output')
    const now = Number(await shown.textContent())
    const step = page.getByRole('button', { name: n > now ? 'Anzahl erhöhen' : 'Anzahl verringern' })

    for (let i = 0; i < Math.abs(n - now); i++) {
        await step.click()
    }

    await expect(shown).toHaveText(String(n))
}

/** The page's basket button, pressed, and back once the server has answered and the panel is up. */
async function add(page: Page, button: Locator = page.locator('button.pdp__add')): Promise<void> {
    await button.scrollIntoViewIfNeeded()
    await Promise.all([
        page.waitForResponse((r) => new URL(r.url()).pathname === '/warenkorb' && r.request().method() === 'POST'),
        button.click(),
    ])
    await expect(page.locator('.addp')).toBeVisible()
}

async function mode(page: Page, which: 'Nur Felgen' | 'Komplettrad'): Promise<void> {
    await page.locator('.pdp__mode .bmc-tile', { hasText: which === 'Nur Felgen' ? 'Nur Felgen' : 'Kompletträder' }).click()
    await expect(page.locator(`.pdp__mode input[value="${which === 'Nur Felgen' ? 'felgen' : 'komplettrad'}"]`)).toBeChecked()
}

type Answer = { combination: string[]; chosen: string | null; entry: boolean | null }
type Tyre = { id: number; sizeLabel: string; answer?: Answer }
type Pair = { front: string; rear: string; minSentence: string }
type Config = {
    id: number
    verdict: { status: string; papersExempt?: boolean; tyreSizesFront?: string[]; tyreSizesRear?: string[]; detail?: { original?: { text: string }[] } } | null
    komplettrad: { tyres: Tyre[]; refusalCode: string | null }
    mischbereifung: { pairs: Pair[] } | null
}

/** The size on screen, as the page's own props hold it. */
async function onScreen(page: Page): Promise<Config> {
    const props = await pageProps<{ configs: Config[] }>(page)
    const id = Number(new URL(page.url()).searchParams.get('groesse'))
    const config = props.configs.find((c) => c.id === id)

    if (!config) {
        throw new Error(`size ${id} is not on the page`)
    }

    return config
}

test('beside the price: 1 to 8, four chosen, the price following and read as „4 × 229,00 € = 916,00 €“', { tag: '@kunde-17' }, async ({ page }, info) => {
    await open(page, PRODUCT)
    await onSize(page, 18, 'Schwarz matt')

    const shown = page.locator('.pdp__amount output')
    const total = page.locator('.pdp__total')
    const line = page.locator('.pdp__each')
    const more = page.getByRole('button', { name: 'Anzahl erhöhen' })
    const less = page.getByRole('button', { name: 'Anzahl verringern' })

    // Beside the price, four chosen.
    const price = await box(page.locator('.pdp__price-row > div').first())
    const stepper = await box(page.locator('.pdp__amount'))
    expect(Math.abs(stepper.y + stepper.height / 2 - (price.y + price.height / 2)), 'the amount stands beside the price').toBeLessThan(price.height + stepper.height)
    await expect(shown).toHaveText('4')
    await expect(total).toHaveText(euro(4 * RIM))
    await expect(line).toHaveText(`4 × ${euro(RIM)} = ${euro(4 * RIM)}, inkl. MwSt., zzgl. Versandkosten`)

    // Up to eight, the price following every step.
    for (let n = 5; n <= 8; n++) {
        await more.click()
        await expect(total).toHaveText(euro(n * RIM))
        await expect(line).toHaveText(new RegExp(`^${n} × 229,00\\s€ = ${euro(n * RIM).replace('.', '\\.').replace(NNBSP, '\\s')}`))
    }

    await expect(more).toBeDisabled()

    // Down to one.
    for (let n = 7; n >= 1; n--) {
        await less.click()
    }

    await expect(less).toBeDisabled()
    await expect(line).toHaveText(`1 × ${euro(RIM)} = ${euro(RIM)}, inkl. MwSt., zzgl. Versandkosten`)

    await amount(page, 4)
    await shot(page.locator('.pdp__price'), 17, info)
})

test('one rim 229,00 €, the amount\'s total everywhere else: page, panel, basket line and basket total agree at 1 to 5', { tag: '@kunde-14' }, async ({ page, context }, info) => {
    // Five adds and five baskets: more than one page's worth of time.
    test.setTimeout(360_000)

    // Four last, so the picture is the client's own example.
    for (const n of [1, 2, 3, 5, 4]) {
        await newVisitor(page, context)
        await open(page, PRODUCT)
        await onSize(page, 18, 'Schwarz matt')
        await amount(page, n)

        const sum = euro(n * RIM)
        await expect(page.locator('.pdp__total')).toHaveText(sum)
        await add(page)

        // The panel: the line at the amount added, and the basket's total.
        await expect(page.locator('.addp__name')).toHaveText(`${n} × BORBET DB8GT2`)
        await expect(page.locator('.addp__price')).toHaveText(sum)
        await expect(page.locator('.addp__sum-value')).toHaveText(sum)

        // The basket: one rim's price, the amount, the line and the order's total.
        await open(page, '/warenkorb')
        const row = page.locator('.bl__line').first()
        await expect(row.locator('.bl__unit')).toHaveText(`${n} × ${euro(RIM)}`)
        await expect(row.locator('.bl__total')).toHaveText(sum)
        await expect(page.locator('.cart__summary .sum__row--total')).toContainText(sum)
    }

    await shotAround(page, [page.locator('.bl__line').first(), page.locator('.cart__summary')], 14, info)
})

test('after the add: the line and the total, „Weiter einkaufen“ and „Zum Warenkorb“ — the focus in it, kept there, given back; never the whole phone', { tag: '@kunde-16' }, async ({ page }, info) => {
    await open(page, PRODUCT)
    await onSize(page, 18, 'Schwarz matt')

    const button = page.locator('button.pdp__add')
    const panel = page.locator('.addp')
    const inside = (): Promise<boolean> => panel.evaluate((el) => el.contains(document.activeElement))

    // The keyboard's add: Enter on the button.
    await button.focus()
    await Promise.all([
        page.waitForResponse((r) => new URL(r.url()).pathname === '/warenkorb' && r.request().method() === 'POST'),
        page.keyboard.press('Enter'),
    ])
    await expect(panel).toBeVisible()
    await expect(panel).toBeFocused()
    await expect(panel.locator('.addp__name')).toHaveText('4 × BORBET DB8GT2')
    await expect(panel.locator('.addp__price')).toHaveText(euro(4 * RIM))
    await expect(panel.locator('.addp__sum-value')).toHaveText(euro(4 * RIM))
    await expect(panel.getByRole('button', { name: 'Weiter einkaufen' })).toBeVisible()
    await expect(panel.getByRole('link', { name: 'Zum Warenkorb' })).toBeVisible()

    // Tab and Shift+Tab stay inside.
    for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
        await page.keyboard.press(key)
        expect(await inside(), `${key} left the panel`).toBe(true)
    }

    // A card, not the screen.
    const card = await box(panel)
    const view = page.viewportSize() ?? { width: 0, height: 0 }
    expect(card.height).toBeLessThan(view.height * 0.6)
    expect(card.width).toBeLessThanOrEqual(view.width)

    await shot(panel, 16, info)

    // Escape: closed, the focus back on the button.
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect(button).toBeFocused()

    // „Weiter einkaufen“ does the same.
    await Promise.all([
        page.waitForResponse((r) => new URL(r.url()).pathname === '/warenkorb' && r.request().method() === 'POST'),
        page.keyboard.press('Enter'),
    ])
    await expect(panel).toBeFocused()
    await panel.getByRole('button', { name: 'Weiter einkaufen' }).focus()
    await page.keyboard.press('Enter')
    await expect(panel).toHaveCount(0)
    await expect(button).toBeFocused()
})

test('Nur Felgen or Komplettrad: switching keeps the rest, the tyres are chosen in the steps after it, and what a size asks stands on its card and above the basket', { tag: '@kunde-18' }, async ({ page }, info) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')

    // Two clear choices; switching keeps the amount of rims.
    // „Kompletträder“ since the copy review (EIGENE-FUNDE 128).
    await expect(page.locator('.pdp__mode .bmc-tile')).toHaveText([/^Nur Felgen/, /^Komplettr(ad|äder)\b/])
    await amount(page, 2)
    await mode(page, 'Komplettrad')

    const tyres = (await onScreen(page)).komplettrad.tyres
    expect(tyres.length, 'the X3 at 19 Zoll is offered tyres').toBeGreaterThan(1)

    // Back to the rims: the amount kept.
    await mode(page, 'Nur Felgen')
    await expect(page.locator('.pdp__amount output')).toHaveText('2')

    // On to the steps, from the size on screen: every tyre the server offers, and no other.
    await mode(page, 'Komplettrad')
    await toTyres(page)
    await expect(page.locator('[data-tyre-card]')).toHaveCount(tyres.length)

    // Each tyre: its card says what its size asks.
    const entries = new Set<boolean>()

    for (const tyre of tyres) {
        const answer = tyre.answer

        expect(answer?.chosen, `tyre ${tyre.sizeLabel} came without its size's answer`).toBeTruthy()
        await expect(page.locator(`[data-tyre-card="alle:${tyre.id}"] .tc__entry`)).toHaveCount(answer?.entry ? 1 : 0)
        entries.add(answer?.entry === true)
    }

    // ABE 55255 asks the X3 for the Abnahme with one of its sizes and not the others: the answer changes with the tyre.
    expect(entries.size, 'every tyre gave the same answer about the papers').toBe(2)

    // In the tyre step, the RIMIFY-Check for the size chosen: named, with what it asks (D-488, D-532). The last step repeats none of it
    // (D-526, the client's lists: Storefront 2.1 items 6, 7, 9, 11). The picture: the tyre that needs the Abnahme.
    const strict = tyres.find((t) => t.answer?.entry === true)
    const free = tyres.find((t) => t.answer?.entry !== true)

    await page.locator(`[data-tyre-card="alle:${free?.id}"] .tc__pick`).click()
    await expect(page.locator('[data-rimify-check] .rcb__sizes')).toContainText(free?.answer?.chosen ?? '-')
    // D-486: no „Keine Eintragung“ of ours — where no code asks one, the line is simply not there.
    await expect(page.locator('[data-rimify-check] .rcb__entry')).toHaveCount(0)
    await expect(page.locator('.kf-step')).not.toContainText(/Keine (Eintragung|Abnahme)/)

    await page.locator(`[data-tyre-card="alle:${strict?.id}"] .tc__pick`).click()
    await expect(page.locator('[data-rimify-check] .rcb__sizes')).toContainText(strict?.answer?.chosen ?? '-')
    await expect(page.locator('[data-rimify-check] .rcb__entry')).toHaveText(/(Eintragung|Abnahme).* erforderlich/)
    await shot(page.locator('.kf-step'), 18, info)

    await throughExtras(page, page.locator(`[data-tyre-card="alle:${strict?.id}"]`))
    await expect(page.locator('.kf-step')).not.toContainText(/Auflage|Gutachten|Eintragung|Abnahme/)

    // The top speed decides nothing any more (D-481): until then the E46 at 18 Zoll with papers that say 310 km/h — above the
    // table of tyre load at speed (D-459, D-468) — had no answer and nothing to buy. Now it gets the answer it gets at 226 km/h.
    // Its speed is back as it was after.
    await withCar(page, 'e46', PRODUCT)
    await onSize(page, 18, 'Schwarz matt')
    const at226 = (await onScreen(page)).verdict?.status
    const buy226 = await page.locator('button.pdp__add').isEnabled()
    expect(at226, 'precondition: the E46 has an answer at 18 Zoll').toBeTruthy()
    await topSpeed(page, 'e46', 310)

    try {
        await withCar(page, 'e46', PRODUCT)
        await onSize(page, 18, 'Schwarz matt')
        expect((await onScreen(page)).verdict?.status).toBe(at226)
        expect(await page.locator('button.pdp__add').isEnabled()).toBe(buy226)
    } finally {
        await topSpeed(page, 'e46', 226)
    }
})

test('Komplettrad: Wuchtgewichte and RDKS sensors as lines of their own with their prices, one per wheel — with Nur Felgen none of them', { tag: '@kunde-15' }, async ({ page, context }, info) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await mode(page, 'Komplettrad')
    await toTyres(page)
    await throughExtras(page, page.locator('[data-tyre-card]').first(), 'Mit RDKS-Sensoren')
    await add(page, page.locator('.kf-add'))

    await open(page, '/warenkorb')
    const line = page.locator('.bl__line').first()
    await expect(line.locator('.bl__part-label')).toHaveText(['Felge', 'Reifen', 'Montage und Auswuchten', 'Wuchtgewichte (Silber)'])
    for (const unit of await line.locator('.bl__part-unit').all()) {
        await expect(unit).toHaveText(/^4 × /)
    }

    const summary = page.locator('.cart__summary')
    await expect(summary).toContainText(/RDKS-Sensoren \(4 × 49,00\s€\)/)
    await expect(summary).toContainText(/196,00\s€/)
    await expect(summary).toContainText('MwSt')

    // Nothing of the Gutachten is repeated in the basket (D-526, the client's lists: Storefront 2.1 items 7, 9, 11): no label, no
    // Auflage, no Eintragung — the tyre step said them before the add, the order's confirmation keeps them.
    await expect(line.locator('details[data-auflagen]')).toHaveCount(0)
    await expect(line).not.toContainText(/Auflage|Gutachten|Eintragung|Freigegeben/)
    expect((await box(page.locator('.cart'))).height, 'the basket runs far past the window').toBeLessThan((page.viewportSize()?.height ?? 0) * 3)

    await shot(page.locator('.cart'), 15, info)

    // The rims alone: no Reifen, no Wuchtgewichte, no sensors.
    await newVisitor(page, context)
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await expect(page.locator('.pdp__next')).toHaveCount(0)
    await add(page)
    await open(page, '/warenkorb')
    await expect(page.locator('.bl__line')).toHaveCount(1)
    await expect(page.locator('.bl__parts')).toHaveCount(0)
    await expect(page.locator('.cart')).not.toContainText('RDKS')
    await expect(page.locator('.cart')).not.toContainText('Wuchtgewichte')
})

test('front and rear only in the pairs the Gutachten lists, each with its number — and no minimum of our own beside them (D-481)', { tag: '@kunde-20' }, async ({ page }, info) => {
    await withCar(page, 'e46', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await mode(page, 'Komplettrad')

    const config = await onScreen(page)
    const pairs = config.mischbereifung?.pairs ?? []
    const front = config.verdict?.tyreSizesFront ?? []
    const rear = config.verdict?.tyreSizesRear ?? []
    const every = front.flatMap((f) => rear.filter((r) => r !== f).map((r) => `${f}/${r}`))

    // Only the table's pairs — fewer than the sizes would make — never every combination.
    expect(pairs.length).toBeGreaterThan(1)
    expect(pairs.length).toBeLessThan(every.length)

    // Found without being told where (the operator's brief of 29.10.2026, D-360): the Komplettrad's way on stands in the buy column.
    await toTyres(page)

    const chips = page.locator('.kf-pairs .kf-pair')
    await expect(chips).toHaveText(pairs.map((p) => new RegExp(`vorne ${p.front.replace(/[/]/g, '\\/')} · hinten ${p.rear.replace(/[/]/g, '\\/')}`)))

    // Each pair: the table's number. Until D-481 each axle's minimum from its own axle load stood beside it; the client struck
    // it (19.11.2026) — the shop works out no minimum of its own any more.
    for (const [i] of pairs.entries()) {
        await chips.nth(i).click()
        // Checked once the server's rows for it are in (D-532).
        await expect(chips.nth(i).locator('input')).toBeChecked()
        await expect(page.locator('.kf-source')).toContainText(/Kombination Nr\.\s\d+/)
        await expect(page.locator('.kf-step')).not.toContainText(/Wir prüfen jede Achse|eigenen Achslast|\(\d[\d.]*\skg\) mindestens|Mehr verlangt die|Beide Achsen verlangen/)
    }

    const mix = page.locator('.kf-step')

    await shot(mix, 20, info)
})

test('„Eintragung“ once, in the verdict — and the Gutachten\'s own wording behind „Originaltext anzeigen“', { tag: '@kunde-21' }, async ({ page }, info) => {
    await withCar(page, 'e46', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')

    // The papers' sentence once, in the RIMIFY-Check under the purchase (D-528) — whatever it says, nowhere else on the page.
    const papers = page.locator('[data-rimify-check] .rcb__entry')
    await expect(papers).toBeVisible()
    const sentence = (await papers.textContent())?.trim() ?? ''
    const visible = await page.locator('main').innerText()

    expect(visible.split(sentence).length - 1, `„${sentence}“ stands more than once`).toBe(1)
    expect((visible.match(/Eintragung/g) ?? []).length, '„Eintragung“ stands more than once').toBeLessThanOrEqual(1)

    // The wording as printed, closed until asked for, every sentence of the answer with its page.
    const original = page.locator('details[data-original]')
    await expect(original).toHaveCount(1)
    expect(await original.getAttribute('open')).toBeNull()
    await original.locator('summary').click()
    await expect(original.locator('summary')).toHaveText('Originaltext anzeigen')
    await expect(original.locator('li')).toHaveCount((await onScreen(page)).verdict?.detail?.original?.length ?? -1)
    await expect(original).toContainText('(Seite')

    // The RIMIFY-Check under the purchase holds the papers' sentence, the section below the wording (D-528).
    await shot(page.locator('#auflagen'), 21, info)
})

test('the wording as printed keeps each tyre size\'s sentences under that size: fine-link chains and no chains never in one list', { tag: '@kunde-21' }, async ({ page }) => {
    // The X3 at 19 Zoll: ABE 55255 allows fine-link chains with 235/45 and 245/40, none with 255/40 — by a code beside
    // each size, which the page never shows. Found by the full suite (SWEEP-01) in the list of #21 as first built.
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')

    const original = page.locator('details[data-original]')
    await original.locator('summary').click()

    const lists = await original.locator('ul').evaluateAll((uls) =>
        uls.map((ul) => {
            const before = ul.previousElementSibling
            // \s takes the narrow and the non-breaking space with it: the sizes read as a visitor reads them.
            const plain = (text: string | null | undefined): string => (text ?? '').replace(/\s+/g, ' ').trim()

            return { label: before?.classList.contains('fdt__for') ? plain(before.textContent) : null, text: plain(ul.textContent) }
        }),
    )

    expect(lists.filter((l) => l.text.includes('feingliedrige')).map((l) => l.label)).toEqual(['Nur bei 235/45 R19 und 245/40 R19'])
    expect(lists.filter((l) => l.text.includes('Die Verwendung von Schneeketten ist nicht zulässig')).map((l) => l.label)).toEqual(['Nur bei 255/40 R19'])
    await expect(original.locator('.fdt__original-lede')).toContainText('Gilt ein Satz nur für bestimmte Reifengrößen, stehen diese Größen direkt darüber.')
})

test('no dead „Nur die Felgen bestellen“: where no Komplettrad can be offered, one sentence, a way on, and „Nur Felgen“ right above', { tag: '@kunde-25' }, async ({ page }, info) => {
    // The X3 at 18 Zoll: the Gutachten prescribes particular tyres there, so no Komplettrad can be offered, and the rim
    // alone can. (The E46 at 19 Zoll was this case until the per-axle sets of his #20, D-360: now it sells 2 + 2.)
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 18, 'Schwarz matt')
    await mode(page, 'Komplettrad')

    const refusal = page.locator('.kr-refusal')
    await expect(refusal).toBeVisible()
    await expect(refusal).toContainText(/die Felge allein kannst du sofort bestellen\./i)
    await expect(refusal.getByRole('link', { name: 'Schreib uns' })).toHaveAttribute('href', /^\/kontakt\?/)
    await expect(page.locator('main')).not.toContainText('Nur die Felgen bestellen')

    await shotAround(page, [page.locator('.pdp__mode'), refusal], 25, info)

    // The one sensible action: „Nur Felgen“, which buys.
    await mode(page, 'Nur Felgen')
    await expect(page.locator('button.pdp__add')).toBeEnabled()
    await expect(page.locator('button.pdp__add')).toHaveText('In den Warenkorb')
})

test('Rückfrage: „Product Detail Page needs …“ ends there — the product page as it stands, for him to finish the sentence', { tag: '@kunde-34' }, async ({ page }, info) => {
    await withCar(page, 'e46', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await expect(page.locator('h1')).toHaveText('BORBET DB8GT2')
    await page.evaluate(() => window.scrollTo(0, 0))

    await shot(page, 34, info)
})
