import { expect, test } from './fixtures'
import { signIn, waitForApp } from './bugs/faq-support'
import { busiestDocument } from './bugs/gutachten-support'

/*
 * Admin 2.1 Nr. 2 (D-533): „Ansehen“ opens a released Gutachten in the five steps, to read, without a new Fassung. Walked
 * through all five steps: the line names the Fassung, nothing on the page writes, and not one request but a read leaves it.
 * The shots of the view (docs/qa/shots/b2/) are the release report's proof.
 */

// QA evidence stays out of git while the repository is public (.gitignore: /storage/qa-evidence/).
const DIR = 'storage/qa-evidence/b2'

/* The example Gutachten are seeded with a PDF key and no file (database/seeders/ApprovalSeeder.php): the reading pane would frame the
   404 page, which refuses every frame. A one-page PDF answers that one GET, so every other error and every write still counts. */
const ONE_PAGE_PDF = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n'

test('a released Gutachten opens in the five steps to read, and nothing leaves the page but reads', async ({ page }, info) => {
    test.setTimeout(180_000)

    const width = info.project.name.includes('390') ? 390 : 1440
    const errors: string[] = []
    const writes: string[] = []

    await page.route(/\/admin\/gutachten\/\d+\/pdf(?:[?#]|$)/, (route) =>
        route.request().method() === 'GET' ? route.fulfill({ status: 200, contentType: 'application/pdf', body: ONE_PAGE_PDF }) : route.continue(),
    )
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('response', (response) => {
        if (response.status() >= 400) {
            errors.push(`HTTP ${response.status()} ${new URL(response.url()).pathname}`)
        }
    })
    page.on('console', (message) => {
        if (message.type() === 'error') {
            errors.push(message.text())
        }
    })

    await signIn(page)
    const released = await busiestDocument(page)

    await page.goto(`/admin/gutachten/${released}`, { waitUntil: 'domcontentloaded' })
    await waitForApp(page)
    // Counted from here: signing in writes, reading must not.
    page.on('request', (request) => {
        if (request.method() !== 'GET' && request.url().includes('/admin/')) {
            writes.push(`${request.method()} ${new URL(request.url()).pathname}`)
        }
    })

    await page.locator('[data-ansehen]').click()
    await page.waitForURL(new RegExp(`/admin/gutachten/${released}/ansehen`))
    await waitForApp(page)

    const view = page.locator('[data-ansicht]')

    await expect(view).toContainText(/^Ansicht · Fassung vom \d{2}\.\d{2}\.\d{4} · nur lesen/)
    await expect(page.getByLabel('Fassung', { exact: true })).toHaveValue(String(released))
    await expect(page.getByRole('link', { name: 'Zur Gutachten-Seite' })).toHaveAttribute('href', `/admin/gutachten/${released}`)
    await expect(page.getByText('wird beim Tippen gespeichert')).toHaveCount(0)
    await expect(page.getByText('Du kannst diese Seite ansehen, aber nicht ändern.')).toHaveCount(0)
    await page.screenshot({ path: `${DIR}/ansicht-gutachten-${width}.png`, fullPage: true })

    const steps = page.getByRole('navigation', { name: 'Schritte zum Gutachten' })

    for (const [index, name] of ['Gutachten', 'Felge', 'Fahrzeuge', 'Reifen', 'Freigeben'].entries()) {
        await steps.getByRole('button', { name: new RegExp(name) }).click()
        await expect(page).toHaveURL(new RegExp(`schritt=${index + 1}`))
        // Nothing that changes the paper is on offer, on any step — the step bar's own „Freigeben“ only moves between them.
        await expect(page.locator('.ef-step, .adm-page__actions').getByRole('button', { name: /^(Freigeben|Neue Fassung anlegen|Speichern|Hinzufügen|Entfernen)$/ })).toHaveCount(0)
        // And nothing takes typing: a field that would only forget what was typed is no view. A search, the PDF's page box and the
        // car the shop's preview is shown for are reading.
        const open = await page.locator('.ef-step :is(input, textarea, select):not([type="search"]):not(#ef-pdf-page):not(#gs-preview-vehicle):not(:disabled):not([readonly])').evaluateAll((fields) =>
            fields.map((f) => `${f.tagName.toLowerCase()}#${f.id || '-'}[${(f as HTMLInputElement).name || (f as HTMLInputElement).type}]`),
        )
        expect(open, `fields open on step ${name}`).toEqual([])

        if (name === 'Reifen') {
            await page.screenshot({ path: `${DIR}/ansicht-reifen-${width}.png`, fullPage: true })
        }
    }

    expect(writes, 'the view sent a write').toEqual([])
    expect(errors).toEqual([])
})
