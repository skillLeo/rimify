import { expect, test, type Page, type Route } from './fixtures';
import { waitForApp } from './bugs/faq-support';
import { SHOP } from './shop';

/*
 * No flicker when a photograph changes (D-530, the client's Storefront 2.1 items 13 and 14): on the product page a view is
 * shown only once it is decoded, and the one before it stays until then; on the listing a tile's second angle comes in only
 * once decoded. Every image is held back here (a slow line, and no cache: a routed request never comes from it), and every
 * frame in between is read: one in which nothing loaded is seen, or the blurred placeholder is, fails.
 */

test.use({ baseURL: SHOP });

/**
 * Every image on a slow line and never from the cache (a routed request is never served from it); the ones `held` names wait
 * until the test lets them go — the moment a person asks for a photograph that is not in yet, made to last.
 */
async function slowLine(page: Page, held: (path: string) => boolean): Promise<() => Promise<void>> {
    const waiting: Route[] = [];
    let open = false;

    await page.route(/\.(avif|webp|jpe?g|png)(\?.*)?$/i, async (route) => {
        if (!open && held(new URL(route.request().url()).pathname)) {
            waiting.push(route);

            return;
        }

        await new Promise((resolve) => setTimeout(resolve, 150));
        await route.continue().catch(() => undefined);
    });

    return async () => {
        open = true;
        await Promise.all(waiting.splice(0).map((route) => route.continue().catch(() => undefined)));
    };
}

/** Reads every frame until stopped: what is seen, whether it has loaded, whether a placeholder shows (rAF, so each paint). */
async function sample(page: Page, holder: string, layers: string): Promise<void> {
    await page.evaluate(({ holder, layers }) => {
        const w = window as unknown as { __frames: string[]; __sampling: boolean };
        w.__frames = [];
        w.__sampling = true;

        const tick = (): void => {
            if (!w.__sampling) {
                return;
            }

            const box = document.querySelector(holder);
            const seen = [...(box?.querySelectorAll<HTMLElement>(layers) ?? [])].filter((p) => Number.parseFloat(getComputedStyle(p).opacity) > 0);
            const loaded = (p: HTMLElement): boolean => {
                const img = p.querySelector('img');

                return img !== null && img.complete && img.naturalWidth > 0;
            };

            if (seen.length === 0 || !seen.some(loaded)) {
                w.__frames.push('empty');
            } else if (seen.some((p) => !loaded(p))) {
                w.__frames.push('half-loaded');
            } else if (seen.some((p) => getComputedStyle(p).backgroundImage !== 'none')) {
                w.__frames.push('placeholder');
            } else {
                w.__frames.push('ok');
            }

            requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    }, { holder, layers });
}

async function frames(page: Page): Promise<string[]> {
    return page.evaluate(() => {
        const w = window as unknown as { __frames: string[]; __sampling: boolean };
        w.__sampling = false;

        return w.__frames;
    });
}

const folder = (src: string): string => new URL(src).pathname.replace(/[^/]+$/, '');
const loaded = (img: HTMLImageElement): boolean => img.complete && img.naturalWidth > 0;

/**
 * The first product page of the listing whose finish was photographed from more than one angle: a tile with a second angle
 * leads to one; else the first pages are opened one by one. On a busy runner twelve pages took most of a minute.
 */
async function galleryPage(page: Page): Promise<string | null> {
    await page.goto('/felgen');
    await waitForApp(page);
    const tile = page.locator('.tile', { has: page.locator('.tile__media--alt') }).first();
    const candidates = (await tile.count()) > 0 ? [await tile.locator('a[href^="/felgen/"]').first().getAttribute('href')] : [];
    const hrefs = await page.locator('.tile a[href^="/felgen/"]').evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute('href') ?? ''))].slice(0, 12));

    for (const href of [...new Set([...candidates.filter((h): h is string => h !== null), ...hrefs])]) {
        await page.goto(href, { waitUntil: 'domcontentloaded' });
        await waitForApp(page);

        if ((await page.locator('.pdp__thumb').count()) > 1) {
            return href;
        }
    }

    return null;
}

test('the product page changes its photograph only once the next one is decoded: no empty frame, no placeholder', async ({ page }) => {
    // Every image on a slow line, held ones waiting for the test: more than a page load's worth of waiting, by design.
    test.setTimeout(120_000)
    const href = await galleryPage(page);
    expect(href, 'no wheel of the e2e shop has a second photograph: nothing was tested').not.toBeNull();

    // Every view but the front one held back until the test lets it go.
    const front = folder(await page.locator('.pdp__picture--on img').evaluate((img: HTMLImageElement) => img.currentSrc || img.src));
    const release = await slowLine(page, (path) => !path.startsWith(front));

    // Not to „load“: that waits for every view's file, and those are the ones held back — on the runner the page sat for two
    // minutes until the test's time ran out (gate of 17.12.2026). The app and the front view are what this step needs.
    await page.goto(href!, { waitUntil: 'domcontentloaded' });
    await waitForApp(page);
    await expect.poll(() => page.locator('.pdp__picture--on img').evaluate(loaded)).toBe(true);
    await expect.poll(() => page.locator('.pdp__well picture[data-layer]').count()).toBeGreaterThan(1);
    const names = await page.locator('.pdp__well picture[data-layer]').evaluateAll((pictures) => pictures.map((p) => (p as HTMLElement).dataset.layer));

    await sample(page, '.pdp__well', 'picture[data-layer]');

    // Asked for while its file is still on the way: the front view stays, whole, for as long as that takes.
    await page.locator('.pdp__thumb').nth(1).click();
    await page.waitForTimeout(800);
    await expect(page.locator('.pdp__picture--on')).toHaveAttribute('data-layer', names[0]!);

    await release();
    await expect.poll(() => page.locator('.pdp__picture--on').getAttribute('data-layer'), { timeout: 10_000 }).toBe(names[1]);

    await page.locator('.pdp__thumb').nth(0).click();
    await expect.poll(() => page.locator('.pdp__picture--on').getAttribute('data-layer')).toBe(names[0]);

    const seen = await frames(page);
    expect(seen.length).toBeGreaterThan(5);
    expect(seen.filter((frame) => frame !== 'ok'), `frames: ${[...new Set(seen)].join(', ')}`).toEqual([]);
});

test('a listing tile shows its second angle only once decoded: the first hover after a reload never flickers', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1440', 'a finger does not hover, and asks for no second angle');

    await page.goto('/felgen');
    await waitForApp(page);
    const first = page.locator('.tile', { has: page.locator('.tile__media--alt') }).first();
    await expect(first, 'no tile of the e2e shop on the first screen has a second photograph: nothing was tested').toBeAttached({ timeout: 10_000 });
    const link = await first.locator('a[href^="/felgen/"]').first().getAttribute('href');
    const second = folder(await first.locator('.tile__media--alt img').evaluate((img: HTMLImageElement) => img.currentSrc || img.src));

    // After a reload, its second angle held back: the first hover comes before it is in — the moment it flickered (item 14).
    const release = await slowLine(page, (path) => path.startsWith(second));
    await page.reload();
    await waitForApp(page);

    const tile = page.locator('.tile', { has: page.locator(`a[href="${link}"]`) }).first();
    await expect.poll(() => tile.locator('.tile__picture:not(.tile__media--alt) img').evaluate(loaded)).toBe(true);
    await tile.evaluate((t) => t.setAttribute('data-flicker-probe', ''));
    await sample(page, '[data-flicker-probe] .tile__media', 'picture');

    await tile.hover();
    await page.waitForTimeout(800);
    await expect(tile.locator('.tile__media--ready')).toHaveCount(0);

    await release();
    await expect(tile.locator('.tile__media--ready')).toBeAttached({ timeout: 10_000 });
    await page.waitForTimeout(300);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);

    const seen = await frames(page);
    expect(seen.length).toBeGreaterThan(5);
    expect(seen.filter((frame) => frame !== 'ok'), `frames: ${[...new Set(seen)].join(', ')}`).toEqual([]);
});
