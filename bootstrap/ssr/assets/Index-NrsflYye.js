import { C as useShared, l as contactHref } from "./useShopFeedback-B6YnJmjk.js";
import { a as link_default, d as vue_exports, i as head_default, l as router, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { n as formatNumber } from "./num-Br8qlecZ.js";
import { n as decimal } from "./format-6R0uUMt3.js";
import { t as AppLayout_default } from "./AppLayout-BjVppT0C.js";
import { t as Icon_default } from "./Icon-CYoqlV9Q.js";
import { t as BuildForm_default } from "./BuildForm-ChsYt0-L.js";
import { t as fahrzeug_default } from "./fahrzeug-BAx5dDw5.js";
import { t as liste_default } from "./liste-C_6qIdHp.js";
import { t as ProductTile_default } from "./ProductTile-905VeD7U.js";
//#region resources/js/Components/Listing/FilterBar.vue?vue&type=script&setup=true&lang.ts
var FilterBar_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "FilterBar",
	__ssrInlineRender: true,
	props: {
		facets: {},
		filters: {},
		total: {}
	},
	emits: ["toggle", "reset"],
	setup(__props, { emit: __emit }) {
		/**
		* The filter panel: one vertical list of facets, used as the desktop sidebar and, unchanged,
		* inside the phone's filter sheet — one component, so the two can never offer different filters.
		*
		* „Ohne Abnahme und Eintragung“ is gone (D-486, the client's round of 18.11.2026, item 4): the absence of a code is no
		* statement the shop can stand behind. Whether a wheel needs an Eintragung stands on its product page, from its codes.
		*
		* An option that would return nothing is DISABLED, never hidden. Disabling teaches the shape of
		* the catalogue; hiding makes the panel change length every time it is opened.
		*
		* Counts carry the other filters but not the facet's own, so "18 Zoll (12)" means "12 results if
		* you add this", which is the number a customer is actually deciding on.
		*/
		const props = __props;
		const FACETS = [
			{
				key: "marke",
				label: "Marke"
			},
			{
				key: "zoll",
				label: "Durchmesser (Zoll)"
			},
			{
				key: "breite",
				label: "Felgenbreite"
			},
			{
				key: "et",
				label: "Einpresstiefe (ET)"
			},
			{
				key: "farbe",
				label: "Farbe"
			}
		];
		const anyApplied = (0, vue_exports.computed)(() => Object.keys(props.filters).filter((key) => key !== "seite").length > 0);
		function selected(facet) {
			const value = props.filters[facet];
			return Array.isArray(value) ? value.map(String) : [];
		}
		function optionsFor(facet) {
			return props.facets[facet] ?? [];
		}
		function optionLabel(facet, value) {
			if (facet !== "zoll" && facet !== "breite" && facet !== "et") return value;
			const n = Number(value);
			if (!Number.isFinite(n)) return value;
			const figure = formatNumber(n, Number.isInteger(n) ? 0 : Number.isInteger(n * 10) ? 1 : 2);
			return facet === "breite" ? `${figure}J` : figure;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "fpanel" }, _attrs))} data-v-3bf50ddc><div class="between fpanel__head" data-v-3bf50ddc><h2 class="t-h3" data-v-3bf50ddc>Filter</h2>`);
			if (anyApplied.value) _push(`<button class="btn btn--quiet btn--sm" type="button" data-v-3bf50ddc> Zurücksetzen </button>`);
			else _push(`<!---->`);
			_push(`</div><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(FACETS, (facet) => {
				_push(`<fieldset class="fpanel__group" data-v-3bf50ddc><legend class="label fpanel__legend" data-v-3bf50ddc>${(0, server_renderer_exports.ssrInterpolate)(facet.label)}</legend><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(optionsFor(facet.key), (option) => {
					_push(`<label class="${(0, server_renderer_exports.ssrRenderClass)([{ "fpanel__opt--off": option.count === 0 && !selected(facet.key).includes(option.value) }, "fpanel__opt"])}" data-v-3bf50ddc><input type="checkbox"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(selected(facet.key).includes(option.value)) ? " checked" : ""}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(option.count === 0 && !selected(facet.key).includes(option.value)) ? " disabled" : ""} data-v-3bf50ddc><span class="fpanel__label" data-v-3bf50ddc>${(0, server_renderer_exports.ssrInterpolate)(optionLabel(facet.key, option.value))}</span><span class="data fpanel__count" data-v-3bf50ddc>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(option.count))}</span></label>`);
				});
				_push(`<!--]-->`);
				if (optionsFor(facet.key).length === 0) _push(`<p class="quiet t-small" data-v-3bf50ddc>Keine Auswahl verfügbar.</p>`);
				else _push(`<!---->`);
				_push(`</fieldset>`);
			});
			_push(`<!--]--></div>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Listing/FilterBar.vue
var _sfc_setup$2 = FilterBar_vue_vue_type_script_setup_true_lang_default.setup;
FilterBar_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Listing/FilterBar.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var FilterBar_default = /*#__PURE__*/ _plugin_vue_export_helper_default(FilterBar_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-3bf50ddc"]]);
//#endregion
//#region resources/js/Components/Vehicle/VehicleNotify.vue?vue&type=script&setup=true&lang.ts
var VehicleNotify_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "VehicleNotify",
	__ssrInlineRender: true,
	props: {
		vehicleId: {},
		vehicleLabel: {}
	},
	setup(__props) {
		/**
		* "Benachrichtigen, sobald verfügbar" (F2), where the listing is empty for the chosen vehicle.
		*
		* It posts to the real endpoint, `POST /api/v1/fitment/notify` (FitmentNotifyController: a Form
		* Request, double opt-in, one row per address and vehicle), and it says only what that endpoint
		* answered: 202 is a thank-you, 422 names the field in German, anything else offers the shop's
		* e-mail address instead — a failed request is never a dead end (R-09).
		*
		* The listing used to send this customer to the Kontakt form, which sent nothing (ACCURACY D5).
		*/
		const tx = useShopText(fahrzeug_default);
		const props = __props;
		const shared = useShared();
		(0, vue_exports.computed)(() => shared.value.contact);
		const byMail = (0, vue_exports.computed)(() => shared.value.notifyByMail === true);
		const page = usePage();
		const askHref = (0, vue_exports.computed)(() => contactHref({
			subject: `Felge gesucht für ${props.vehicleLabel}`,
			from: page.url
		}));
		const id = (0, vue_exports.useId)();
		const email = (0, vue_exports.ref)("");
		const state = (0, vue_exports.ref)("idle");
		const error = (0, vue_exports.ref)("");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "vnotify" }, _attrs))} data-v-06117e3c>`);
			if (!byMail.value) {
				_push(`<p class="t-body" data-v-06117e3c>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.du-suchst-eine-felge-fuer", { fahrzeug: __props.vehicleLabel }))} `);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					class: "link",
					href: askHref.value
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.schreib-uns"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("fahrzeug.schreib-uns")), 1)];
					}),
					_: 1
				}, _parent));
				_push(` – wir sehen nach, was es dafür gibt. </p>`);
			} else if (state.value === "sent") _push(`<p class="t-body vnotify__done" role="status" data-v-06117e3c>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.danke-bestaetige-bitte-den-link"))}</p>`);
			else _push(`<form class="vnotify__form" data-v-06117e3c><p class="t-body" data-v-06117e3c> Sag uns deine E-Mail-Adresse – wir melden uns, sobald ein Gutachten dein Fahrzeug nennt. </p><label class="field-label vnotify__label"${(0, server_renderer_exports.ssrRenderAttr)("for", `${(0, vue_exports.unref)(id)}-mail`)} data-v-06117e3c>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.e-mail-adresse"))}</label><div class="vnotify__row" data-v-06117e3c><input${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(id)}-mail`)}${(0, server_renderer_exports.ssrRenderAttr)("value", email.value)} class="${(0, server_renderer_exports.ssrRenderClass)([{ "field--error": state.value === "error" }, "field vnotify__input"])}" type="email" inputmode="email" autocomplete="email" enterkeyhint="send" required${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", state.value === "error" ? "true" : void 0)}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", `${(0, vue_exports.unref)(id)}-error`)} data-v-06117e3c><button class="btn btn--primary vnotify__send" type="submit"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(state.value === "sending") ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", state.value === "sending" ? "true" : void 0)} data-v-06117e3c>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.benachrichtigen-sobald-verfuegbar"))}</button></div><p${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(id)}-error`)} class="field-error" aria-live="polite" data-v-06117e3c>${(0, server_renderer_exports.ssrInterpolate)(error.value)}</p><p class="t-small quiet" data-v-06117e3c>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.du-bekommst-zuerst-eine-bestaetigungsmai"))}</p></form>`);
			_push(`</div>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Vehicle/VehicleNotify.vue
var _sfc_setup$1 = VehicleNotify_vue_vue_type_script_setup_true_lang_default.setup;
VehicleNotify_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Vehicle/VehicleNotify.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var VehicleNotify_default = /*#__PURE__*/ _plugin_vue_export_helper_default(VehicleNotify_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-06117e3c"]]);
//#endregion
//#region resources/js/composables/useListingFilters.ts
/**
* Filter state lives in the query string, never in a store.
*
* 726 results behind client-side state is unindexable, unshareable and impossible to get back to.
* Writing every change to the URL means the back button works, a filtered listing can be sent to a
* friend, and the server renders exactly what the link describes.
*/
function useListingFilters(filters, path = "/felgen") {
	const current = (0, vue_exports.computed)(() => filters());
	let pending = null;
	const latest = () => pending ?? current.value;
	function visit(next) {
		pending = next;
		router.get(path, next, {
			preserveScroll: true,
			preserveState: true,
			replace: true,
			onFinish: () => {
				if (pending === next) pending = null;
			}
		});
	}
	function toggle(facet, value) {
		const next = { ...latest() };
		const raw = next[facet];
		const values = Array.isArray(raw) ? raw.map(String) : [];
		const updated = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
		if (updated.length === 0) delete next[facet];
		else next[facet] = updated;
		delete next.seite;
		visit(next);
	}
	function reset() {
		visit({});
	}
	function goToPage(page) {
		const next = { ...current.value };
		if (page <= 1) delete next.seite;
		else next.seite = page;
		router.get(path, next, { preserveState: true });
	}
	return {
		current,
		toggle,
		reset,
		goToPage
	};
}
//#endregion
//#region resources/js/Pages/Felgen/Index.vue?vue&type=script&setup=true&lang.ts
var PAGE_SIZE = 24;
var RESULTS_IN_SIGHT = 160;
var Index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		hasVehicle: { type: Boolean },
		cards: {},
		total: {},
		unfiltered: {},
		facets: {},
		filters: {},
		page: {},
		demo: { type: Boolean },
		acceptance: { type: Boolean },
		missing: {},
		owed: {}
	},
	setup(__props) {
		/**
		* The listing.
		*
		* With a vehicle it is a compliance answer — only wheels with a valid Gutachten for that car, and
		* the count says so. Without one it is the open catalogue, and a notice above the grid says so
		* rather than quietly implying everything fits.
		*
		* One page for every width. The filters are a sticky sidebar from 1200px; below that they open in
		* a sheet from a sticky bar, with the live result count on the button that closes it.
		*
		* The page count is derived from the result count. It is never a literal.
		*/
		const tx = useShopText(liste_default);
		const props = __props;
		const shared = useShared();
		const FIRST_SCREEN = shared.value.isMobile ? 4 : 8;
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle);
		const filters = useListingFilters(() => props.filters);
		const sheetOpen = (0, vue_exports.ref)(false);
		const results = (0, vue_exports.ref)(null);
		(0, vue_exports.watch)(() => props.cards, async () => {
			await (0, vue_exports.nextTick)();
			const box = results.value?.getBoundingClientRect();
			if (box !== void 0 && box.bottom < RESULTS_IN_SIGHT) results.value?.scrollIntoView({ block: "start" });
		});
		function closeSheetOnEsc(event) {
			if (event.key === "Escape") sheetOpen.value = false;
		}
		const heading = (0, vue_exports.computed)(() => vehicle.value === null ? "Alle Felgen" : `Felgen für ${vehicle.value.short}`);
		/** A body style or drive the owner gave or the car's name did: the grid rests on it, so the page says it. */
		const buildGiven = (0, vue_exports.computed)(() => {
			const build = vehicle.value?.build;
			return build != null && [build.bodySource, build.driveSource].some((source) => source === "name" || source === "customer");
		});
		const owedLead = (0, vue_exports.computed)(() => {
			const owed = props.owed ?? [];
			const front = owed.includes("8.1");
			const rear = owed.includes("8.2");
			const parts = [front && rear ? "die zulässigen Achslasten aus den Feldern 8.1 und 8.2" : front ? "die zulässige Achslast vorn aus Feld 8.1" : rear ? "die zulässige Achslast hinten aus Feld 8.2" : null, owed.includes("T") ? "die Höchstgeschwindigkeit aus Feld T" : null].filter((part) => part !== null);
			const then = "Schreib uns, dann prüfen wir die Reifen für dich.";
			if (parts.length === 0) return "";
			return `Für die Reifen ${parts.length > 1 || front && rear ? "fehlen" : "fehlt"} in unseren Fahrzeugdaten noch ${parts.join(" und ")} der Zulassungsbescheinigung Teil I. ${then}`;
		});
		const appliedCount = (0, vue_exports.computed)(() => Object.entries(props.filters).filter(([key, value]) => key !== "seite" && (Array.isArray(value) ? value.length > 0 : value)).length);
		const currentPage = (0, vue_exports.computed)(() => props.page ?? 1);
		const catalogueEmpty = (0, vue_exports.computed)(() => !props.hasVehicle && appliedCount.value === 0 && props.cards.length === 0);
		const showFilters = (0, vue_exports.computed)(() => Object.values(props.facets ?? {}).some((options) => (options?.length ?? 0) > 0));
		const vehicleBar = (0, vue_exports.computed)(() => vehicle.value !== null && (shared.value.headerMode === "WHITE_BOX" || shared.value.headerMode === "BLUE_BAR"));
		const shownCount = (0, vue_exports.computed)(() => props.total ?? props.cards.length);
		const quick = (0, vue_exports.computed)(() => {
			const chosen = (facet, value) => {
				const raw = props.filters[facet];
				return Array.isArray(raw) && raw.map(String).includes(value);
			};
			return (props.facets?.marke ?? []).map((o) => ({
				facet: "marke",
				value: o.value,
				label: o.value,
				count: o.count,
				on: chosen("marke", o.value)
			}));
		});
		const sizeTiles = (0, vue_exports.computed)(() => {
			const raw = props.filters.zoll;
			const on = Array.isArray(raw) ? raw.map(String) : [];
			return (props.facets?.zoll ?? []).map((option) => ({
				value: option.value,
				inch: decimal(Number(option.value), Number.isInteger(Number(option.value)) ? 0 : 1),
				line: `${formatNumber(option.count)} ${option.count === 1 ? "Felge" : "Felgen"}`,
				count: option.count,
				on: on.includes(String(option.value))
			}));
		});
		const lastPage = (0, vue_exports.computed)(() => props.total === null ? 1 : Math.max(1, Math.ceil(props.total / PAGE_SIZE)));
		/** A window of page numbers around the current one, never a hard-coded run. */
		const pages = (0, vue_exports.computed)(() => {
			const last = lastPage.value;
			const from = Math.max(1, Math.min(currentPage.value - 2, last - 4));
			const to = Math.min(last, from + 4);
			return Array.from({ length: to - from + 1 }, (_, i) => from + i);
		});
		(0, vue_exports.watch)(sheetOpen, (open) => {
			if (typeof document !== "undefined") {
				document.body.style.overflow = open ? "hidden" : "";
				if (open) document.addEventListener("keydown", closeSheetOnEsc);
				else document.removeEventListener("keydown", closeSheetOnEsc);
			}
		});
		(0, vue_exports.onBeforeUnmount)(() => {
			if (typeof document !== "undefined") {
				document.body.style.removeProperty("overflow");
				document.removeEventListener("keydown", closeSheetOnEsc);
			}
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(tx)("liste.felgen") }, null, _parent));
			_push(`<section class="plp__top" data-v-6603463a><div class="container" data-v-6603463a><nav class="plp__crumbs t-small" aria-label="Brotkrumen" data-v-6603463a>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), { href: "/" }, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.startseite"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.startseite")), 1)];
				}),
				_: 1
			}, _parent));
			_push(`<span aria-hidden="true" data-v-6603463a>/</span><span aria-current="page" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.felgen"))}</span></nav><div class="plp__head" data-v-6603463a><h1 class="t-h1" tabindex="-1" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(heading.value)}</h1><p class="plp__count" data-v-6603463a>`);
			if (__props.total !== null) {
				_push(`<!--[--><strong class="tabular" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(__props.total ?? 0))}</strong>`);
				if (__props.unfiltered != null) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(" von ")}<span class="tabular" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(__props.unfiltered))}</span>${(0, server_renderer_exports.ssrInterpolate)(__props.unfiltered === 1 ? " Felge" : " Felgen")}<!--]-->`);
				else _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(__props.total === 1 ? " Felge" : " Felgen")}<!--]-->`);
				_push(` mit gültigem Gutachten für dieses Fahrzeug <!--]-->`);
			} else if (__props.unfiltered != null) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(__props.cards.length))} von ${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(__props.unfiltered))} ${(0, server_renderer_exports.ssrInterpolate)(__props.unfiltered === 1 ? "Felge" : "Felgen")}<!--]-->`);
			else _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(__props.cards.length))} ${(0, server_renderer_exports.ssrInterpolate)(__props.cards.length === 1 ? "Felge" : "Felgen")} im Sortiment<!--]-->`);
			_push(`</p>`);
			if (__props.demo && __props.acceptance) _push(`<p class="micro quiet plp__demoline" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.demodaten-zum-ausprobieren-preise"))}</p>`);
			else if (__props.demo) _push(`<p class="micro quiet plp__demoline" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.beispielsortiment-preise-und-bestaende"))}</p>`);
			else _push(`<!---->`);
			_push(`</div>`);
			if (__props.hasVehicle && vehicle.value && (__props.missing?.length || buildGiven.value)) {
				_push(`<div class="${(0, server_renderer_exports.ssrRenderClass)([{ "plp__ask--said": !__props.missing?.length }, "plp__ask"])}" data-v-6603463a>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(BuildForm_default, {
					key: `build-${vehicle.value.id}`,
					"vehicle-id": vehicle.value.id,
					build: vehicle.value.build ?? null,
					missing: __props.missing ?? []
				}, null, _parent));
				_push(`</div>`);
			} else _push(`<!---->`);
			if (__props.hasVehicle && vehicle.value && __props.owed?.length) {
				_push(`<div class="plp__ask plp__papers" data-papers data-v-6603463a><p class="plp__papers-lead" data-v-6603463a>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "info",
					size: 20
				}, null, _parent));
				_push(`<span data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(owedLead.value)} `);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: (0, vue_exports.unref)(contactHref)({
						subject: "Reifen für mein Fahrzeug",
						from: "/felgen"
					}),
					class: "link"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.schreib-uns"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.schreib-uns")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</span></p></div>`);
			} else _push(`<!---->`);
			if (!__props.hasVehicle && !catalogueEmpty.value) {
				_push(`<div class="plp__notice" data-v-6603463a>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "info",
					size: 20
				}, null, _parent));
				_push(`<p class="plp__notice-text" data-v-6603463a> Wähle dein Fahrzeug, um nur Felgen zu sehen, die dafür freigegeben sind. </p>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/felgen-suchen",
					class: "btn btn--primary"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.fahrzeug-waehlen"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.fahrzeug-waehlen")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div>`);
			} else _push(`<!---->`);
			if (showFilters.value && sizeTiles.value.length > 1) {
				_push(`<ul class="plp__sizes" aria-label="Felgen nach Zollgröße" data-v-6603463a><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(sizeTiles.value, (size) => {
					_push(`<li class="plp__sizes-item" data-v-6603463a><button class="plp__size" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-pressed", size.on)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(size.count === 0 && !size.on) ? " disabled" : ""} data-v-6603463a><span class="display num plp__size-number" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(size.inch)}</span><span class="small muted" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.zoll"))}</span><span class="small num muted" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(size.line)}</span>`);
					if (size.on) _push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "check",
						size: 20,
						class: "plp__size-check"
					}, null, _parent));
					else _push(`<!---->`);
					_push(`</button></li>`);
				});
				_push(`<!--]--></ul>`);
			} else _push(`<!---->`);
			_push(`</div></section><section class="plp__body" data-v-6603463a><div class="container" data-v-6603463a>`);
			if (showFilters.value) {
				_push(`<div class="${(0, server_renderer_exports.ssrRenderClass)([{ "plp__bar--vbar": vehicleBar.value }, "plp__bar"])}" data-v-6603463a><button class="btn btn--secondary plp__bar-btn" type="button" data-v-6603463a>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "filter",
					size: 20
				}, null, _parent));
				_push(` Filter `);
				if (appliedCount.value > 0) _push(`<span class="plp__bar-n tabular" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(appliedCount.value)}</span>`);
				else _push(`<!---->`);
				_push(`</button>`);
				if (quick.value.length > 0) {
					_push(`<div class="plp__quick" role="group" aria-label="Schnellauswahl: Marke" data-v-6603463a><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(quick.value, (option) => {
						_push(`<button class="chip plp__chip" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-pressed", option.on)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(option.count === 0 && !option.on) ? " disabled" : ""} data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(option.label)} <span class="plp__chip-n tabular" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(option.count)}</span></button>`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`<div class="${(0, server_renderer_exports.ssrRenderClass)([{
				"plp__layout--filters": showFilters.value,
				"plp__layout--vbar": vehicleBar.value
			}, "plp__layout"])}" data-v-6603463a>`);
			if (showFilters.value) {
				_push(`<aside class="plp__side" aria-label="Filter" data-v-6603463a>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(FilterBar_default, {
					facets: __props.facets,
					filters: (0, vue_exports.unref)(filters).current.value,
					total: __props.total,
					onToggle: (0, vue_exports.unref)(filters).toggle,
					onReset: (0, vue_exports.unref)(filters).reset
				}, null, _parent));
				_push(`</aside>`);
			} else _push(`<!---->`);
			_push(`<div class="plp__results" data-v-6603463a><h2 class="visually-hidden" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.ergebnisse"))}</h2>`);
			if (__props.cards.length > 0) {
				_push(`<div class="tile-grid plp__grid" data-v-6603463a><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(__props.cards, (card, i) => {
					_push((0, server_renderer_exports.ssrRenderComponent)(ProductTile_default, {
						key: `${card.modelId}-${card.finishId}`,
						card,
						vehicle: vehicle.value,
						eager: i === 0,
						prompt: i > 0 && i < (0, vue_exports.unref)(FIRST_SCREEN),
						sizes: "(min-width: 1280px) 240px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 45vw",
						compare: ""
					}, null, _parent));
				});
				_push(`<!--]--></div>`);
			} else {
				_push(`<div class="state" data-v-6603463a>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "info",
					size: 24
				}, null, _parent));
				_push(`<p class="state__title" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(appliedCount.value > 0 ? "Keine Felge passt zu diesen Filtern." : __props.hasVehicle ? "Für dieses Fahrzeug haben wir noch keine freigegebenen Felgen." : "Im Sortiment ist gerade keine Felge.")}</p><p class="t-body" data-v-6603463a> RIMIFY zeigt ausschließlich Felgen, für die ein gültiges Gutachten vorliegt.`);
				if (catalogueEmpty.value) _push(`<!--[--> Sobald die ersten freigegeben sind, stehen sie hier.<!--]-->`);
				else _push(`<!---->`);
				_push(`</p>`);
				if (appliedCount.value === 0 && vehicle.value) _push((0, server_renderer_exports.ssrRenderComponent)(VehicleNotify_default, {
					"vehicle-id": vehicle.value.id,
					"vehicle-label": vehicle.value.short
				}, null, _parent));
				else _push(`<!---->`);
				_push(`<div class="cluster" data-v-6603463a>`);
				if (appliedCount.value > 0) _push(`<button class="btn btn--primary" type="button" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.filter-zuruecksetzen"))}</button>`);
				else _push(`<!---->`);
				if (catalogueEmpty.value) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: (0, vue_exports.unref)(contactHref)({
						subject: "Ich suche eine Felge",
						from: "/felgen"
					}),
					class: "btn btn--secondary"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.schreib-uns"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.schreib-uns")), 1)];
					}),
					_: 1
				}, _parent));
				else _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/felgen-suchen",
					class: "btn btn--secondary"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(__props.hasVehicle ? "Anderes Fahrzeug wählen" : "Fahrzeug wählen")}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.hasVehicle ? "Anderes Fahrzeug wählen" : "Fahrzeug wählen"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div></div>`);
			}
			if (lastPage.value > 1) {
				_push(`<nav class="pager plp__pager" aria-label="Seiten" data-v-6603463a><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(pages.value, (n) => {
					_push(`<button class="${(0, server_renderer_exports.ssrRenderClass)([{ "pager__page--on": currentPage.value === n }, "pager__page"])}" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-current", currentPage.value === n ? "page" : void 0)} data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(n)}</button>`);
				});
				_push(`<!--]--></nav>`);
			} else _push(`<!---->`);
			_push(`</div></div></div></section>`);
			if (__props.cards.length > 0) {
				_push(`<section class="plp__closing section--tight" data-v-6603463a><div class="container plp__closing-in" data-v-6603463a><div class="plp__closing-text" data-v-6603463a><h2 class="h2" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(__props.hasVehicle ? "Frage zu einer dieser Felgen?" : "Nicht sicher, ob eine Felge passt?")}</h2><p class="plp__closing-lead" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)(__props.hasVehicle ? "Schreib uns, wir sehen für dein Fahrzeug nach." : "Im RIMIFY-Check siehst du, ob sie für dein Auto freigegeben ist und unter welchen Auflagen.")}</p></div><div class="cluster" data-v-6603463a>`);
				if (!__props.hasVehicle) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/rimify-check",
					class: "btn btn--primary"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.zum-rimify-check"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.zum-rimify-check")), 1)];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: (0, vue_exports.unref)(contactHref)({
						subject: "Frage zu einer Felge",
						from: "/felgen"
					}),
					class: ["btn", __props.hasVehicle ? "btn--primary" : "btn--secondary"]
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.schreib-uns"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.schreib-uns")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div></div></section>`);
			} else _push(`<!---->`);
			if (sheetOpen.value) {
				_push(`<!--[--><div class="scrim" data-v-6603463a></div><div class="sheet plp__sheet" role="dialog" aria-modal="true" aria-label="Filter" data-v-6603463a><div class="sheet__grab" data-v-6603463a></div>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(FilterBar_default, {
					facets: __props.facets,
					filters: (0, vue_exports.unref)(filters).current.value,
					total: __props.total,
					onToggle: (0, vue_exports.unref)(filters).toggle,
					onReset: (0, vue_exports.unref)(filters).reset
				}, null, _parent));
				_push(`<div class="plp__apply" data-v-6603463a><button class="btn btn--primary btn--block" type="button" data-v-6603463a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(shownCount.value))} ${(0, server_renderer_exports.ssrInterpolate)(shownCount.value === 1 ? "Felge" : "Felgen")} anzeigen </button></div></div><!--]-->`);
			} else _push(`<!---->`);
			_push(`<!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Felgen/Index.vue
var _sfc_setup = Index_vue_vue_type_script_setup_true_lang_default.setup;
Index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Felgen/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-6603463a"]]);
//#endregion
export { Index_default as default };
