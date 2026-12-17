import { expect, test } from '../fixtures'
import { ABNAHME, CARS, PRODUCT, consent, open, pageProps, withCar } from './support'

/*
 * The client's fourth change, in the shop (the operator's brief of 07.11.2026, §5): his mockup's wheel, 8,5 × 18 ET 35 in front and
 * 8,5 × 19 ET 35 behind, on a demo paper for the fourth demo car (`rimify:demo --satz`). The set is one thing to buy, two and two, each
 * version at its own price; neither version is ever four. Since D-529 (the client's Storefront 2.1 item 16) only as Kompletträder:
 * „Nur Felgen“ offers single sizes alone, so the rims-only set and its basket lines are gone from here.
 */

test.beforeEach(async ({ context }) => {
    await consent(context, ABNAHME)
})

const FRONT = /Vorne\s2\s×\s8,5J\s×\s18\sET\s35/
const REAR = /Hinten\s2\s×\s8,5J\s×\s19\sET\s35/

test('„Nur Felgen“ offers no set (Storefront 2.1 item 16, D-529): each version one axle\'s, no answer for it, the way to Kompletträder', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'f30', PRODUCT)

    await expect(page.locator('[data-wheel-sets]')).toHaveCount(0)
    await expect(page.locator('.pdp__variants .pdp__versions:not(.pdp__versions--others) .pdp__version')).toHaveCount(0)
    await expect(page.locator('[data-axle-only]')).toContainText(/nur für die (Vorder|Hinter)achse freigegeben/)
    await expect(page.locator('[data-rimify-check]')).toHaveCount(0)
    await expect(page.locator('.pdp__add')).toBeDisabled()

    // In Kompletträder: the set, both axles named, both diameters its own, the details under each axle, the mode in the address.
    await page.locator('[data-axle-only] button').click()
    const sets = page.locator('[data-wheel-sets]')
    await expect(sets).toBeVisible()

    const chip = sets.locator('button').first()
    await expect(chip).toContainText(FRONT)
    await expect(chip).toContainText(REAR)
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
    await expect(page).toHaveURL(/modus=komplettrad/)
    await expect(page.locator('[data-set-chosen]')).toContainText('Vorne:')
    await expect(page.locator('[data-set-chosen]')).toContainText('Hinten:')
    await expect(page.locator('.pdp__chips .chip[aria-pressed="true"]')).toHaveCount(2)
    await expect(page.locator('[data-spec-axle]')).toHaveCount(2)
})

test('a car that may have four of a version still gets it: the set is not offered beside what it does not concern', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'e46', PRODUCT)

    await expect(page.locator('[data-wheel-sets]')).toHaveCount(0)
    await expect(page.locator('.pdp__variants .pdp__version').first()).toBeVisible()
    await expect(page.locator('.pdp__amount')).toBeVisible()
})

test('a version chosen for another car and now only for a set: the refusal alone, no green answer beside it, and the way to the set', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'e46', PRODUCT)
    const added = page.waitForResponse((r) => r.request().method() === 'POST' && new URL(r.url()).pathname === '/warenkorb')
    await page.locator('.pdp__add').click()
    await added

    await withCar(page, 'f30')
    await open(page, '/warenkorb')
    const line = page.locator('.bl__line').first()
    await expect(line.locator('.bl__reason')).toContainText('nur zusammen mit einer anderen')
    await expect(line.locator('.bl__flags .tag', { hasText: 'Freigegeben' })).toHaveCount(0)

    await line.locator('[data-go-set]').click()
    await page.waitForURL(/satz=/)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('[data-wheel-sets] button').first()).toHaveAttribute('aria-pressed', 'true')
})

test('the listing says the wheel comes only as a set, and its card opens on the set', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'f30')

    const tile = page.locator('main .tile', { hasText: 'DB8GT2' }).first()
    await expect(tile.locator('[data-only-set]')).toContainText('Nur als Kompletträder')
    await expect(tile.locator('.tile__price')).toContainText('für 4 Felgen')
    await expect(tile.locator('.tile__price')).toContainText('996,00')
    await tile.locator('a').first().click()
    await page.waitForURL(/\/felgen\/borbet-db8gt2/)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('[data-wheel-sets] button').first()).toHaveAttribute('aria-pressed', 'true')
})

test('the RIMIFY-Check answers for one version and offers the way to the set, never four of it', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'f30', PRODUCT)
    const props = await pageProps<{ configs: { id: number; finishId: number }[] }>(page)
    const first = props.configs[0]!

    await open(page, `/rimify-check?hersteller=borbet&felge=borbet-db8gt2&ausfuehrung=${first.finishId}&groesse=${first.id}&fahrzeug=${CARS.f30.key}`)

    await expect(page.locator('.chk__nosale-text')).toContainText('nur zusammen mit einer anderen')
    await expect(page.locator('.chk__go')).toHaveCount(0)
    await expect(page.locator('.fit__issue')).toHaveCount(0)
    await page.locator('[data-go-set]').click()
    await page.waitForURL(/satz=/)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('[data-wheel-sets] button').first()).toHaveAttribute('aria-pressed', 'true')
})

test('a Komplettrad on the set: both tyres named per axle, RDKS asked, nothing preselected, one line per axle in the basket', { tag: '@kunde-20' }, async ({ page }) => {
    await withCar(page, 'f30', PRODUCT)

    await page.locator('.pdp__mode .bmc-tile', { hasText: 'Kompletträder' }).click()
    await expect(page.locator('.pdp__next')).toHaveText(/Weiter zum Komplettrad/)
    await page.locator('.pdp__next').click()
    await page.waitForURL(/hinten=\d+/)
    // Since D-489 the set stands in one line above the tyres, each axle on its own (no step „Felge“).
    await expect(page.locator('#kf-tyres-h')).toBeVisible()
    await expect(page.locator('[data-kf-rim]')).toContainText(FRONT)
    await expect(page.locator('[data-kf-rim]')).toContainText(REAR)

    // A row per axle, each in its own size (D-532): the front's tyres on the 18-inch rim, the rear's on the 19-inch.
    const front = page.locator('[data-axle-row="vorne"]')
    const rear = page.locator('[data-axle-row="hinten"]')
    await expect(front.locator('[data-tyre-card]').first()).toBeVisible()
    // No minimum of our own from the car's axle loads (D-481, the client's review of 19.11.2026).
    await expect(page.locator('.kf-step')).not.toContainText(/Wir prüfen jede Achse|eigenen Achslast|\(\d[\d.]*\skg\) mindestens|Mehr verlangt die|Beide Achsen verlangen/)
    await expect(front.locator('h3')).toContainText('R18')
    await expect(rear.locator('h3')).toContainText('R19')
    // The sizes per axle: in the RIMIFY-Check under the combinations (D-532), no longer in the step „Felge“ (D-489).
    await expect(page.locator('[data-rimify-check] .rcb__sizes')).toContainText('R19')
    await front.locator('[data-tyre-card] .tc__pick').first().click()
    await rear.locator('[data-tyre-card]:not([data-blocked]) .tc__pick').first().click()

    await page.getByRole('button', { name: 'Weiter: Extras' }).click()
    await expect(page.locator('input[name="kf-rdks"]:checked')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Weiter: Warenkorb' })).toBeDisabled()
    await page.locator('.kf-swatch').first().click()
    await page.locator('.kf-opt', { hasText: 'Ohne RDKS-Sensoren' }).click()
    await page.getByRole('button', { name: 'Weiter: Warenkorb' }).click()

    // The last step works out no minimum of its own either — it has no answer of its own any more (D-526) — and each axle's two
    // rims stand on a line of their own with their price (D-527, the client's lists: Storefront 2.1 item 6).
    await expect(page.locator('.kf-step')).not.toContainText(/Wir prüfen jede Achse|eigenen Achslast|\(\d[\d.]*\skg\) mindestens|Mehr verlangt die|Beide Achsen verlangen/)
    await expect(page.locator('.kf-basket__label')).toContainText(['2 Felgen vorne', '2 Felgen hinten'])
    await page.locator('.kf-add').click()
    await expect(page.locator('.addp')).toBeVisible()

    await open(page, '/warenkorb')
    const lines = page.locator('.bl__line')
    await expect(lines).toHaveCount(2)
    await expect(lines.nth(0)).toContainText('Komplettrad Vorderachse')
    await expect(lines.nth(0).locator('.bl__size')).toContainText('× 18')
    await expect(lines.nth(1)).toContainText('Komplettrad Hinterachse')
    await expect(lines.nth(1).locator('.bl__size')).toContainText('× 19')

    await open(page, '/kasse')
    const paying = page.locator('.ko__line')
    await expect(paying).toHaveCount(2)
    await expect(paying.nth(0)).toContainText('Komplettrad Vorderachse')
    await expect(paying.nth(1)).toContainText('Komplettrad Hinterachse')
})
