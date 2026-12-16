import { expect, type Page } from '@playwright/test';
import { SHOP } from '../shop';
import { consentGiven, open } from '../support';

/*
 * Shared steps of the Block C interaction bug tests (docs/qa/BUGS.md, C-xx): choosing a car in the storefront
 * (e2e shop at :8010), „Fahrzeug aus diesem Gutachten anlegen" and the load-index confirmation of the
 * Auflagenverzeichnis (admin, :8000). The papers form they also drove is gone since D-524.
 *
 * Nothing here writes to a database:
 *   - the storefront steps choose a car by key numbers (a cookie, no row: FahrzeugController::resolve writes
 *     a gap event only for a MISS);
 *   - the admin steps open a released document answered in the browser as a draft (openAsDraft), and every
 *     write they make is answered in the browser (guardWrites stops anything else).
 */

/** Where the Block C bug tests leave their evidence. Relative to the project root, where Playwright runs. */
export const SHOTS = 'docs/qa/shots/block-c';

/** The seed's Golf GTI (VehicleSeeder: HSN 0603, TSN BGU): one car behind the pair, full vehicle data. */
export const GOLF = { hsn: '0603', tsn: 'BGU' };

/**
 * Chooses a car in the e2e shop the way the key-number form does (POST /fahrzeug/schluesselnummern), with the
 * page's own session and XSRF cookie, so the vehicle cookie lands in the test's browser context.
 */
export async function chooseCar(page: Page, keys: { hsn: string; tsn: string } = GOLF): Promise<void> {
    await consentGiven(page.context(), SHOP);
    await open(page, '/');

    const xsrf = (await page.context().cookies()).find((c) => c.name === 'XSRF-TOKEN');

    expect(xsrf, 'no XSRF-TOKEN cookie on the shop').toBeDefined();

    const response = await page.request.post('/fahrzeug/schluesselnummern', {
        headers: { Accept: 'text/html', 'X-XSRF-TOKEN': decodeURIComponent(xsrf?.value ?? '') },
        form: { hsn: keys.hsn, tsn: keys.tsn },
    });

    expect(
        new URL(response.url()).pathname,
        `HSN ${keys.hsn} / TSN ${keys.tsn} did not lead to the listing — several cars behind the pair, or none (is the e2e shop seeded?)`,
    ).toBe('/felgen');
}
