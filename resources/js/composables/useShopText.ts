/**
 * The shop's standard texts (the client's list Storefront 2.1, item 17; B4, D-538): every fixed sentence, heading, button and
 * hint a page prints, under a key, worded in Inhalte › Texte. The defaults are the words the pages always printed, one file per
 * page (`resources/texts/shop/<page>.json`, one source for the shop and the admin; each page's code carries only its own); the
 * page's props carry only what an admin changed (`shopTexts`), so an untouched shop prints exactly what it printed before —
 * and server and browser print the same.
 *
 * A text with values carries them as placeholders — „Felgen für {fahrzeug}“ —, filled the way the template filled them.
 * Sentences that say what a Gutachten allows, the verdicts and the legal wording are no keys here: they follow from the data
 * and their rules (Inhalte › Texte lists them as locked, with the reason).
 */

import { usePage } from '@inertiajs/vue3'
import { toDisplayString } from 'vue'

const PLACEHOLDER = /\{([a-z0-9]+)\}/g

/** The admin's own wordings, as the page carries them; none outside an Inertia page (a component on its own). */
function ownWordings(): () => Record<string, string> {
    try {
        const page = usePage()

        return () => ((page?.props as { shopTexts?: Record<string, string> } | undefined)?.shopTexts ?? {})
    } catch {
        return () => ({})
    }
}

export function useShopText<T extends Record<string, string>>(defaults: T): (key: keyof T & string, fill?: Record<string, unknown>) => string {
    const own = ownWordings()

    return (key, fill) => {
        const text = own()[key] ?? defaults[key] ?? key

        return fill === undefined ? text : text.replace(PLACEHOLDER, (match, name: string) => (name in fill ? toDisplayString(fill[name]) : match))
    }
}
