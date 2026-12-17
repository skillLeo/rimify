import { d as vue_exports, s as usePage } from "../ssr.js";
//#region resources/js/composables/useShopText.ts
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
var PLACEHOLDER = /\{([a-z0-9]+)\}/g;
/** The admin's own wordings, as the page carries them; none outside an Inertia page (a component on its own). */
function ownWordings() {
	try {
		const page = usePage();
		return () => (page?.props)?.shopTexts ?? {};
	} catch {
		return () => ({});
	}
}
function useShopText(defaults) {
	const own = ownWordings();
	return (key, fill) => {
		const text = own()[key] ?? defaults[key] ?? key;
		return fill === void 0 ? text : text.replace(PLACEHOLDER, (match, name) => name in fill ? (0, vue_exports.toDisplayString)(fill[name]) : match);
	};
}
//#endregion
export { useShopText as t };
