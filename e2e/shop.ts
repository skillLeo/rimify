/*
 * Where the storefront specs find a shop with wheels in it.
 *
 * Example data never reaches the storefront (the review release §2): the demo catalogue is seeded as
 * drafts, so the storefront at :8000 shows no wheel until the client's catalogue is imported. The
 * storefront specs run against their own server and database instead — `rimify_wf_e2e`, seeded by
 * E2eShopSeeder (`composer e2e:shop`), which refuses every database not named `*_e2e` — started by
 * playwright.config.ts. A storefront spec says `test.use({ baseURL: SHOP })`.
 */

export const SHOP = process.env.E2E_SHOP_URL ?? 'http://127.0.0.1:8010'

/**
 * What every e2e server is started with beyond its database: the suites' cars are seeds, not a vehicle dataset, so the
 * search by key numbers is opened for them (KeyNumberSearch; the live shop and the preview decide it from their data).
 */
export const E2E_FEATURES = {
    RIMIFY_FEATURE_KEY_NUMBERS: 'on',
    // A spec may name the day its requests are answered on — the demo set's last day (onDemoDay, E2eToday, D-337).
    RIMIFY_E2E_CLOCK: 'on',
    // A vehicle file in parts of 64 KB: a file of a few hundred KB goes through the page in several (D-462).
    RIMIFY_VEHICLE_IMPORT_PART_BYTES: '65536',
    // Every worker signs in as the one seeded Super-Admin, often inside the same 30 seconds: its code may be taken more
    // than once here (D-514). Ignored where APP_ENV is production (config/rimify.php).
    RIMIFY_TOTP_SINGLE_USE: 'false',
    // Every worker signs the one Super-Admin in from 127.0.0.1: the second step's 30 a minute per address answered 429 (D-543).
    RIMIFY_ADMIN_CODE_PER_MINUTE: '600',
}

/**
 * The shop's database, for the server that serves it and for the reset before a run (e2e/global-setup.ts): the same
 * MariaDB `composer e2e:shop` seeds (:3308, the host's engine). Given the name alone, a server started by Playwright
 * would take the port from `.env` — the development MySQL — and serve another copy of the shop than the one seeded.
 */
export const SHOP_DB = {
    DB_PORT: process.env.E2E_SHOP_DB_PORT ?? '3308',
    // Another name beside a gate running on the same server (the seeder refuses any but `*_e2e`).
    DB_DATABASE: process.env.E2E_SHOP_DB_NAME ?? 'rimify_wf_e2e',
}

/**
 * A shop with nothing published (the operator's brief of 05.10.2026, §2): the cars, the content and the hero's
 * photograph, and no wheel — as after a reset to Shopdaten. Its own server and database (E2eEmptyShopSeeder), rebuilt
 * with the shop before every run.
 */
export const EMPTY_SHOP = process.env.E2E_EMPTY_SHOP_URL ?? 'http://127.0.0.1:8012'

export const EMPTY_SHOP_DB = {
    DB_PORT: process.env.E2E_SHOP_DB_PORT ?? '3308',
    DB_DATABASE: process.env.E2E_EMPTY_SHOP_DB_NAME ?? 'rimify_wf_e2e_leer',
}
