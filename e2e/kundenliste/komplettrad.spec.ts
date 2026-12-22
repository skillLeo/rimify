import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '../fixtures'
import { CARS, PRODUCT, box, onSize, open, pageProps, throughExtras, toTyres, withCar } from './support'

/*
 * The Komplettrad in its steps (the Gutachten rework §9, the client's change of 05.11.2026): 1 Felge, 2 Reifen, 3 Extras, 4 Warenkorb.
 * The address names the step. Nothing is chosen for the customer, and the basket waits for the answer on the sensors. In the acceptance
 * shop, whose X3 is offered several tyres at 19 Zoll and whose E46 only the pairs the Gutachten lists.
 */

async function komplettrad(page: Page): Promise<void> {
    await page.locator('.pdp__mode .bmc-tile', { hasText: 'Kompletträder' }).click()
    await expect(page.locator('.pdp__mode input[value="komplettrad"]')).toBeChecked()
}

async function noSidewaysScroll(page: Page): Promise<void> {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'the page scrolls sideways').toBeLessThanOrEqual(0)
}

test('steps in the address: rim, tyres, extras, basket — Back goes one back, and nothing is chosen for the customer', { tag: ['@kunde-15', '@kunde-18'] }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)

    await expect(page.locator('.pdp__next')).toHaveText(/Weiter zum Komplettrad/)
    await expect(page.locator('.pdp__total')).toHaveText(/^ab /)
    await page.locator('.pdp__next').click()

    // 1 Reifen — since D-489 the first step: the rim in one line above the tyres, its way back to another, and no step „Felge“.
    await page.waitForURL(/\/komplettraeder\?/)
    await expect(page.locator('#kf-tyres-h')).toBeVisible()
    await expect(page.locator('#kf-wheel-h')).toHaveCount(0)
    await expect(page.locator('[data-kf-rim]')).toContainText('Schwarz matt')
    await expect(page.locator('[data-kf-rim] .kf-link')).toHaveAttribute('href', /ausfuehrung=\d+&groesse=\d+/)
    await expect(page.locator('.kf-actions').getByRole('link', { name: 'Zurück' })).toHaveAttribute('href', /\/felgen\/.*groesse=\d+/)
    // No tyre chosen, and the next step waits for one.
    await expect(page.locator('.tc--on')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Weiter: Extras' })).toBeDisabled()
    await noSidewaysScroll(page)

    await page.locator('[data-tyre-card] .tc__pick').first().click()
    await expect(page.locator('.tc--on')).toHaveCount(1)
    await expect(page.locator('.kf-pick')).toContainText('Gewählt:')
    // The step's one action stays in sight, however long the list: on a phone it stood 1.300 px below the tile.
    await expect(page.getByRole('button', { name: 'Weiter: Extras' })).toBeInViewport()

    // 2 Extras: nothing preselected, and the basket waits for the answer on the sensors.
    await page.getByRole('button', { name: 'Weiter: Extras' }).click()
    await expect(page).toHaveURL(/schritt=extras/)
    await expect(page.locator('input[name="kf-rdks"]:checked')).toHaveCount(0)
    await expect(page.locator('input[name="kf-weights"]:checked')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Weiter: Warenkorb' })).toBeDisabled()
    await expect(page.locator('#kf-rdks-hint')).toHaveText('Sag uns zuerst, ob du RDKS-Sensoren brauchst.')
    await expect(page.locator('main')).not.toContainText('Noch nicht beantwortet')
    await expect(page.locator('main')).not.toContainText('an der Kasse')
    await noSidewaysScroll(page)

    await page.locator('.kf-opt', { hasText: 'Ohne RDKS-Sensoren' }).click()
    await expect(page.getByRole('button', { name: 'Weiter: Warenkorb' })).toBeEnabled()
    await expect(page.locator('#kf-rdks-hint')).toHaveCount(0)
    await page.getByRole('button', { name: 'Weiter: Warenkorb' }).click()

    // 3 Warenkorb: every line and the sum.
    await expect(page).toHaveURL(/schritt=warenkorb/)
    await expect(page.locator('.kf-basket__label').first()).toHaveText('4 Felgen')
    await expect(page.locator('.kf-basket tfoot td')).toHaveText(/\d,\d\d\s€$/)
    await noSidewaysScroll(page)

    // Back: one step back at a time, with what was chosen.
    await page.goBack()
    await expect(page.locator('#kf-extras-h')).toBeVisible()
    await expect(page.locator('input[name="kf-rdks"][value="nein"]')).toBeChecked()
    await page.goBack()
    await expect(page.locator('#kf-tyres-h')).toBeVisible()
    await expect(page.locator('.tc--on')).toHaveCount(1)

    // A reload keeps the step and the choice.
    await page.reload()
    await expect(page.locator('#kf-tyres-h')).toBeVisible()
    await expect(page.locator('.tc--on')).toHaveCount(1)
})

// D-526 (the client's lists: Storefront 2.1 items 6, 7, 9, 11): the last step repeats nothing of the Gutachten — no RIMIFY-Check,
// no Auflagen, no way to their wording. The tyre step said this combination's Auflagen before; the order keeps them.
test('the last step says what goes into the basket and what it costs — nothing of the Gutachten (D-526)', { tag: '@kunde-21' }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)
    await throughExtras(page, page.locator('[data-tyre-card]').first())

    await expect(page.locator('.kf-basket__label').first()).toBeVisible()
    await expect(page.locator('.kf-step .fit__to-detail, .kf-step #auflagen, .kf-step [data-rimify-check], .kf-panel')).toHaveCount(0)
    await expect(page.locator('.kf-step')).not.toContainText(/Auflage|Gutachten|Eintragung/)
})

test('front and rear different on a phone: the tyres stand within a few screens, the Auflagen folded behind their count', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'e46', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    const card = await box(page.locator('[data-tyre-card]').first())
    const step = await box(page.locator('.kf-step'))

    expect(card.y - step.y, 'the first tyre stands far down the page').toBeLessThan(1_400)
    // The RIMIFY-Check for the combination, under its tiles (D-532): its Auflagen folded behind their count, as before (D-197).
    await expect(page.locator('[data-rimify-check] details.rcb__fold summary')).toHaveText(/Auflagen und Hinweise aus dem Gutachten anzeigen$/)
    expect(await page.locator('[data-rimify-check] details.rcb__fold').getAttribute('open')).toBeNull()
})

// The interaction review of Phase 4: the second set's „Mit“ charged the first set's sensors unasked, and the same set could go in twice.
test('a second set: the answer on the sensors goes for every wheel, said before it counts, and the basket charges what the step said', { tag: '@kunde-15' }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    const cards = page.locator('[data-tyre-card]')

    await throughExtras(page, cards.first())
    await page.locator('.kf-add').click()
    await expect(page.locator('.addp')).toBeVisible()
    await page.keyboard.press('Escape')

    // In the basket by now: the way there, and no second add under one Summe.
    await expect(page.locator('[data-held]')).toHaveText('Dieses Komplettrad liegt in deinem Warenkorb.')
    await expect(page.locator('.kf-add')).toHaveCount(0)

    await page.getByRole('button', { name: 'Anderen Reifen wählen' }).click()
    await expect(page.locator('.tc--on')).toHaveCount(0)
    await cards.nth(1).locator('.tc__pick').click()
    await page.getByRole('button', { name: 'Weiter: Extras' }).click()

    // What stands for the wheels in the basket, and nothing chosen for this set because of it.
    await expect(page.locator('[data-rdks-shared]')).toContainText('Ohne RDKS-Sensoren')
    await expect(page.locator('input[name="kf-rdks"]:checked')).toHaveCount(0)

    const yes = page.locator('.kf-opt', { hasText: 'Mit RDKS-Sensoren' })

    await expect(yes).toContainText(/8 × 49,00\s€/)
    await page.locator('.kf-swatch').first().click()
    await yes.click()
    await page.getByRole('button', { name: 'Weiter: Warenkorb' }).click()
    await expect(page.locator('.kf-sum')).toContainText('schon im Warenkorb')
    await page.locator('.kf-add').click()
    await expect(page.locator('.addp')).toBeVisible()

    await open(page, '/warenkorb')
    await expect(page.locator('.cart__summary')).toContainText(/RDKS-Sensoren \(8 × 49,00\s€\)/)
})

test('another car on the way: nothing chosen for the last one stands, and nothing paid', { tag: '@kunde-15' }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)

    const id = await onSize(page, 19, 'Schwarz matt')

    await komplettrad(page)
    await toTyres(page)
    await page.locator('[data-tyre-card] .tc__pick').first().click()
    await page.getByRole('button', { name: 'Weiter: Extras' }).click()
    await page.locator('.kf-opt', { hasText: 'Mit RDKS-Sensoren' }).click()

    await open(page, `/komplettraeder?groesse=${id}&schritt=extras&fahrzeug=${CARS.e46.key}`)

    await expect(page.locator('#kf-tyres-h')).toBeVisible()
    await expect(page.locator('.tc--on')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Weiter: Extras' })).toBeDisabled()
})

test('a step asked for without what it needs opens the first that can be shown', { tag: '@kunde-18' }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)

    const id = await onSize(page, 19, 'Schwarz matt')

    await open(page, `/komplettraeder?groesse=${id}&schritt=warenkorb`)
    await expect(page.locator('#kf-tyres-h')).toBeVisible()
    await expect(page.locator('.kf-basket')).toHaveCount(0)
})

/* The acceptance set holds one maker and one season, so it has no filter to press; pressing them is Komplettrad/Index.test.ts. The order
 * is the server's since D-532: each change asks it for the rows again, the address saying which. */
test('the order: by price either way and by brand, and the count says how many fit', { tag: '@kunde-18' }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    const cards = page.locator('[data-tyre-card]')
    const total = await cards.count()

    expect(total, 'the X3 at 19 Zoll is offered tyres').toBeGreaterThan(1)
    await expect(page.locator('.ar__count')).toHaveText(`${total} Reifen`)

    const prices = async (): Promise<number[]> =>
        (await page.locator('[data-tyre-card] .tc__set').allTextContents()).map((text) => Number(text.replace(/[^\d,]/g, '').replace(',', '.')))
    const brands = async (): Promise<string[]> => (await page.locator('[data-tyre-card] .tc__brand').allTextContents()).map((text) => text.trim())

    // The cheapest first unless asked otherwise.
    expect(await prices()).toEqual([...(await prices())].sort((a, b) => a - b))
    await page.locator('.kf-sort__select').selectOption('preis-ab')
    await expect(page).toHaveURL(/sortierung=preis-ab/)
    expect(await prices()).toEqual([...(await prices())].sort((a, b) => b - a))
    await page.locator('.kf-sort__select').selectOption('marke')
    await expect(page).toHaveURL(/sortierung=marke/)
    expect(await brands()).toEqual([...(await brands())].sort((a, b) => a.localeCompare(b, 'de')))
    // Back to the cheapest first: no word of it in the address.
    await page.locator('.kf-sort__select').selectOption('preis-auf')
    await expect(page).not.toHaveURL(/sortierung=/)
    expect(await prices()).toEqual([...(await prices())].sort((a, b) => a - b))
})

// D-481 (the client's review of 19.11.2026): the shop works out no minimum of its own from the car's axle loads any more —
// neither the tyre step nor the last step says one, for any pair. What the paper prints beside a size is all there is.
test('neither the tyre step nor the last step says a minimum of our own for the pair chosen (D-481)', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'e90', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    const chips = page.locator('.kf-pairs .kf-pair')
    const pairs = await chips.count()
    expect(pairs, 'precondition: this car has more than one pair to choose from').toBeGreaterThan(1)

    await chips.nth(pairs - 1).click()
    await expect(page).toHaveURL(/kombination=/)
    await expect(page.locator('[data-tyre-card]').first()).toBeVisible()
    await expect(page.locator('.kf-step')).not.toContainText(/Wir prüfen jede Achse|eigenen Achslast|\(\d[\d.]*\skg\) mindestens|Mehr verlangt die|Beide Achsen verlangen/)

    await throughExtras(page, page.locator('[data-tyre-card]').first())

    // The last step: its lines, and no answer of its own any more (D-526) — so no minimum either.
    await expect(page.locator('.kf-basket__label').first()).toBeVisible()
    await expect(page.locator('.kf-step')).not.toContainText(/Wir prüfen jede Achse|eigenen Achslast|\(\d[\d.]*\skg\) mindestens|Mehr verlangt die|Beide Achsen verlangen/)
})

test('„Details“ shows all about a tyre without choosing it, and fits a phone: no line cut off, no sideways scroll', { tag: '@kunde-15' }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    await page.locator('.tc__details').first().click()

    const dialog = page.getByRole('dialog')

    await expect(dialog).toBeVisible()
    await expect(page.locator('.tc--on')).toHaveCount(0)

    // The operator's note on the sketch: „Y: bis 300 km/h“ and „Beispielwert“ ran off the right edge at 390.
    const clipped = await dialog.evaluate((root) => {
        const edge = root.getBoundingClientRect().right
        const inner = [...root.querySelectorAll<HTMLElement>('*')].filter((el) => el.getBoundingClientRect().right > edge + 0.5)

        return { sideways: root.scrollWidth - root.clientWidth, past: inner.map((el) => el.className).slice(0, 5) }
    })

    expect(clipped.sideways, 'the dialog scrolls sideways').toBeLessThanOrEqual(0)
    expect(clipped.past, 'something stands past the dialog’s edge').toEqual([])
    await noSidewaysScroll(page)

    // Its buttons in sight, however long a real tyre's label makes the dialog.
    await expect(dialog.getByRole('button', { name: 'Auswählen' })).toBeInViewport()

    await dialog.getByRole('button', { name: 'Auswählen' }).click()
    await expect(page.locator('.tc--on')).toHaveCount(1)
})

// The client's lists, Storefront 2.1 items 4 and 6 (D-532): a tyre per axle, each axle's two on their own, never every front with every rear.
test('front and rear different: a row per axle with its size, each axle on its own, and the basket gets two and two', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'e46', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    const front = page.locator('[data-axle-row="vorne"]')
    const rear = page.locator('[data-axle-row="hinten"]')
    const next = page.getByRole('button', { name: 'Weiter: Extras' })

    await expect(page.locator('[data-axle-row]')).toHaveCount(2)
    await expect(front.locator('h3')).toContainText(/Vorderachse \d{3}\/\d{2} R\d{2}/)
    await expect(rear.locator('h3')).toContainText(/Hinterachse \d{3}\/\d{2} R\d{2}/)
    await expect(front.getByRole('radiogroup')).toHaveCount(1)
    await expect(rear.getByRole('radiogroup')).toHaveCount(1)
    await expect(next).toBeDisabled()
    await noSidewaysScroll(page)

    // The rim's field never widens the page, however long a set's name (D-541): the preview's „Satz: Vorne 2 × 10J × 18
    // ET 30 · Hinten 2 × 9J × 19 ET 30“ made a phone scroll sideways; this list's names are shorter, so one is added here.
    const field = page.locator('#kf-rim')

    await expect(field, 'precondition: no rim field to switch on this page').toBeVisible()
    await field.evaluate((select) => {
        const option = document.createElement('option')
        option.textContent = 'Satz: Vorne 2 × 10J × 18 ET 30 · Hinten 2 × 9J × 19 ET 30 · Satz: Vorne 2 × 8,5J × 18 ET 25'
        option.dataset.e2e = 'long'
        select.append(option)
    })
    await noSidewaysScroll(page)
    await field.locator('option[data-e2e="long"]').evaluate((option) => option.remove())

    // Each row a radio group named by its heading, nothing axe finds wrong in them (D-532).
    const axe = await new AxeBuilder({ page }).include('[data-axle-row]').include('[data-rimify-check]').analyze()

    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])

    // One axle chosen is not a set: the way on waits for the other.
    await front.locator('[data-tyre-card] .tc__pick').first().click()
    await expect(next).toBeDisabled()
    await expect(page.locator('#kf-pick')).toHaveText('Wähl noch einen Reifen für die Hinterachse.')
    await rear.locator('[data-tyre-card]:not([data-blocked]) .tc__pick').first().click()
    await expect(next).toBeEnabled()
    await expect(page).toHaveURL(/reifen_vorne=\d+/)
    await expect(page).toHaveURL(/reifen_hinten=\d+/)

    const sum = page.locator('[data-step-summary]')

    await expect(sum).toContainText('Vorderachse')
    await expect(sum).toContainText('Hinterachse')
    await expect(sum.locator('.kf-sum__price')).toHaveText([/^2 × /, /^2 × /])

    // The address holds the choice: a reload keeps both.
    await page.reload()
    await expect(page.locator('.tc--on')).toHaveCount(2)

    await throughExtras(page, front.locator('.tc--on'))
    await page.locator('.kf-add').click()
    await expect(page.locator('.addp')).toBeVisible()

    // In the basket: two wheels per axle, each with its tyre.
    await open(page, '/warenkorb')
    await expect(page.locator('.bl__line')).toHaveCount(2)
    await expect(page.locator('.bl__line').first()).toContainText('Komplettrad Vorderachse')
    await expect(page.locator('.bl__line').nth(1)).toContainText('Komplettrad Hinterachse')
    await expect(page.locator('.bl__line').first().locator('.bl__part-unit').first()).toHaveText(/^2 × /)
})

test('without a car: the reason and the way to one, which comes back to this rim', { tag: '@kunde-25' }, async ({ page, context }) => {
    await withCar(page, 'x3', PRODUCT)

    const id = await onSize(page, 19, 'Schwarz matt')

    await context.clearCookies()
    await open(page, `/komplettraeder?groesse=${id}`)

    const refusal = page.locator('.kr-refusal')

    await expect(refusal).toContainText('zuerst dein Fahrzeug')
    await expect(page.getByRole('button', { name: 'Weiter: Extras' })).toBeDisabled()
    await expect(refusal.getByRole('link', { name: 'Fahrzeug wählen' })).toHaveAttribute('href', new RegExp(`^/felgen-suchen\\?zurueck=.*groesse%3D${id}`))
})

test('the steps stay within a phone’s width with the whole page laid out', { tag: '@kunde-18' }, async ({ page }) => {
    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    const first = await box(page.locator('[data-tyre-card]').first())

    expect(first.x).toBeGreaterThanOrEqual(0)
    expect(first.x + first.width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0)
    // The tyres are the first step since D-489: the product page's link names no step, and the page opens on them.
    expect((await pageProps<{ schritt: number | null }>(page)).schritt).toBeNull()
})

// Storefront 2.1 item 18 (D-545): Sommer, Winter and Ganzjahr do not mix. One season for the whole set, always one chosen, never
// two — the address included; a season an axle has no tyres in stands greyed out. Mixing through the address or the basket: Pest.
test('one season for the whole set: always one chosen, never two, also from the address', { tag: '@kunde-18' }, async ({ page }) => {
    type Step = { achsen: { filter: { season: string | null }; facets: { seasons: { value: string; label: string; available: boolean }[] } } }

    await withCar(page, 'x3', PRODUCT)
    await onSize(page, 19, 'Schwarz matt')
    await komplettrad(page)
    await toTyres(page)

    const toggle = page.locator('.kf-filters__toggle')

    if (await toggle.isVisible()) {
        await toggle.click()
    }

    const group = page.getByRole('radiogroup', { name: 'Saison' })
    const facets = (await pageProps<Step>(page)).achsen.facets.seasons

    await expect(group.getByRole('radio')).toHaveText(['Sommerreifen', 'Winterreifen', 'Ganzjahresreifen'])
    await expect(group.getByRole('radio', { checked: true })).toHaveCount(1)

    for (const season of facets) {
        const radio = group.getByRole('radio', { name: season.label })

        await (season.available ? expect(radio).toBeEnabled() : expect(radio).toBeDisabled())
    }

    // The season chosen stands in the address once it is pressed again: nothing changes, nothing is asked.
    const chosen = (await pageProps<Step>(page)).achsen.filter.season
    const before = page.url()

    await group.getByRole('radio', { checked: true }).click()
    expect(page.url()).toBe(before)

    // Every season at once in the address is one season on the page.
    const url = new URL(page.url())

    url.searchParams.set('saison', 'sommer,winter,ganzjahres')
    await open(page, url.pathname + url.search)

    // On a phone the filters stand behind their toggle again after the page is opened anew.
    if (await toggle.isVisible()) {
        await toggle.click()
    }

    // The first named, where both axles have it; else the season the page chose on its own.
    expect((await pageProps<Step>(page)).achsen.filter.season).toBe(facets.find((s) => s.value === 'sommer')?.available === true ? 'sommer' : chosen)
    await expect(page.getByRole('radiogroup', { name: 'Saison' }).getByRole('radio', { checked: true, includeHidden: true })).toHaveCount(1)
    await noSidewaysScroll(page)
})
