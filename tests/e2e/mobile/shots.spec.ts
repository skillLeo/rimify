import { mkdirSync } from 'node:fs'
import { chooseVehicleFromHome, deviceName, expect, open, test } from './fixtures'

/**
 * Screenshots for the critic: docs/mobile/shots/<page>/<device>.png (the fold), plus the full
 * page, the two sheets and the vehicle state. Not assertions — evidence.
 */

const SHOTS = 'docs/mobile/shots'

test.describe('screenshots', () => {
    test('startseite', async ({ page }, info) => {
        const device = deviceName(info)
        mkdirSync(`${SHOTS}/startseite`, { recursive: true })
        mkdirSync(`${SHOTS}/shell`, { recursive: true })

        await open(page, '/')
        await page.waitForTimeout(400)
        await page.screenshot({ path: `${SHOTS}/startseite/${device}.png`, animations: 'disabled' })
        await page.screenshot({ path: `${SHOTS}/startseite/${device}-full.png`, fullPage: true, animations: 'disabled' })

        // The keys route with the chooser open — the /felgen-suchen selector since #15 (D-531).
        const panel = page.locator('#h2')
        await panel.getByRole('tab', { name: 'HSN/TSN' }).click()
        await panel.getByLabel('HSN', { exact: true }).fill('1860')
        await panel.getByLabel('TSN', { exact: true }).fill('AAS')
        await panel.getByRole('button', { name: 'Fahrzeug wählen' }).click()
        await expect(panel.locator('.vsel__candidate').first()).toBeVisible()
        await page.screenshot({ path: `${SHOTS}/startseite/${device}-ambiguous.png`, animations: 'disabled' })

        // The help: the document, drawn where the fields are.
        await panel.getByRole('button', { name: 'Abbildung zeigen' }).click()
        await expect(panel.locator('.vsel__doc')).toBeVisible()
        await page.waitForTimeout(400)
        await page.screenshot({ path: `${SHOTS}/startseite/${device}-help.png`, animations: 'disabled' })

        // The search sheet.
        await page.getByRole('button', { name: 'Suche' }).click()
        const search = page.getByRole('dialog', { name: 'Suche' })
        await search.getByRole('searchbox', { name: 'Suche' }).fill('bergsteig')
        await expect(search.getByRole('link', { name: /Bergsteig/ }).first()).toBeVisible()
        await page.waitForTimeout(300)
        await page.screenshot({ path: `${SHOTS}/shell/${device}-search.png`, animations: 'disabled' })
        await page.goBack()

        // With a vehicle: the fold and the vehicle sheet.
        await chooseVehicleFromHome(page)
        await open(page, '/')
        await page.waitForTimeout(400)
        await page.screenshot({ path: `${SHOTS}/startseite/${device}-vehicle.png`, animations: 'disabled' })
        await page.getByRole('button', { name: /Dein Fahrzeug:/ }).click()
        await expect(page.getByRole('dialog', { name: 'Dein Fahrzeug' })).toBeVisible()
        await page.waitForTimeout(400)
        await page.screenshot({ path: `${SHOTS}/shell/${device}-vehicle-sheet.png`, animations: 'disabled' })
    })
})
