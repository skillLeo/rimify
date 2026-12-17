import { expect, test } from '../fixtures';
import { SHOP } from '../shop';
import { consentGiven } from '../support';

test.use({ baseURL: SHOP });

/*
 * HQ-25 (S4, Human QA Part C, 31.10.2026) — choosing a car by Marke & Modell on a computer wrote „Applying inline style
 * violates the following Content Security Policy directive“ to the console each time a list opened: reka's list viewport
 * brings a <style> element of its own and takes the CSP nonce from its ConfigProvider, and ours gave it none.
 */

/*
 * Since the client's #15 (D-531) the homepage selects a car with the /felgen-suchen component — no reka combobox is left
 * on the homepage. What HQ-25 asked still holds: choosing a car by Marke & Modell writes no CSP refusal to the console.
 */
test('HQ-25 choosing a car by Marke & Modell on the homepage writes no CSP refusal to the console', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop-1440', 'the desktop hero');
    const refused: string[] = [];
    page.on('console', (m) => {
        if (m.type() === 'error' && /Content Security Policy/.test(m.text())) {
            refused.push(m.text());
        }
    });

    await consentGiven(page.context(), SHOP);
    await page.goto('/', { waitUntil: 'networkidle' });
    const hero = page.getByRole('region', { name: 'Felgen, die an dein Auto dürfen.' });
    await hero.getByRole('tab', { name: 'Marke & Modell' }).click();

    await hero.locator('.vsel__rows .row-item').first().click();
    await expect(hero.getByRole('heading', { name: 'Modell wählen' })).toBeVisible();
    await hero.getByRole('searchbox').fill('ab');
    await expect(hero.locator('.vsel__found')).toBeVisible();

    expect(refused, 'a <style> refused by the CSP').toEqual([]);
});
