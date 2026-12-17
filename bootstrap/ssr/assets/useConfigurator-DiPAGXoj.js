import { d as vue_exports } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
//#region resources/js/Components/Product/BuyModeChoice.vue?vue&type=script&setup=true&lang.ts
var BuyModeChoice_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "BuyModeChoice",
	__ssrInlineRender: true,
	props: /*@__PURE__*/ (0, vue_exports.mergeModels)({
		rimPrice: {},
		rimPriceUnit: {},
		setFrom: {},
		setFromUnit: {},
		name: {}
	}, {
		"modelValue": { default: "felgen" },
		"modelModifiers": {}
	}),
	emits: ["update:modelValue"],
	setup(__props) {
		/**
		* „Was möchtest du bestellen?“ — Nur Felgen or Kompletträder (the client's #18), two radio tiles, the whole tile the
		* control. The product page and the RIMIFY-Check (#28) ask it the same way; what follows the choice is theirs.
		*
		* Each tile says what it costs in the same words: the rims „pro Felge“, the Kompletträder „ab … pro Rad“ — figures the server
		* formatted. One selected state for every tile on the page: a 2 px blue border and the check, no tint (D-132).
		*/
		const mode = (0, vue_exports.useModel)(__props, "modelValue");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<fieldset${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "bmc" }, _attrs))} data-v-0e0c82d0><legend class="label bmc__legend" data-v-0e0c82d0>Was möchtest du bestellen?</legend><div class="bmc__tiles" data-v-0e0c82d0><label class="${(0, server_renderer_exports.ssrRenderClass)([{ "bmc-tile--on": mode.value === "felgen" }, "bmc-tile"])}" data-v-0e0c82d0><input${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, server_renderer_exports.ssrLooseEqual)(mode.value, "felgen")) ? " checked" : ""} class="visually-hidden" type="radio"${(0, server_renderer_exports.ssrRenderAttr)("name", __props.name ?? "pdp-mode")} value="felgen" data-v-0e0c82d0><span class="bmc-tile__name" data-v-0e0c82d0>Nur Felgen</span><span class="bmc-tile__sub" data-v-0e0c82d0> Ohne Reifen `);
			if (__props.rimPrice) _push(`<span class="bmc-tile__price" data-v-0e0c82d0><span class="num" translate="no" data-v-0e0c82d0>${(0, server_renderer_exports.ssrInterpolate)(__props.rimPrice)}</span> ${(0, server_renderer_exports.ssrInterpolate)(__props.rimPriceUnit ?? "pro Felge")}</span>`);
			else _push(`<!---->`);
			_push(`</span><span class="bmc-tile__check" aria-hidden="true" data-v-0e0c82d0>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "check",
				size: 20
			}, null, _parent));
			_push(`</span></label><label class="${(0, server_renderer_exports.ssrRenderClass)([{ "bmc-tile--on": mode.value === "komplettrad" }, "bmc-tile"])}" data-v-0e0c82d0><input${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, server_renderer_exports.ssrLooseEqual)(mode.value, "komplettrad")) ? " checked" : ""} class="visually-hidden" type="radio"${(0, server_renderer_exports.ssrRenderAttr)("name", __props.name ?? "pdp-mode")} value="komplettrad" data-v-0e0c82d0><span class="bmc-tile__name" data-v-0e0c82d0>Kompletträder</span><span class="bmc-tile__sub" data-v-0e0c82d0> Mit Reifen, fertig montiert `);
			if (__props.setFrom) _push(`<span class="bmc-tile__price" data-v-0e0c82d0>ab <span class="num" translate="no" data-v-0e0c82d0>${(0, server_renderer_exports.ssrInterpolate)(__props.setFrom)}</span> ${(0, server_renderer_exports.ssrInterpolate)(__props.setFromUnit ?? "pro Rad")}</span>`);
			else _push(`<!---->`);
			_push(`</span><span class="bmc-tile__check" aria-hidden="true" data-v-0e0c82d0>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "check",
				size: 20
			}, null, _parent));
			_push(`</span></label></div></fieldset>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Product/BuyModeChoice.vue
var _sfc_setup = BuyModeChoice_vue_vue_type_script_setup_true_lang_default.setup;
BuyModeChoice_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Product/BuyModeChoice.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var BuyModeChoice_default = /*#__PURE__*/ _plugin_vue_export_helper_default(BuyModeChoice_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-0e0c82d0"]]);
//#endregion
//#region resources/js/composables/useConfigurator.ts
/**
* The product configurator.
*
* Two rules, and both are the difference between a shop and a compliance tool:
*
* 1. Configuration NARROWS, it never rejects. A size that exists but is not permitted on the
*    chosen car is shown, disabled, with the reason — hiding it would let the customer believe the
*    wheel is not made in that size, which is a different and false statement.
*
* 2. Price, stock and verdict change in ONE commit. They come from the same config object, so
*    there is no frame in which the page shows a new price beside an old legal answer. That frame
*    is short, and it is exactly the kind of thing that ends up in a screenshot.
*
* A diameter can hold several configurations — 8J ET45 and 8,5J ET40 are both "18 Zoll" — and
* they can carry different verdicts. So a diameter is struck through only when NONE of its
* configurations is permitted: striking 18" because its first row is not permitted, while another
* 18" row is, tells the customer something false about their car. The width/ET options inside the
* chosen diameter are offered separately (`variants`), so every permitted configuration is
* reachable: each is one version of the rim, chosen on its own (the Gutachten rework §8), `versions`
* those the car may have and `others` the rest — never a swap, and never hidden for good.
*
* Where a paper names two versions for the car, one on each axle (the client's fourth change), they are one thing to buy: a set,
* `setsHere` under each diameter it holds. Such a version has no chip of its own and is never four. `selected` stays the version in
* view, as the diameter chips show it; `selectedSet` is what is bought.
*
* Only as Kompletträder (D-529, the client's Storefront 2.1 item 16): with „Nur Felgen“ chosen (`setsOn` false) there is no set,
* and a version that goes on the car only inside one is a single version for one axle — struck through, named by its axle, never
* chosen. A set in the address then opens on the first fitting single size, of the set's own diameter where it has one.
*/
/**
* The wheel half approved, the tyre half without an answer: unverified, which is neither forbidden nor unavailable.
* (A verdict that still waits for a fact of the car is „noch offen“, and is asked for in place — not this.)
*/
function tyreUnconfirmed(verdict) {
	return verdict !== null && verdict !== void 0 && verdict.status === "UNKNOWN" && (verdict.wheelStatus === "PERMITTED" || verdict.wheelStatus === "CONDITIONAL") && verdict.tyre?.status === "UNKNOWN" && (verdict.missing ?? []).length === 0;
}
var NOTHING_ON_RECORD = [
	"NO_DOCUMENT",
	"ANNEX_MISSING",
	"COVERAGE_UNCONFIRMED"
];
function standingOf(verdict) {
	if (verdict?.status === "NOT_PERMITTED") return "refused";
	return verdict?.reasonCode && !NOTHING_ON_RECORD.includes(verdict.reasonCode) ? "open" : "none";
}
var FALLBACK_REASON = "Für dein Fahrzeug nicht freigegeben.";
/**
* With no vehicle there is no verdict and no claim: every configuration may be bought. A rim that sells alone while
* its tyres wait for the car's papers (D-289) is a size to buy, not a struck one.
*/
function sellable(config) {
	if (config.onlyInSet === true) return false;
	return config.verdict === null || config.verdict.sellable || config.verdict.rimSellable === true;
}
function answerable(config) {
	return config.onlyInSet !== true && config.verdict !== null && !config.verdict.sellable && config.verdict.status === "UNKNOWN" && (config.verdict.missing ?? []).length > 0;
}
function choosable(config) {
	return sellable(config) || answerable(config);
}
function rank(config) {
	if (config.onlyInSet === true) return 6;
	if (sellable(config)) return config.inStock ? 0 : 1;
	if (tyreUnconfirmed(config.verdict)) return 2;
	if (answerable(config)) return 3;
	return config.verdict?.status === "UNKNOWN" ? 4 : 5;
}
function best(configs) {
	return [...configs].sort((a, b) => rank(a) - rank(b) || a.priceCents - b.priceCents || a.id - b.id)[0] ?? null;
}
function sameVersion(a, b) {
	return a.diameterIn === b.diameterIn && a.widthIn === b.widthIn && a.etMm === b.etMm && a.boltPattern === b.boltPattern && a.centreBore === b.centreBore;
}
function reasonFor(configs) {
	return configs.find((c) => c.verdict?.reason)?.verdict?.reason ?? FALLBACK_REASON;
}
function useConfigurator(configs, firstFinishId, initialConfigId = null, openOn = () => ({}), wheelSets = () => [], initialSetKey = null, setsOn = () => true) {
	const finishId = (0, vue_exports.ref)(firstFinishId);
	const configId = (0, vue_exports.ref)(initialConfigId);
	const setKey = (0, vue_exports.ref)(initialSetKey);
	let wanted = null;
	const colourLacks = (0, vue_exports.ref)(null);
	const forFinish = (0, vue_exports.computed)(() => configs().filter((c) => c.finishId === finishId.value));
	/**
	* The chosen configuration, or the size the server opens this finish on — the rule its card follows too, so the card
	* and the page give one answer (OpeningSize, M-6) —, or, without one, the best default: permitted and in stock,
	* cheapest first — never simply the first row, which on a car with a narrow approval would open the page on a
	* disabled chip and a blocked button.
	*/
	const selected = (0, vue_exports.computed)(() => {
		const single = (config) => config !== void 0 && (setsOn() || config.onlyInSet !== true) ? config : void 0;
		const explicit = forFinish.value.find((c) => c.id === configId.value);
		const opening = openOn()[String(finishId.value)] ?? null;
		const sameDiameter = explicit === void 0 ? null : best(forFinish.value.filter((c) => c.diameterIn === explicit.diameterIn && sellable(c)));
		return single(explicit) ?? sameDiameter ?? single(forFinish.value.find((c) => c.id === opening)) ?? best(forFinish.value);
	});
	const allSets = (0, vue_exports.computed)(() => wheelSets().filter((set) => set.finishId === finishId.value));
	const setsOfFinish = (0, vue_exports.computed)(() => setsOn() ? allSets.value : []);
	function axleOf(config) {
		const sides = new Set(allSets.value.flatMap((set) => [...set.frontId === config.id ? ["vorne"] : [], ...set.rearId === config.id ? ["hinten"] : []]));
		if (sides.size > 0) return sides.size === 1 ? [...sides][0] : null;
		const front = (config.verdict?.tyreSizesFront ?? []).length > 0;
		return front === (config.verdict?.tyreSizesRear ?? []).length > 0 ? null : front ? "vorne" : "hinten";
	}
	const standsInSet = (config) => setsOfFinish.value.some((set) => set.frontId === config.id || set.rearId === config.id);
	const selectedSet = (0, vue_exports.computed)(() => {
		const chosen = setsOfFinish.value.find((set) => set.key === setKey.value);
		if (chosen !== void 0) return chosen;
		const current = selected.value;
		return current?.onlyInSet === true ? setsOfFinish.value.find((set) => set.frontId === current.id || set.rearId === current.id) ?? null : null;
	});
	const setsHere = (0, vue_exports.computed)(() => {
		const diameter = selected.value?.diameterIn;
		return setsOfFinish.value.filter((set) => diameter !== void 0 && set.diameters.includes(diameter));
	});
	const sizes = (0, vue_exports.computed)(() => {
		const groups = /* @__PURE__ */ new Map();
		for (const config of forFinish.value) groups.set(config.diameterIn, [...groups.get(config.diameterIn) ?? [], config]);
		const current = selected.value;
		return [...groups.entries()].map(([diameter, group]) => {
			const inSet = setsOfFinish.value.some((set) => set.diameters.includes(diameter));
			const unconfirmed = !inSet && !group.some(choosable) && group.some((c) => c.onlyInSet !== true && tyreUnconfirmed(c.verdict));
			const blocked = !inSet && !group.some(choosable) && !unconfirmed;
			const representative = current !== null && group.includes(current) ? current : best(group);
			return {
				diameter,
				label: String(diameter).replace(".", ","),
				config: representative,
				blocked,
				unconfirmed,
				reason: blocked || unconfirmed ? reasonFor(group) : null,
				standings: blocked ? [...new Set(group.map((c) => c.onlyInSet === true ? "axle" : standingOf(c.verdict)))] : []
			};
		}).sort((a, b) => a.diameter - b.diameter);
	});
	const variants = (0, vue_exports.computed)(() => {
		const current = selected.value;
		if (current === null) return [];
		return optionsOf(current.diameterIn);
	});
	/** The versions of one diameter as options: a version sold only within a set has none of its own — the set stands for it. */
	function optionsOf(diameter) {
		const row = forFinish.value.filter((c) => c.diameterIn === diameter && !(c.onlyInSet === true && standsInSet(c)));
		return [...row].sort((a, b) => a.widthIn - b.widthIn || a.etMm - b.etMm || a.versionLabel.localeCompare(b.versionLabel, "de", { numeric: true })).map((config) => {
			const unconfirmed = config.onlyInSet !== true && !choosable(config) && tyreUnconfirmed(config.verdict);
			const blocked = !choosable(config) && !unconfirmed;
			const twin = row.some((other) => other.id !== config.id && other.versionLabel === config.versionLabel);
			return {
				id: config.id,
				label: twin ? `${config.versionLabel} · Mittenloch\u00A0${config.centreBore}` : config.versionLabel,
				config,
				blocked,
				standing: blocked ? config.onlyInSet === true ? "axle" : standingOf(config.verdict) : null,
				unconfirmed,
				reason: blocked || unconfirmed ? reasonFor([config]) : null,
				axle: blocked && config.onlyInSet === true ? axleOf(config) : null
			};
		});
	}
	const dimensions = (0, vue_exports.computed)(() => [...new Set(forFinish.value.map((c) => c.diameterIn))].sort((a, b) => a - b).map((diameter) => {
		const options = optionsOf(diameter);
		return {
			diameter,
			label: String(diameter).replace(".", ","),
			versions: options.filter((v) => !v.blocked),
			others: options.filter((v) => v.blocked)
		};
	}));
	const versions = (0, vue_exports.computed)(() => variants.value.filter((v) => !v.blocked));
	const others = (0, vue_exports.computed)(() => variants.value.filter((v) => v.blocked));
	const fromPrice = (0, vue_exports.computed)(() => {
		return [...forFinish.value].sort((a, b) => a.priceCents - b.priceCents)[0]?.price ?? null;
	});
	/**
	* Another colour keeps the person's version: all of it, whatever this colour's answer for the car — struck there, it stays
	* and says so, never a swap in silence (the rework §8). Where the colour does not make it, the page says so and shows the
	* nearest of that diameter or the colour's opening size; on the way back the person's version is there again. Pressing
	* the colour already on changes nothing.
	*/
	function selectFinish(id) {
		if (id === finishId.value) return;
		wanted ??= selected.value;
		const setBefore = selectedSet.value;
		const versionOf = (id) => configs().find((c) => c.id === id);
		finishId.value = id;
		configId.value = null;
		colourLacks.value = null;
		setKey.value = null;
		if (setBefore !== null) {
			const front = versionOf(setBefore.frontId);
			const rear = versionOf(setBefore.rearId);
			const same = setsOfFinish.value.find((set) => {
				const f = versionOf(set.frontId);
				const r = versionOf(set.rearId);
				return f !== void 0 && r !== void 0 && front !== void 0 && rear !== void 0 && sameVersion(f, front) && sameVersion(r, rear);
			});
			setKey.value = same?.key ?? null;
		}
		const version = wanted;
		if (version === null) return;
		const same = forFinish.value.find((c) => sameVersion(c, version));
		if (same !== void 0) {
			configId.value = same.id;
			return;
		}
		const nearest = best(forFinish.value.filter((c) => c.diameterIn === version.diameterIn && (choosable(c) || tyreUnconfirmed(c.verdict))));
		colourLacks.value = version;
		configId.value = nearest?.id ?? null;
	}
	function choose(chosen) {
		wanted = chosen;
		colourLacks.value = null;
		configId.value = chosen.id;
		setKey.value = null;
	}
	function selectSize(option) {
		if (option.blocked) return;
		if (option.config.onlyInSet !== true) {
			choose(option.config);
			return;
		}
		const current = selectedSet.value;
		const set = current !== null && current.diameters.includes(option.diameter) ? current : setsOfFinish.value.find((item) => item.diameters.includes(option.diameter));
		wanted = option.config;
		colourLacks.value = null;
		configId.value = option.config.id;
		setKey.value = set?.key ?? null;
	}
	function selectSet(option) {
		const current = selected.value;
		const inView = current !== null && (current.id === option.frontId || current.id === option.rearId) ? current : configs().find((c) => c.id === (current?.diameterIn === option.diameters[1] ? option.rearId : option.frontId));
		colourLacks.value = null;
		wanted = inView ?? wanted;
		configId.value = inView?.id ?? option.frontId;
		setKey.value = option.key;
	}
	function selectVariant(option) {
		if (!option.blocked) choose(option.config);
	}
	return {
		finishId,
		configId,
		selected,
		sizes,
		variants,
		versions,
		others,
		dimensions,
		sets: setsOfFinish,
		selectedSet,
		setsHere,
		setKey,
		fromPrice,
		colourLacks,
		selectFinish,
		selectSize,
		selectVariant,
		selectSet
	};
}
//#endregion
export { BuyModeChoice_default as i, tyreUnconfirmed as n, useConfigurator as r, sellable as t };
