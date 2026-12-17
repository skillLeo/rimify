import { mkdirSync } from 'node:fs'
import { expect, type BrowserContext, type Locator, type Page, type TestInfo } from '@playwright/test'
import { CONSENT_COOKIE, REVIEW_PASSWORD } from '../support'
import { answerSecondStep } from '../totp'

/*
 * The client's list as a suite (the operator's brief „THE 34“ §0). Every test carries its item's tag — `@kunde-01` …
 * `@kunde-34` — and leaves one picture per item and width of exactly the thing the item is about:
 * docs/qa/shots/kundenliste/<nr>-<breite>.png, written again on every run. `npm run kundenliste` runs only these tests
 * and writes docs/review/KUNDENLISTE.md from their results (scripts/kundenliste/run.mjs).
 */

/** The acceptance shop: the preview's empty start plus `rimify:demo --abnahme` (KundenlisteShopSeeder). */
export const ABNAHME = process.env.E2E_ABNAHME_URL ?? 'http://127.0.0.1:8014'

export const ABNAHME_DB = {
    DB_PORT: process.env.E2E_SHOP_DB_PORT ?? '3308',
    DB_DATABASE: process.env.E2E_ABNAHME_DB_NAME ?? 'rimify_wf_abnahme_e2e',
}

/** The acceptance set's three demo cars, as an address names them (VehicleKey; the client's #8). */
export const CARS = {
    e90: { key: '0005-Z90-00001', label: '320i Limousine (Demo)', model: '3er (E90)', tsn: 'Z90' },
    e46: { key: '0005-Z46-00001', label: '320i Limousine (Demo)', model: '3er (E46)', tsn: 'Z46' },
    x3: { key: '0005-Z83-00001', label: '2.0d (Demo)', model: 'X3 (E83)', tsn: 'Z83' },
    /** 18 inch in front, 19 behind: only as a set (`rimify:demo --satz`, the client's fourth change). */
    f30: { key: '0005-Z30-00001', label: '316d Limousine (Demo)', model: '3er (F30)', tsn: 'Z30' },
} as const

export const PRODUCT = '/felgen/borbet-db8gt2'

/** `1440` or `390`: the width a project's pictures are named after. */
export function breite(info: TestInfo): '1440' | '390' {
    return info.project.name.includes('390') ? '390' : '1440'
}

export function isPhone(info: TestInfo): boolean {
    return breite(info) === '390'
}

/** Where an item's pictures go: his storefront list's (1–34), or his admin list's (201–218, `npm run adminliste`). */
function shotsFor(nr: number): { dir: string; name: string } {
    return nr >= 200 ? { dir: 'docs/qa/shots/adminliste', name: `admin-${nr}` } : { dir: 'docs/qa/shots/kundenliste', name: `kunde-${String(nr).padStart(2, '0')}` }
}

function shotPath(nr: number, info: TestInfo): string {
    const { dir } = shotsFor(nr)
    mkdirSync(dir, { recursive: true })

    return `${dir}/${String(nr).padStart(2, '0')}-${breite(info)}.png`
}

/** The item's picture at this width: the element itself where one is given, never the whole page by default. */
export async function shot(target: Page | Locator, nr: number, info: TestInfo, options: { fullPage?: boolean } = {}): Promise<void> {
    if ('scrollIntoViewIfNeeded' in target) {
        await shotAround(target.page(), [target], nr, info, 0)

        return
    }

    const path = shotPath(nr, info)

    await target.screenshot({ path, animations: 'disabled', fullPage: options.fullPage ?? false })
    await info.attach(`${shotsFor(nr).name}-${breite(info)}`, { path, contentType: 'image/png' })
}

/** The union of the targets' boxes, in the window's coordinates. */
async function union(targets: Locator[]): Promise<{ x: number; y: number; width: number; height: number }> {
    const boxes = await Promise.all(targets.map((t) => box(t)))
    const x = Math.min(...boxes.map((b) => b.x))
    const y = Math.min(...boxes.map((b) => b.y))

    return { x, y, width: Math.max(...boxes.map((b) => b.x + b.width)) - x, height: Math.max(...boxes.map((b) => b.y + b.height)) - y }
}

/**
 * The bars that stay put while the page scrolls — the header and the vehicle bar at the top, a price bar at the bottom:
 * how far they reach into the window from each edge. A picture of one of them is not covered by itself.
 */
async function bars(target: Locator): Promise<{ top: number; bottom: number }> {
    return target.evaluate((el) => {
        const edge = (e: Element): 'top' | 'bottom' | null => {
            if (!['fixed', 'sticky'].includes(getComputedStyle(e).position)) {
                return null
            }

            const r = e.getBoundingClientRect()

            return r.top <= 5 ? 'top' : r.bottom >= window.innerHeight - 5 ? 'bottom' : null
        }
        const own = new Set<string>()

        for (let e: Element | null = el; e !== null; e = e.parentElement) {
            const at = edge(e)

            if (at !== null) {
                own.add(at)
            }
        }

        let top = 0
        let bottom = 0

        for (const e of document.querySelectorAll('body *')) {
            const r = e.getBoundingClientRect()

            if (r.height === 0 || r.height >= window.innerHeight / 2 || r.bottom <= 0 || r.top >= window.innerHeight) {
                continue
            }

            const at = edge(e)

            if (at === 'top' && !own.has('top')) {
                top = Math.max(top, r.bottom)
            } else if (at === 'bottom' && !own.has('bottom')) {
                bottom = Math.max(bottom, window.innerHeight - r.top)
            }
        }

        return { top, bottom }
    })
}

/**
 * Whether the target sits in a panel that sticks while the page scrolls but is no bar at an edge — the product page's
 * purchase panel at 1440. Such a panel does not move with a scroll the way the page does, and once it is pushed past the
 * top it reads as the target's own bar there, so the header was left out of the reckoning and covered the target (207).
 */
async function inStickyPanel(target: Locator): Promise<boolean> {
    return target.evaluate((el) => {
        for (let e: Element | null = el.parentElement; e !== null; e = e.parentElement) {
            const style = getComputedStyle(e)

            // Sticking to the top (a save bar sticks to the bottom), and not standing at the edge as a bar does.
            if (style.position === 'sticky' && style.top !== 'auto' && Math.abs(e.getBoundingClientRect().top) > 5) {
                return true
            }
        }

        return false
    })
}

/** A target in a sticky panel, pictured where the page lays it out unscrolled: from the top, the window as tall as needed. */
async function shotFromTop(page: Page, targets: Locator[], path: string, view: { width: number; height: number }, pad: number, reserve: number): Promise<void> {
    const toTop = async (): Promise<void> => {
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.waitForTimeout(150)
    }

    await toTop()
    let area = await union(targets)
    const needed = Math.ceil(area.y + area.height + pad + reserve)
    const taller = needed > view.height

    if (taller) {
        await page.setViewportSize({ width: view.width, height: needed })
        await page.waitForTimeout(200)
        await toTop()
        area = await union(targets)
    }

    const x = Math.max(0, area.x - pad)
    const y = Math.max(0, area.y - pad)
    const height = (page.viewportSize() ?? view).height

    await page.screenshot({ path, animations: 'disabled', clip: { x, y, width: Math.min(view.width, area.x + area.width + pad) - x, height: Math.min(height, area.y + area.height + pad) - y } })

    if (taller) {
        await page.setViewportSize(view)
    }
}

/**
 * The item's picture around one element or several at once — a heading and the line under it, a row and the note about
 * it — `pad` pixels round them, taken inside the window: scrolled to stand just under the header and the vehicle bar
 * (which would otherwise cover its top), and the window made taller first where it does not fit. A full-page capture is
 * not used: it enlarges the window as it takes the picture, and a page that sizes by the window's height (the product
 * photograph, 56vh on a phone) then lies elsewhere than where it was measured.
 */
export async function shotAround(page: Page, targets: Locator[], nr: number, info: TestInfo, pad = 16): Promise<void> {
    const path = shotPath(nr, info)
    const view = page.viewportSize() ?? { width: 1440, height: 900 }
    const first = targets[0]

    if (first === undefined) {
        throw new Error('a picture of nothing')
    }

    // Room for a price bar that appears only once the page has scrolled (the product page's, on a phone).
    const reserve = 160

    if (await inStickyPanel(first)) {
        await shotFromTop(page, targets, path, view, pad, reserve)
        await info.attach(`${shotsFor(nr).name}-${breite(info)}`, { path, contentType: 'image/png' })

        return
    }

    await first.scrollIntoViewIfNeeded()
    let chrome = await bars(first)
    let area = await union(targets)
    const needed = Math.ceil(area.height + 2 * pad + chrome.top + Math.max(chrome.bottom, reserve))
    const taller = needed > view.height

    if (taller) {
        await page.setViewportSize({ width: view.width, height: needed })
        await page.waitForTimeout(200)
        area = await union(targets)
    }

    // Just under the bars at the top, then measured again where it now stands — and the bars with it, since a price
    // bar comes and goes with the scroll.
    await page.evaluate((by) => window.scrollBy(0, by), area.y - chrome.top - pad)
    await page.waitForTimeout(150)
    area = await union(targets)
    chrome = await bars(first)

    const height = (page.viewportSize() ?? view).height
    const x = Math.max(0, area.x - pad)
    const y = Math.max(chrome.top, area.y - pad)
    const clip = { x, y, width: Math.min(view.width, area.x + area.width + pad) - x, height: Math.min(height - chrome.bottom, area.y + area.height + pad) - y }

    await page.screenshot({ path, animations: 'disabled', clip })

    if (taller) {
        await page.setViewportSize(view)
    }

    await info.attach(`${shotsFor(nr).name}-${breite(info)}`, { path, contentType: 'image/png' })
}

/** The choice a returning visitor has already made, so the cookie sheet stays out of the picture. */
export async function consent(context: BrowserContext, baseURL: string): Promise<void> {
    await context.addCookies([
        {
            name: CONSENT_COOKIE,
            value: encodeURIComponent(JSON.stringify({ necessary: true, statistics: false, decidedAt: '2026-01-01T00:00:00.000Z' })),
            url: baseURL,
        },
    ])
}

/**
 * A new visitor in the same window: off the page first, then the cookies gone and the consent given again. A page's
 * answer still on its way would otherwise set its session cookie again after the cookies were cleared — the basket or
 * the car of the round before comes back (review-roles, 17.10.2026: the next sign-in landed in the account before).
 * Leaving the page ends every request it had.
 */
export async function newVisitor(page: Page, context: BrowserContext): Promise<void> {
    await page.goto('about:blank')
    await context.clearCookies()
    await consent(context, ABNAHME)
}

/** Open a page and wait until the client has taken over the server's frame and the fonts are in. */
export async function open(page: Page, path: string): Promise<void> {
    await page.goto(path, { waitUntil: 'networkidle' })
    // A full catalogue's homepage on a busy machine can take its time to hydrate; a minute, not twenty seconds.
    await page.waitForFunction(() => (document.querySelector('#app') as (Element & { __vue_app__?: unknown }) | null)?.__vue_app__ !== undefined, null, {
        timeout: 60_000,
    })
    await page.evaluate(() => document.fonts.ready)
}

/** The page with the car chosen through its address (the client's #8): the server takes it and keeps it. */
export async function withCar(page: Page, car: keyof typeof CARS, path = '/felgen'): Promise<void> {
    await open(page, `${path}${path.includes('?') ? '&' : '?'}fahrzeug=${CARS[car].key}`)
}

/** The current page's props as Inertia holds them: the history entry's after a visit, the server's frame before one. */
export async function pageProps<T = Record<string, unknown>>(page: Page): Promise<T> {
    return page.evaluate(() => {
        const state = (window.history.state as { page?: { props?: unknown } } | null)?.page?.props
        const frame = JSON.parse((document.getElementById('app') as HTMLElement | null)?.dataset.page ?? '{}') as { props?: unknown }

        return (state ?? frame.props ?? {}) as never
    })
}

type Config = { id: number; diameterIn: number; finishId: number; verdict: { status: string; sellable: boolean } | null }

/** The product page on one size: its diameter and finish, as the page's own props name them. */
export async function onSize(page: Page, inch: number, finish: 'Schwarz matt' | 'Bronze matt'): Promise<number> {
    const props = await pageProps<{ configs: Config[]; finishes: { id: number; name: string }[] }>(page)
    const finishId = props.finishes.find((f) => f.name === finish)?.id
    const config = props.configs.find((c) => c.diameterIn === inch && c.finishId === finishId)

    if (!config) {
        throw new Error(`no ${inch}-inch ${finish} size on this page`)
    }

    const url = new URL(page.url())
    url.searchParams.set('groesse', String(config.id))
    url.searchParams.set('ausfuehrung', String(finishId))
    await open(page, url.pathname + url.search)

    return config.id
}

/**
 * Into the basket from the product page as a customer does it: the button beside the price — and back only once the
 * server has answered the add, so a navigation right after it cannot cut the request off.
 */
export async function addToBasket(page: Page): Promise<void> {
    const button = page.locator('main').getByRole('button', { name: /In den Warenkorb/ }).first()
    await button.scrollIntoViewIfNeeded()
    await Promise.all([
        page.waitForResponse((r) => new URL(r.url()).pathname === '/warenkorb' && r.request().method() === 'POST'),
        button.click(),
    ])
    await expect(page.getByText('Zum Warenkorb hinzugefügt.').first()).toBeVisible()
}

/** The layout box of an element, for comparing positions; throws when it has none. */
export async function box(locator: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
    const b = await locator.boundingBox()

    if (!b) {
        throw new Error('the element has no box')
    }

    return b
}

/** From a product page with „Kompletträder“ chosen: on to its steps, as far as the tyres, every one of every row on the page. */
export async function toTyres(page: Page): Promise<void> {
    await page.locator('a.pdp__next').click()
    // Since D-489 the steps open on the tyres: no step „Felge“ in between.
    await expect(page.locator('#kf-tyres-h')).toBeVisible()
    await allTyres(page)
}

/** Every row's next tyres until none are left: the server sends twelve a row at a time (D-532). */
export async function allTyres(page: Page): Promise<void> {
    const more = page.locator('.ar__more button')

    for (let round = 0; round < 20 && (await more.count()) > 0; round++) {
        const before = await page.locator('[data-tyre-card]').count()

        await more.first().click()
        await expect.poll(() => page.locator('[data-tyre-card]').count()).toBeGreaterThan(before)
    }
}

/**
 * A tyre chosen — and on a set per axle, the other axle's first tyre that goes with it (D-532) —, on through the extras
 * (nothing is chosen for the customer) to the step with the basket's button.
 */
export async function throughExtras(page: Page, card: Locator, rdks: 'Mit RDKS-Sensoren' | 'Ohne RDKS-Sensoren' = 'Ohne RDKS-Sensoren'): Promise<void> {
    await card.locator('.tc__pick').click()
    await expect(card).toHaveClass(/tc--on/)

    for (const axle of await page.locator('[data-axle-row]').all()) {
        if ((await axle.locator('.tc--on').count()) === 0) {
            await axle.locator('[data-tyre-card]:not([data-blocked]) .tc__pick').first().click()
            await expect(axle.locator('.tc--on')).toHaveCount(1)
        }
    }

    await page.getByRole('button', { name: 'Weiter: Extras' }).click()
    // The weights' colour, as a person chooses it: on the preview both of the client's colours cost extra (#15).
    await page.locator('.kf-swatch').first().click()
    await page.locator('.kf-opt', { hasText: rdks }).click()
    await page.getByRole('button', { name: 'Weiter: Warenkorb' }).click()
    await expect(page.locator('.kf-basket')).toBeVisible()
}

/**
 * A car's top speed as its papers state it (Feld T), set in the admin of the acceptance shop — in a window of its own, so the
 * customer's session and car in `page` stay as they were (D-468).
 *
 * Since D-459 the shop reads ETRTO's table at every speed it holds, 210 to 300 km/h: a car of the acceptance set no longer
 * gets „Noch nicht bestätigt“ for want of a Gutachten's own table. A car above 300 km/h is the case the table cannot answer,
 * and the shop says so and sells nothing; the tests that show that set the speed for the length of the test, and back.
 */
export async function topSpeed(page: Page, car: keyof typeof CARS, kmh: number): Promise<void> {
    const context = await page.context().browser()?.newContext({ baseURL: ABNAHME, viewport: { width: 1440, height: 900 } })

    if (context === undefined) {
        throw new Error('rig: no browser for the admin window')
    }

    try {
        const admin = await context.newPage()
        await admin.goto(`${ABNAHME}/admin/anmelden`, { waitUntil: 'networkidle' })
        await admin.fill('#lg-mail', 'admin@rimify.test')
        await admin.fill('#lg-pass', REVIEW_PASSWORD)
        await admin.locator('button[type=submit]').first().click()
        // The Admin review account is a Super-Admin: its second step (D-514), with the development key.
        await answerSecondStep(admin)
        await admin.waitForURL(/\/admin(\?.*)?$/, { timeout: 30_000 })

        // The list finds a car by HSN and TSN together, as the papers print them.
        const [hsn, tsn] = CARS[car].key.split('-')
        await admin.goto(`${ABNAHME}/admin/fahrzeuge?q=${encodeURIComponent(`${hsn}/${tsn}`)}`, { waitUntil: 'networkidle' })
        await admin.locator('main tbody tr', { hasText: CARS[car].tsn }).locator('a').first().click()
        await admin.waitForURL(/\/admin\/fahrzeuge\/\d+$/, { timeout: 30_000 })
        await admin.waitForLoadState('networkidle')

        const speed = admin.locator('#fs-speed')
        await speed.fill(String(kmh))
        const saved = admin.waitForResponse((r) => r.request().method() === 'PUT' && /\/admin\/fahrzeuge\/\d+$/.test(new URL(r.url()).pathname))
        await admin.locator('.fs-form').getByRole('button', { name: 'Speichern' }).click()
        expect((await saved).status(), `rig: the ${car}'s top speed of ${kmh} km/h is stored`).toBeLessThan(400)
        await admin.waitForLoadState('networkidle')
        await expect(speed).toHaveValue(String(kmh))
    } finally {
        await context.close()
    }
}
