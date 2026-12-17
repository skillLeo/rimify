import { expect, test, type Page } from '../fixtures';
import { SHOP } from '../shop';
import { consentGiven } from '../support';

test.use({ baseURL: SHOP });

/*
 * HQ-24 (S2, Human QA Part C, 31.10.2026) — on Android's Chrome, closing a bottom sheet threw the page's own state
 * away: HSN and TSN typed, then „Wo finde ich HSN und TSN?“ opened and closed, and both fields were empty again, the
 * panel back on „Marke & Modell“; a Fahrzeugschein read and „Übernehmen“ pressed, and the numbers went nowhere; a
 * photo it could not read, and no word of it.
 *
 * A sheet pushes one history entry and pops it on closing; its popstate listener must run before Inertia's, or Inertia
 * takes the pop as Back and renders the page anew from history. The listener counted on capture running first on
 * `window`; Chromium runs a window's listeners in the order they were added, capture or not, and Inertia's was added
 * first. WebKit (the iPhone) runs capture first, so the phone suite there never saw it.
 */

// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, info) => {
    test.skip(!info.project.name.includes('390'), 'the phone homepage and its sheets');
});

async function home(page: Page): Promise<ReturnType<Page['locator']>> {
    await consentGiven(page.context(), SHOP);
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => (document.querySelector('#app') as (Element & { __vue_app__?: unknown }) | null)?.__vue_app__ !== undefined);

    return page.locator('.vpanel').first();
}

async function photograph(page: Page, lines: string[], blur: number): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
    const data = await page.evaluate(([text, radius]) => {
        const canvas = document.createElement('canvas');
        canvas.width = 1400;
        canvas.height = 200 + (text as string[]).length * 120;
        const g = canvas.getContext('2d') as CanvasRenderingContext2D;
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.fillStyle = '#000000';
        g.font = 'bold 64px Arial, Helvetica, sans-serif';
        g.filter = (radius as number) > 0 ? `blur(${radius as number}px)` : 'none';
        (text as string[]).forEach((line, i) => g.fillText(line, 80, 140 + i * 120));

        return canvas.toDataURL('image/png');
    }, [lines, blur] as const);

    return { name: 'zulassungsbescheinigung.png', mimeType: 'image/png', buffer: Buffer.from(data.split(',')[1] ?? '', 'base64') };
}

/*
 * Since the client's #15 (D-531) the phone's homepage panel is the shop's one vehicle selector, as tabs: the help is the
 * facsimile under the fields and the scan a route of its own — no sheet opens, so none can take the page's state with
 * it. What HQ-24 asked of the panel still holds: the numbers typed stay, the numbers read are used, a photo it cannot read
 * says so.
 */
test('HQ-24 opening and closing the help keeps the HSN and TSN typed', async ({ page }) => {
    const panel = await home(page);
    await panel.getByRole('tab', { name: 'HSN/TSN' }).click();
    const hsn = panel.getByRole('textbox', { name: 'HSN', exact: true });
    const tsn = panel.getByRole('textbox', { name: 'TSN', exact: true });
    await hsn.fill('0005');
    await tsn.fill('Z9');

    await panel.getByRole('button', { name: 'Abbildung zeigen' }).click();
    await expect(panel.getByRole('button', { name: 'Neue Zulassungsbescheinigung' })).toBeVisible();
    await panel.getByRole('button', { name: 'Abbildung ausblenden' }).click();

    await expect(panel.getByRole('tab', { name: 'HSN/TSN' })).toHaveAttribute('aria-selected', 'true');
    await expect(hsn).toHaveValue('0005');
    await expect(tsn).toHaveValue('Z9');
    expect(new URL(page.url()).pathname).toBe('/');
});

test('HQ-24 the Fahrzeugschein read and „Übernehmen“ pressed: the numbers are asked with', async ({ page }) => {
    test.setTimeout(120_000);
    const panel = await home(page);

    await panel.getByRole('tab', { name: 'Fahrzeugschein scannen' }).click();
    await panel.locator('input[type="file"]').setInputFiles(await photograph(page, ['Zulassungsbescheinigung Teil I', '2.1   0005', '2.2   582AAB12345'], 0));

    const asked = page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/fahrzeug/schluesselnummern'));
    await panel.getByRole('button', { name: 'Übernehmen' }).click({ timeout: 90_000 });
    // JSON or a form, as the client sends it: Playwright reads both.
    expect((await asked).postDataJSON()).toMatchObject({ hsn: '0005', tsn: '582' });
});

test('HQ-24 a photo it cannot read says so in the scan', async ({ page }) => {
    test.setTimeout(120_000);
    const panel = await home(page);

    await panel.getByRole('tab', { name: 'Fahrzeugschein scannen' }).click();
    await panel.locator('input[type="file"]').setInputFiles(await photograph(page, ['Zulassungsbescheinigung Teil I', '2.1   0005', '2.2   582AAB12345'], 9));

    await expect(panel.getByRole('alert').filter({ hasText: 'Wir konnten HSN und TSN nicht lesen' })).toBeVisible({ timeout: 90_000 });
});
