import { expect, test } from './fixtures'
import { signIn, waitForApp } from './bugs/faq-support'
import { send } from './teardown'

/*
 * Inhalte › Texte (the client's list Storefront 2.1, item 17; B4, D-538): a standard text worded in the admin is what the shop
 * prints from the next page on — in the server's first answer as much as in the browser, so no page shows the default first and
 * the admin's words after — and „Standard wiederherstellen“ puts the default back. One text, put back at the end whatever
 * happens in between.
 */

const KEY = 'kontakt.betreff'
const DEFAULT = 'Betreff'
const OWN = 'Worum geht es?'

test.afterEach(async ({ page }) => {
    await send(page.context(), 'DELETE', `/admin/texte/${KEY}`)
})

async function openRow(page: import('@playwright/test').Page) {
    await page.goto('/admin/texte', { waitUntil: 'networkidle' })
    await waitForApp(page)
    await page.getByLabel('Texte durchsuchen').fill(DEFAULT)

    const row = page.locator(`[data-text="${KEY}"]`)
    await expect(row).toBeVisible()

    return row
}

test('a text worded in Inhalte › Texte is what the shop prints next, and the default comes back', async ({ page }) => {
    await signIn(page)

    // The precondition: the shop prints the default.
    await page.goto('/kontakt', { waitUntil: 'networkidle' })
    await expect(page.locator('label[for="kon-subject"]')).toHaveText(DEFAULT)

    let row = await openRow(page)
    await row.locator('.tx__input').fill(OWN)
    await row.getByRole('button', { name: 'Speichern' }).click()
    await expect(row.locator('.tx__own')).toHaveText('Eigener Text')

    // The server's own answer already prints the words (R-08's rule for the header, kept for every text).
    const html = await (await page.request.get('/kontakt')).text()
    expect(html).toMatch(new RegExp(`<label[^>]*for="kon-subject"[^>]*>${OWN.replace('?', '\\?')}</label>`))

    await page.goto('/kontakt', { waitUntil: 'networkidle' })
    await expect(page.locator('label[for="kon-subject"]')).toHaveText(OWN)

    row = await openRow(page)
    await row.getByRole('button', { name: 'Standard wiederherstellen' }).click()
    await expect(row.locator('.tx__own')).toHaveCount(0)
    await expect(row.locator('.tx__input')).toHaveValue(DEFAULT)

    await page.goto('/kontakt', { waitUntil: 'networkidle' })
    await expect(page.locator('label[for="kon-subject"]')).toHaveText(DEFAULT)
})
