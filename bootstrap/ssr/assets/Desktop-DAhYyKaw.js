import { C as useShared, l as contactHref, o as WheelOutline_default } from "./useShopFeedback-BhAW00fy.js";
import { a as link_default, d as vue_exports, i as head_default, l as router, o as useForm, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { i as isIconName, t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { n as formatNumber } from "./num-Br8qlecZ.js";
import { a as paragraphs, i as modelle, n as decimal, o as passendeAnzeigen, r as felgen, t as anzahl } from "./format-6R0uUMt3.js";
import { t as Picture_default } from "./Picture-BPIkDQNa.js";
import { t as TyreLabel_default } from "./TyreLabel-Clkw8grh.js";
import { t as AppLayout_default } from "./AppLayout-DEKlrHCD.js";
import { t as VerdictBadge_default } from "./VerdictBadge-DN_QDpGr.js";
import { t as VehicleSelector_default } from "./VehicleSelector-Dn1cWNfw.js";
import { t as startseite_default } from "./startseite-BEuwcmSG.js";
import { n as Accordion_default, t as SpecCallout_default } from "./SpecCallout-CbdH6ivk.js";
import { t as ProductTile_default } from "./ProductTile-CYVaTkNa.js";
import { t as Skeleton_default } from "./Skeleton-B5vP2bYY.js";
import { C as ZERO_LABEL, E as BrandWall_default, S as HeroHelp_default, T as useRowMarker, _ as companionScene, a as bandWheelAlt, b as heroScene, c as komplettrad_illustration_default, d as DESKTOP_PAIR_LAYOUT, f as HERO_SIZES_DESKTOP, i as rimFactsOf, l as DESKTOP_COMPANION, n as TITLE, o as bandWheelCaption, r as RimCode_default, s as bandWheelStyle, t as DESCRIPTION, u as DESKTOP_LAYOUT, v as companionStyle, w as zeroSentence, x as rollStyle, y as frameStyle } from "./meta-BcYRz57g.js";
//#region resources/js/Components/Home/FindFast.vue?vue&type=script&setup=true&lang.ts
var FindFast_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "FindFast",
	__ssrInlineRender: true,
	props: {
		sizes: {},
		brands: {},
		vehicle: {}
	},
	setup(__props) {
		/**
		* H6 · Schnell finden — Nach Zollgröße · Nach Marke.
		*
		* Two shortcuts into the catalogue for people who already know what they want. The size tiles are
		* typography, not icons: the number is the tile. A diameter with nothing in stock is not a tile at
		* all; with a vehicle chosen, a diameter that no document permits on that car is greyed with its
		* count and is not a link — shown, never hidden, never struck (home-overhaul.md §0.6), so the
		* range reads as a range. The brands are the shared brand wall (BrandWall, home-brands.md): a
		* hairline grid that always closes on its own link cell, never on an empty one.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		/** `1 passende Felge` · `9 passende Felgen` — `felgen()` with the adjective between the number and the noun. */
		function passende(count) {
			return felgen(count).replace(" ", ` passende `);
		}
		const tiles = (0, vue_exports.computed)(() => props.sizes.filter((size) => size.count > 0).map((size) => {
			const fitting = props.vehicle === null ? null : size.fitting;
			return {
				...size,
				none: fitting === 0,
				line: fitting === null ? modelle(size.count) : passende(fitting)
			};
		}));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h6",
				class: "find",
				"data-section": "H6",
				"aria-labelledby": "h6-heading"
			}, _attrs))} data-v-2f804aab><div class="container" data-v-2f804aab>`);
			if (tiles.value.length > 0) {
				_push(`<div class="find__row" data-v-2f804aab><h2 id="h6-heading" class="h2" data-v-2f804aab>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.nach-zollgroesse"))}</h2><ul class="sizes" aria-label="Felgen nach Zollgröße" data-v-2f804aab><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(tiles.value, (size) => {
					_push(`<li class="sizes__item" data-v-2f804aab>`);
					if (size.none) _push(`<span class="size-tile size-tile--none" aria-disabled="true" data-v-2f804aab><span class="display num size-tile__number" data-v-2f804aab>${(0, server_renderer_exports.ssrInterpolate)(size.inch)}</span><span class="small quiet" data-v-2f804aab>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zoll"))}</span><span class="small num quiet" data-v-2f804aab>${(0, server_renderer_exports.ssrInterpolate)(size.line)}</span></span>`);
					else _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: size.href,
						class: "size-tile",
						prefetch: ""
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) _push(`<span class="display num size-tile__number" data-v-2f804aab${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(size.inch)}</span><span class="small muted" data-v-2f804aab${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zoll"))}</span><span class="small num muted" data-v-2f804aab${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(size.line)}</span>`);
							else return [
								(0, vue_exports.createVNode)("span", { class: "display num size-tile__number" }, (0, vue_exports.toDisplayString)(size.inch), 1),
								(0, vue_exports.createVNode)("span", { class: "small muted" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.zoll")), 1),
								(0, vue_exports.createVNode)("span", { class: "small num muted" }, (0, vue_exports.toDisplayString)(size.line), 1)
							];
						}),
						_: 2
					}, _parent));
					_push(`</li>`);
				});
				_push(`<!--]--></ul></div>`);
			} else _push(`<!---->`);
			if (__props.brands.length > 0) {
				_push(`<div class="find__row" data-v-2f804aab><h2${(0, server_renderer_exports.ssrRenderAttr)("id", tiles.value.length > 0 ? "h6-brands" : "h6-heading")} class="h2" data-v-2f804aab>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.nach-marke"))}</h2>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(BrandWall_default, {
					brands: __props.brands,
					vehicle: __props.vehicle
				}, null, _parent));
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/FindFast.vue
var _sfc_setup$11 = FindFast_vue_vue_type_script_setup_true_lang_default.setup;
FindFast_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/FindFast.vue");
	return _sfc_setup$11 ? _sfc_setup$11(props, ctx) : void 0;
};
var FindFast_default = /*#__PURE__*/ _plugin_vue_export_helper_default(FindFast_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-2f804aab"]]);
//#endregion
//#region resources/js/Components/Home/GuidesSection.vue?vue&type=script&setup=true&lang.ts
var GuidesSection_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "GuidesSection",
	__ssrInlineRender: true,
	props: { guides: {} },
	setup(__props) {
		/**
		* H10 · Ratgeber — "Wissen, bevor du kaufst".
		*
		* Up to three real articles that answer the questions the selector raises: one large, the others
		* small, each a single link stretched over its block and each with its own teaser. Without a
		* cover photograph the title steps into its place — no placeholder, no drawn illustration.
		* Reading time is what the article record says.
		*
		* With exactly two articles (the third guide is a draft until its legal wording is signed off)
		* the two share the row as equals, so the section does not read as a lead with a hole beside it.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const lead = (0, vue_exports.computed)(() => props.guides[0] ?? null);
		const rest = (0, vue_exports.computed)(() => props.guides.slice(1, 3));
		const pair = (0, vue_exports.computed)(() => props.guides.length === 2);
		function readingTime(minutes) {
			return `${minutes} Min. Lesezeit`;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h10",
				class: "guides",
				"data-section": "H10",
				"aria-labelledby": "h10-heading"
			}, _attrs))} data-v-70b01a43><div class="container" data-v-70b01a43><h2 id="h10-heading" class="h2" data-v-70b01a43>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.wissen-bevor-du-kaufst"))}</h2><div class="${(0, server_renderer_exports.ssrRenderClass)([{ "guides__grid--pair": pair.value }, "grid guides__grid"])}" data-v-70b01a43>`);
			if (lead.value) {
				_push(`<article class="guide guide--lead" data-v-70b01a43><h3 class="h3" data-v-70b01a43>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: `/ratgeber/${lead.value.slug}`,
					class: "guide__link",
					prefetch: ""
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(lead.value.title)}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(lead.value.title), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</h3>`);
				if (lead.value.teaser) _push(`<p class="body muted guide__teaser" data-v-70b01a43>${(0, server_renderer_exports.ssrInterpolate)(lead.value.teaser)}</p>`);
				else _push(`<!---->`);
				_push(`<p class="small quiet num guide__meta" data-v-70b01a43>${(0, server_renderer_exports.ssrInterpolate)(readingTime(lead.value.minutes))}</p></article>`);
			} else _push(`<!---->`);
			if (rest.value.length > 0) {
				_push(`<div class="guides__aside" data-v-70b01a43><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(rest.value, (guide) => {
					_push(`<article class="guide" data-v-70b01a43><h3 class="${(0, server_renderer_exports.ssrRenderClass)(pair.value ? "h3" : "h4")}" data-v-70b01a43>`);
					_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: `/ratgeber/${guide.slug}`,
						class: "guide__link",
						prefetch: ""
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(guide.title)}`);
							else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(guide.title), 1)];
						}),
						_: 2
					}, _parent));
					_push(`</h3>`);
					if (guide.teaser) _push(`<p class="${(0, server_renderer_exports.ssrRenderClass)(pair.value ? "body muted guide__teaser" : "small muted guide__teaser")}" data-v-70b01a43>${(0, server_renderer_exports.ssrInterpolate)(guide.teaser)}</p>`);
					else _push(`<!---->`);
					_push(`<p class="small quiet num guide__meta" data-v-70b01a43>${(0, server_renderer_exports.ssrInterpolate)(readingTime(guide.minutes))}</p></article>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			_push(`</div></div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/GuidesSection.vue
var _sfc_setup$10 = GuidesSection_vue_vue_type_script_setup_true_lang_default.setup;
GuidesSection_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/GuidesSection.vue");
	return _sfc_setup$10 ? _sfc_setup$10(props, ctx) : void 0;
};
var GuidesSection_default = /*#__PURE__*/ _plugin_vue_export_helper_default(GuidesSection_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-70b01a43"]]);
//#endregion
//#region resources/js/Components/Home/GutachtenStory.vue?vue&type=script&setup=true&lang.ts
/** Column widths in percent: Hersteller · Handelsbezeichnung · Typ · Genehmigungsnr. · Reifengrößen · Auflagen. */
var TARGET = 3;
/**
* The SVG lies over the marked row itself (`preserveAspectRatio="none"`): x runs 0–1000 across the
* table's width, y 0–28 down the row. Where the row actually is — its top and height — is measured
* from the row and kept current as the document resizes, so the marker stays on the row at every
* width, zoom and text size (the client's #6, D-111); the designed values (a 24 px head row, 28 px
* rows) are the first paint. `vector-effect: non-scaling-stroke` keeps the marker 22 px wide.
*/
var VB_W$1 = 1e3;
var ROW_H = 28;
var CENTRE_BAND = "-40% 0px -40% 0px";
var UPPER_BAND = "0px 0px -75% 0px";
var GutachtenStory_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "GutachtenStory",
	__ssrInlineRender: true,
	props: { stats: {} },
	setup(__props) {
		/**
		* H4 · The Gutachten story — signature moment 2, "Textmarker".
		*
		* A paper document on the left: the "Verwendungsbereich" table of a fictional Teilegutachten, set
		* small and narrow the way a type-approval document is set. On the right, three steps. As the
		* steps scroll into view, highlighter strokes mark the row of the example vehicle and, at the end,
		* the verdict stamp lands. The marker colour and its gradient exist for this one illustration
		* (docs/phase0/ADDENDUM.md §C, docs/design/sections/home.md §0.6).
		*
		* The document is an example and stays one: the marked row is always the fictional BMW row, with
		* a vehicle chosen or not. A "Beispiel" document that asserted a verdict for the customer's real
		* car — which no document here knows anything about — would be the one thing CLAUDE.md §2 forbids.
		* The row changes only when the engine hands the page a real document row for that vehicle.
		*
		* Motion is one scroll-driven timeline over the steps column where the browser has
		* `animation-timeline: view()`, so the four moments — find, mark, read the sizes, answer — play in
		* that order at every viewport height. Elsewhere two IntersectionObservers advance a `data-step`
		* attribute in the same order and CSS transitions do the rest, never flickering back. Below 1024,
		* under reduced motion, without JavaScript, and in print, the document simply rests in its end
		* state: every stroke drawn, the stamp down.
		*
		* The document is the one place on the site where an Auflage may appear as a code — it is a
		* facsimile. Everything the reader is meant to understand stands beside it, as sentences (R-15).
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const COLUMNS = [
			12,
			20,
			10,
			22,
			22,
			14
		];
		const HEADINGS = [
			"Hersteller",
			"Handelsbezeichnung",
			"Typ",
			"Genehmigungsnr.",
			"Reifengrößen",
			"Auflagen"
		];
		const EXAMPLE_ROWS = [
			{
				maker: "Audi",
				trade: "A4 Avant",
				type: "B8",
				approval: "e1*2001/116*0430*",
				tyres: "235/40 R18, 245/40 R18",
				conditions: "A02"
			},
			{
				maker: "VW",
				trade: "Golf VII",
				type: "5G",
				approval: "e1*2007/46*0300*",
				tyres: "225/40 R18, 225/45 R17",
				conditions: "–"
			},
			{
				maker: "Mercedes-Benz",
				trade: "C-Klasse",
				type: "W205",
				approval: "e1*2007/46*0402*",
				tyres: "225/45 R17, 245/40 R18",
				conditions: "A11"
			},
			{
				maker: "BMW",
				trade: "3er Coupé",
				type: "346C",
				approval: "e1*2001/116*0136*",
				tyres: "225/40 R18, 225/45 R17",
				conditions: "–"
			},
			{
				maker: "Škoda",
				trade: "Octavia",
				type: "5E",
				approval: "e11*2007/46*0122*",
				tyres: "225/45 R17, 225/40 R18",
				conditions: "K1a"
			},
			{
				maker: "Ford",
				trade: "Focus",
				type: "DEH",
				approval: "e13*2007/46*0350*",
				tyres: "215/45 R17, 235/35 R19",
				conditions: "A02"
			},
			{
				maker: "Opel",
				trade: "Astra",
				type: "K",
				approval: "e1*2007/46*0519*",
				tyres: "225/45 R17, 225/40 R18",
				conditions: "–"
			},
			{
				maker: "Seat",
				trade: "Leon",
				type: "5F",
				approval: "e9*2007/46*0141*",
				tyres: "225/40 R18, 225/45 R17",
				conditions: "A11"
			},
			{
				maker: "VW",
				trade: "Passat",
				type: "3G",
				approval: "e1*2007/46*0396*",
				tyres: "235/45 R17, 235/40 R18",
				conditions: "K1a"
			}
		];
		const VB_H = ROW_H;
		const edges = COLUMNS.reduce((acc, w) => [...acc, (acc[acc.length - 1] ?? 0) + w], [0]);
		/** A slightly wavy stroke from one column edge to another, starting a little before, ending a little after. */
		function stroke(fromCol, toCol) {
			const x0 = (edges[fromCol] ?? 0) * 10 - 8;
			const x1 = (edges[toCol] ?? 100) * 10 + 10;
			const third = (x1 - x0) / 3;
			return `M ${x0} 12.5 C ${(x0 + third).toFixed(1)} 15.5, ${(x0 + 2 * third).toFixed(1)} 12.5, ${x1} 15.2`;
		}
		const STROKES = [
			stroke(2, 4),
			stroke(0, 6),
			stroke(4, 6)
		];
		const facts = (0, vue_exports.computed)(() => {
			const { gutachten, variants, wheels } = props.stats;
			if (gutachten <= 0 || variants <= 0 || wheels <= 0) return null;
			return `${anzahl(gutachten, "Gutachten", "Gutachten")} · ${anzahl(variants, "Fahrzeugvariante", "Fahrzeugvarianten")} · ${anzahl(wheels, "Felgenmodell", "Felgenmodelle")} mit Gutachten`;
		});
		const STEPS = [
			{
				title: "Fahrzeug eindeutig erkennen",
				text: "Aus Marke, Modell und Variante – oder aus HSN und TSN – bestimmen wir die Typgenehmigung deines Fahrzeugs. Gehören zu einer Schlüsselnummer mehrere Fahrzeuge, fragen wir nach, statt zu raten."
			},
			{
				title: "Gutachten abgleichen",
				text: "Wir suchen die Zeile, in der genau dein Fahrzeug steht – mit der Felgengröße, der Einpresstiefe und den Reifengrößen, die dort freigegeben sind."
			},
			{
				title: "Klare Antwort",
				text: "Du bekommst eine von vier Antworten: freigegeben, mit Auflagen, nicht freigegeben oder noch nicht bestätigt. Nennt das Gutachten Auflagen, schreiben wir sie aus:"
			}
		];
		const EXAMPLE_CONDITIONS = ["Die Verwendung ist nur mit Reifen der Größe 225/40 R18 zulässig.", "Die Änderung ist in die Fahrzeugpapiere einzutragen."];
		/**
		* The same order as the timeline: step 1 → stroke 1, step 2 → stroke 2, step 3 → stroke 3, and the
		* stamp once step 3 has moved on up to the top quarter of the viewport. The centre band catches
		* each step as it is read; the upper band is where step 3 is when the reader is done with it.
		*/
		const STATES = [
			"1",
			"2",
			"3",
			"stamped"
		];
		const root = (0, vue_exports.ref)(null);
		const targetRow = (0, vue_exports.ref)(null);
		const markerStyle = useRowMarker(targetRow, {
			top: 108,
			height: ROW_H
		});
		const fallback = (0, vue_exports.ref)(false);
		const reached = (0, vue_exports.ref)(0);
		const observers = [];
		const step = (0, vue_exports.computed)(() => fallback.value && reached.value > 0 ? STATES[reached.value - 1] : void 0);
		function advance(to) {
			if (to > reached.value) reached.value = to;
		}
		function observe(rootMargin, targets, state) {
			const observer = new IntersectionObserver((entries) => {
				for (const entry of entries) if (entry.isIntersecting) advance(state(entry.target));
			}, { rootMargin });
			for (const el of targets) observer.observe(el);
			observers.push(observer);
		}
		(0, vue_exports.onMounted)(() => {
			if (typeof IntersectionObserver === "undefined") return;
			const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const desktop = window.matchMedia("(min-width: 1024px)").matches;
			const native = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("animation-timeline: view()");
			if (reduced || !desktop || native || root.value === null) return;
			const steps = [...root.value.querySelectorAll("[data-step-index]")];
			const last = steps[steps.length - 1];
			fallback.value = true;
			observe(CENTRE_BAND, steps, (el) => Number(el.dataset.stepIndex));
			if (last !== void 0) observe(UPPER_BAND, [last], () => STATES.length);
		});
		(0, vue_exports.onBeforeUnmount)(() => observers.forEach((o) => o.disconnect()));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h4",
				ref_key: "root",
				ref: root,
				class: ["story", { "is-io": fallback.value }],
				"data-section": "H4",
				"data-step": step.value,
				"aria-labelledby": "h4-heading"
			}, _attrs))} data-v-0a7f2b51><div class="container" data-v-0a7f2b51><div class="grid" data-v-0a7f2b51><div class="story__head" data-v-0a7f2b51><h2 id="h4-heading" class="h2 story__title" data-v-0a7f2b51>Wir lesen das Gutachten. Du bekommst die Antwort.</h2>`);
			if (facts.value) _push(`<p class="body num muted story__facts" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(facts.value)}</p>`);
			else _push(`<!---->`);
			_push(`</div></div><div class="grid story__grid" data-v-0a7f2b51><div class="story__doc" data-v-0a7f2b51><div class="doc" role="img" aria-label="Beispiel eines Gutachten-Auszugs; die Zeile eines Beispielfahrzeugs ist markiert" data-v-0a7f2b51><div class="doc__head" data-v-0a7f2b51><span class="doc__title" data-v-0a7f2b51>Teilegutachten Nr. 12-3456 (Beispiel)</span><span class="num" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.seite-4-von-12"))}</span></div><p class="doc__sub" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.technischer-dienst-musterstadt-auszug"))}</p><div class="doc__body" data-v-0a7f2b51><div class="doc__table" data-v-0a7f2b51><div class="doc__row doc__row--head" data-v-0a7f2b51><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(HEADINGS, (heading) => {
				_push(`<span class="doc__cell doc__cell--head" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(heading)}</span>`);
			});
			_push(`<!--]--></div><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(EXAMPLE_ROWS, (row, i) => {
				_push(`<div class="${(0, server_renderer_exports.ssrRenderClass)([{ "doc__row--target": i === TARGET }, "doc__row"])}" data-v-0a7f2b51><span class="doc__cell" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(row.maker)}</span><span class="doc__cell" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(row.trade)}</span><span class="doc__cell" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(row.type)}</span><span class="doc__cell" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(row.approval)}</span><span class="doc__cell" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(row.tyres)}</span><span class="doc__cell" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(row.conditions)}</span></div>`);
			});
			_push(`<!--]--></div><svg class="marker" style="${(0, server_renderer_exports.ssrRenderStyle)((0, vue_exports.unref)(markerStyle))}"${(0, server_renderer_exports.ssrRenderAttr)("viewBox", `0 0 ${VB_W$1} ${(0, vue_exports.unref)(VB_H)}`)} preserveAspectRatio="none" aria-hidden="true" focusable="false" data-v-0a7f2b51><defs data-v-0a7f2b51><linearGradient id="marker-ink" gradientUnits="userSpaceOnUse" x1="0" y1="0"${(0, server_renderer_exports.ssrRenderAttr)("x2", VB_W$1)} y2="0" data-v-0a7f2b51><stop offset="0%" stop-opacity="0.78" data-v-0a7f2b51></stop><stop offset="45%" stop-opacity="0.96" data-v-0a7f2b51></stop><stop offset="100%" stop-opacity="0.82" data-v-0a7f2b51></stop></linearGradient></defs><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(STROKES, (d, i) => {
				_push(`<!--[--><path class="${(0, server_renderer_exports.ssrRenderClass)([`marker__stroke--${i + 1}`, "marker__stroke marker__stroke--echo"])}"${(0, server_renderer_exports.ssrRenderAttr)("d", d)} transform="translate(0 1)" pathLength="1" stroke="url(#marker-ink)" data-v-0a7f2b51></path><path class="${(0, server_renderer_exports.ssrRenderClass)([`marker__stroke--${i + 1}`, "marker__stroke"])}"${(0, server_renderer_exports.ssrRenderAttr)("d", d)} pathLength="1" stroke="url(#marker-ink)" data-v-0a7f2b51></path><!--]-->`);
			});
			_push(`<!--]--></svg></div><p class="micro quiet doc__caption" data-v-0a7f2b51>Gutachten-Auszug (Beispiel)</p><span class="doc__stamp" data-v-0a7f2b51>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(VerdictBadge_default, {
				status: "PERMITTED",
				size: "lg"
			}, null, _parent));
			_push(`</span></div></div><ol class="story__steps" data-v-0a7f2b51><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(STEPS, (item, i) => {
				_push(`<li class="story__step"${(0, server_renderer_exports.ssrRenderAttr)("data-step-index", i + 1)} data-v-0a7f2b51><span class="h2 num story__num" aria-hidden="true" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(i + 1)}</span><h3 class="h3 story__step-title" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(item.title)}</h3><p class="body muted story__text" data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(item.text)}</p>`);
				if (i === STEPS.length - 1) {
					_push(`<div class="story__example" data-v-0a7f2b51>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(VerdictBadge_default, { status: "CONDITIONAL" }, null, _parent));
					_push(`<ul class="small story__conditions" data-v-0a7f2b51><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(EXAMPLE_CONDITIONS, (sentence) => {
						_push(`<li data-v-0a7f2b51>${(0, server_renderer_exports.ssrInterpolate)(sentence)}</li>`);
					});
					_push(`<!--]--></ul></div>`);
				} else _push(`<!---->`);
				_push(`</li>`);
			});
			_push(`<!--]--></ol></div></div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/GutachtenStory.vue
var _sfc_setup$9 = GutachtenStory_vue_vue_type_script_setup_true_lang_default.setup;
GutachtenStory_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/GutachtenStory.vue");
	return _sfc_setup$9 ? _sfc_setup$9(props, ctx) : void 0;
};
var GutachtenStory_default = /*#__PURE__*/ _plugin_vue_export_helper_default(GutachtenStory_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-0a7f2b51"]]);
function toParams(query) {
	const params = new URLSearchParams();
	if ("fahrzeug" in query) params.set("fahrzeug", String(query.fahrzeug));
	else {
		params.set("hsn", query.hsn);
		params.set("tsn", query.tsn);
	}
	return params;
}
function useFitmentCount() {
	const result = (0, vue_exports.ref)(null);
	const loading = (0, vue_exports.ref)(false);
	const failed = (0, vue_exports.ref)(false);
	let timer;
	let controller;
	let sequence = 0;
	function clear() {
		if (timer !== void 0) {
			clearTimeout(timer);
			timer = void 0;
		}
		controller?.abort();
		controller = void 0;
		sequence++;
		result.value = null;
		loading.value = false;
		failed.value = false;
	}
	async function fetchNow(query) {
		controller?.abort();
		controller = new AbortController();
		const mine = ++sequence;
		loading.value = true;
		failed.value = false;
		try {
			const response = await fetch(`/api/v1/fitment/count?${toParams(query).toString()}`, {
				headers: { Accept: "application/json" },
				credentials: "same-origin",
				signal: controller.signal
			});
			if (mine !== sequence) return;
			if (!response.ok) {
				failed.value = true;
				result.value = null;
				return;
			}
			result.value = await response.json();
		} catch (error) {
			if (error.name === "AbortError" || mine !== sequence) return;
			failed.value = true;
			result.value = null;
		} finally {
			if (mine === sequence) loading.value = false;
		}
	}
	function run(query) {
		if (timer !== void 0) clearTimeout(timer);
		loading.value = true;
		failed.value = false;
		result.value = null;
		timer = setTimeout(() => {
			timer = void 0;
			fetchNow(query);
		}, 250);
	}
	(0, vue_exports.onBeforeUnmount)(clear);
	return {
		result,
		loading,
		failed,
		run,
		clear
	};
}
//#endregion
//#region resources/js/Components/Home/HeroSelector.vue?vue&type=script&setup=true&lang.ts
var HeroSelector_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "HeroSelector",
	__ssrInlineRender: true,
	props: { selector: {} },
	setup(__props) {
		/**
		* H2 — the vehicle selector in the hero panel (desktop document, ≥ 768).
		*
		* Without a vehicle: the shop's one vehicle selector (`VehicleSelector`) — the client's list „Storefront 2.1“, #15:
		* „make the car selection tool in the homepage the same as the one on /felgen-suchen“ (D-531). The same Marke › Modell ›
		* Form › Typ › Name, the same search, the same key numbers and scan; as tabs, in a box exactly as tall as this panel
		* always was, because the photograph stage beside it takes its height from this column (PROTECTED.md P1). A car chosen
		* comes back here.
		*
		* With a vehicle: the panel names it, counts the wheels that carry a Gutachten for it (F1 — the live count, PROTECTED.md
		* P8) and leads to the listing.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const page = usePage();
		const vehicle = (0, vue_exports.computed)(() => page.props.vehicle);
		const garage = (0, vue_exports.computed)(() => (page.props.garage ?? []).filter((g) => g.id !== vehicle.value?.id));
		const count = useFitmentCount();
		(0, vue_exports.watch)(() => vehicle.value?.id ?? null, (id) => {
			if (id === null) count.clear();
			else count.run({ fahrzeug: id });
		});
		(0, vue_exports.onMounted)(() => {
			if (vehicle.value) count.run({ fahrzeug: vehicle.value.id });
		});
		const counted = (0, vue_exports.computed)(() => {
			const result = count.result.value;
			return result !== null && result.vehicle !== null ? result : null;
		});
		const choice = useForm({ fahrzeug: 0 });
		const pending = (0, vue_exports.computed)(() => choice.processing);
		return (_ctx, _push, _parent, _attrs) => {
			if (vehicle.value) {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "sel sel--vehicle" }, _attrs))} data-v-bf6ff09d><p class="label" data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.dein-fahrzeug"))}</p><p class="h3 sel__vehicle" data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.label)}</p><p class="small num muted" data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.approval ?? `${vehicle.value.keyNumbers} · ${vehicle.value.buildWindow}`)}</p><p class="small num muted sel__count" aria-live="polite" data-v-bf6ff09d>`);
				if ((0, vue_exports.unref)(count).loading.value) _push((0, server_renderer_exports.ssrRenderComponent)(Skeleton_default, {
					width: "60%",
					height: "var(--lh-small)"
				}, null, _parent));
				else if ((0, vue_exports.unref)(count).failed.value) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.die-anzahl-laesst-sich-gerade"))}<!--]-->`);
				else if (counted.value && counted.value.count > 0) _push(`<!--[--><strong class="sel__n" data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatNumber)(counted.value.count))}</strong> ${(0, server_renderer_exports.ssrInterpolate)(counted.value.count === 1 ? "Felge" : "Felgen")} mit Gutachten für ${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.label)}<!--]-->`);
				else if (counted.value) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(zeroSentence)(counted.value.shopEmpty === true))}<!--]-->`);
				else _push(`<!---->`);
				_push(`</p>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/felgen",
					class: "btn btn--primary btn--lg btn--block sel__go",
					prefetch: ""
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(counted.value && counted.value.count > 0 ? (0, vue_exports.unref)(passendeAnzeigen)(counted.value.count) : counted.value ? (0, vue_exports.unref)(ZERO_LABEL) : "Passende Felgen anzeigen")}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(counted.value && counted.value.count > 0 ? (0, vue_exports.unref)(passendeAnzeigen)(counted.value.count) : counted.value ? (0, vue_exports.unref)(ZERO_LABEL) : "Passende Felgen anzeigen"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<div class="sel__vehicle-links" data-v-bf6ff09d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/felgen-suchen",
					class: "link"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fahrzeug-aendern"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.fahrzeug-aendern")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<button class="link" type="button" data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fahrzeug-entfernen"))}</button></div>`);
				if (garage.value.length) {
					_push(`<div class="sel__garage" data-v-bf6ff09d><p class="label" data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zuletzt-gewaehlt"))}</p><div class="chip-row" data-v-bf6ff09d><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(garage.value, (g) => {
						_push(`<button class="chip" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(pending.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-label", g.range ? `${g.label} · ${g.range}` : g.label)} data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)(g.short)}`);
						if (g.range) _push(`<span class="sel__chip-range num" data-v-bf6ff09d> · ${(0, server_renderer_exports.ssrInterpolate)(g.range)}</span>`);
						else _push(`<!---->`);
						_push(`</button>`);
					});
					_push(`<!--]--></div></div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "sel sel--pick" }, _attrs))} data-v-bf6ff09d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(VehicleSelector_default, {
					class: "sel__selector",
					layout: "tabs",
					makes: props.selector.makes,
					models: props.selector.models ?? [],
					variants: props.selector.variants ?? [],
					"selected-make": props.selector.selectedMake ?? null,
					"selected-model": props.selector.selectedModel ?? null,
					"base-path": "/",
					"return-to": "/",
					"reload-only": ["selector"],
					"heading-level": 2
				}, null, _parent));
				if (garage.value.length) {
					_push(`<div class="sel__garage" data-v-bf6ff09d><p class="label" data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zuletzt-gewaehlt"))}</p><div class="chip-row" data-v-bf6ff09d><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(garage.value, (g) => {
						_push(`<button class="chip" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(pending.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-label", g.range ? `${g.label} · ${g.range}` : g.label)} data-v-bf6ff09d>${(0, server_renderer_exports.ssrInterpolate)(g.short)}`);
						if (g.range) _push(`<span class="sel__chip-range num" data-v-bf6ff09d> · ${(0, server_renderer_exports.ssrInterpolate)(g.range)}</span>`);
						else _push(`<!---->`);
						_push(`</button>`);
					});
					_push(`<!--]--></div></div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			}
		};
	}
});
//#endregion
//#region resources/js/Components/Home/HeroSelector.vue
var _sfc_setup$8 = HeroSelector_vue_vue_type_script_setup_true_lang_default.setup;
HeroSelector_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/HeroSelector.vue");
	return _sfc_setup$8 ? _sfc_setup$8(props, ctx) : void 0;
};
var HeroSelector_default = /*#__PURE__*/ _plugin_vue_export_helper_default(HeroSelector_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-bf6ff09d"]]);
//#endregion
//#region resources/js/Components/Home/HomeHero.vue?vue&type=script&setup=true&lang.ts
var SUBLINE = "Wir zeigen dir nur Felgen, deren Gutachten dein Fahrzeug ausdrücklich nennt – mit den zulässigen Reifengrößen und allen Auflagen. Du gibst dein Auto an, wir prüfen den Rest.";
var CAPTION = "Abbildung zeigt das Design; Werte der gezeigten Ausführung.";
var SYMBOLIC = "Symbolbild – Werte einer Beispielkonfiguration";
var DEMO = "Demodaten – Beispielsortiment; Preise und Bestände sind Beispielwerte.";
var HomeHero_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "HomeHero",
	__ssrInlineRender: true,
	props: {
		hero: {},
		selector: {}
	},
	setup(__props) {
		/**
		* H2 — the hero of the desktop homepage: the question, the selector, and one real wheel.
		*
		* Left, the `h1`, the subline and the selector panel. Right, the stage: the product's own
		* photograph — the shadowless `bare` frame, standing on one CSS contact shadow in a pool of studio
		* light — with leaders only to what a front view shows (docs/phase0/ACCURACY.md D10, §4): the
		* Lochkreis, as a dashed circle drawn through the bolt-hole centres; the Mittenlochbohrung, which
		* sits behind the cap and says so; and the KBA number, at the stamp — only when the photographed
		* stamp is this configuration's number. Width, diameter and ET are in the spec line under the
		* picture, with the line saying the picture shows the design and the values are the configuration
		* shown. Every value is formatted on the server (`facts`); every position comes from the
		* photograph's measured anchors (`calloutSlots.ts`); nothing is typed here, nothing is measured.
		*
		* The photograph is the brand's (`hero.photo`, chosen in Inhalte; PROTECTED.md P1) and stands whatever the catalogue
		* holds, with its leaders, its caption and its spec line: the wheel's own values as its document states them for the
		* stamped size (`hero.photo.facts`). The hero asks the catalogue nothing — no product, no price, no link — so it stands
		* complete with the shop empty (the client's #4, the operator's brief „THE 34“). Only where the release shipped without
		* the photograph does the stage draw the outline — and `rimify:smoke` says so on the host.
		*
		* Motion (DIRECTION.md §5): once, on load, the wheel rolls in — 1,6 picture widths, from past the
		* right edge, turning counter-clockwise by exactly the distance over its radius, about its own
		* axle — and then the callouts and their leaders appear. The final frame is the default: without JavaScript, and under reduced
		* motion, the wheel stands, the leaders are drawn and the text is there from the first paint. No
		* cursor roll, and nothing turns while a leader shows.
		*
		* The stage never grows past the copy column: it is a size container whose height is the row's,
		* and the frame takes what the caption and the notes leave (the #h3 overlap at ≥ 1966 px is gone).
		*/
		const props = __props;
		const page = usePage();
		const vehicle = (0, vue_exports.computed)(() => page.props.vehicle);
		const source = (0, vue_exports.computed)(() => props.hero.photo ?? null);
		const facts = (0, vue_exports.computed)(() => props.hero.photo?.facts ?? null);
		const layout = (0, vue_exports.computed)(() => source.value?.companion?.imageManifest ? DESKTOP_PAIR_LAYOUT : DESKTOP_LAYOUT);
		const scene = (0, vue_exports.computed)(() => heroScene(source.value, layout.value, facts.value));
		const failed = (0, vue_exports.ref)(false);
		const photo = (0, vue_exports.computed)(() => failed.value ? null : scene.value.picture);
		const pairFailed = (0, vue_exports.ref)(false);
		const pair = (0, vue_exports.computed)(() => photo.value === null || pairFailed.value ? null : companionScene(source.value, scene.value, layout.value, DESKTOP_COMPANION));
		const pairStyle = (0, vue_exports.computed)(() => pair.value === null ? {} : companionStyle(pair.value));
		const pairAlt = (0, vue_exports.computed)(() => source.value?.companion && source.value.brand ? `${source.value.brand} ${source.value.name} in ${source.value.companion.finish}, Ansicht von vorn` : "");
		const finishes = (0, vue_exports.computed)(() => source.value === null ? "" : pair.value !== null && source.value.companion ? `${source.value.finish} und ${source.value.companion.finish}` : source.value.finish);
		const callouts = (0, vue_exports.computed)(() => photo.value === null ? [] : scene.value.callouts);
		const kba = (0, vue_exports.computed)(() => callouts.value.find((c) => c.key === "kba") ?? null);
		const named = (0, vue_exports.computed)(() => facts.value !== null && photo.value !== null && source.value !== null && source.value.brand !== "");
		const title = (0, vue_exports.computed)(() => vehicle.value === null ? props.hero.title : `Felgen mit Gutachten für ${vehicle.value.short}.`);
		const subline = (0, vue_exports.computed)(() => props.hero.subline.trim() === "" ? SUBLINE : props.hero.subline);
		const alt = (0, vue_exports.computed)(() => source.value === null || !source.value.brand ? "Felge, Ansicht von vorn" : `${source.value.brand} ${source.value.name} in ${source.value.finish}, Ansicht von vorn`);
		const stageStyle = (0, vue_exports.computed)(() => ({
			...frameStyle(layout.value),
			"--callout-delay": scene.value.roll === null ? "0ms" : pair.value === null ? "var(--d-roll)" : `calc(var(--d-roll) + 160ms)`
		}));
		const pictureStyle = (0, vue_exports.computed)(() => rollStyle(scene.value));
		const frame = (0, vue_exports.ref)(null);
		(0, vue_exports.onMounted)(() => {
			const img = frame.value?.querySelector("img") ?? null;
			if (img !== null && img.complete && img.getAttribute("src") !== null && img.naturalWidth === 0) failed.value = true;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h2",
				class: "hero band",
				"data-section": "H2",
				"aria-labelledby": "h2-title",
				"data-hero": facts.value ? "values" : "photo"
			}, _attrs))} data-v-0fdab88f><div class="container hero__grid" data-v-0fdab88f><div class="hero__copy" data-v-0fdab88f><h1 id="h2-title" class="h1 hero__title" data-v-0fdab88f>${(0, server_renderer_exports.ssrInterpolate)(title.value)}</h1><p class="body-l hero__subline" data-v-0fdab88f>${(0, server_renderer_exports.ssrInterpolate)(subline.value)}</p>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(HeroSelector_default, {
				selector: __props.selector,
				class: "hero__panel"
			}, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(HeroHelp_default, { class: "hero__help" }, null, _parent));
			_push(`</div><div class="hero__stage" style="${(0, server_renderer_exports.ssrRenderStyle)(stageStyle.value)}" data-v-0fdab88f><div class="hero__figure" data-v-0fdab88f><div class="hero__frame-box" data-v-0fdab88f><div class="frame hero__frame" data-v-0fdab88f><div class="hero-studio" aria-hidden="true" data-v-0fdab88f></div>`);
			if (pair.value) {
				_push(`<span class="${(0, server_renderer_exports.ssrRenderClass)([{ "hero__pair--rolling": pair.value.roll !== null }, "hero__pair"])}" style="${(0, server_renderer_exports.ssrRenderStyle)(pairStyle.value)}" data-v-0fdab88f>`);
				if (pair.value.shadow) _push(`<span class="hero-contact" aria-hidden="true" data-v-0fdab88f></span>`);
				else _push(`<!---->`);
				_push(`<span class="hero__spin" data-v-0fdab88f>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
					image: pair.value.picture,
					alt: pairAlt.value,
					sizes: (0, vue_exports.unref)(HERO_SIZES_DESKTOP),
					soon: ""
				}, null, _parent));
				_push(`</span></span>`);
			} else _push(`<!---->`);
			if (photo.value) {
				_push(`<span class="${(0, server_renderer_exports.ssrRenderClass)([{ "hero__roll--rolling": scene.value.roll !== null }, "hero__roll"])}" style="${(0, server_renderer_exports.ssrRenderStyle)(pictureStyle.value)}" data-v-0fdab88f>`);
				if (scene.value.shadow) _push(`<span class="hero-contact" aria-hidden="true" data-v-0fdab88f></span>`);
				else _push(`<!---->`);
				_push(`<span class="hero__spin" data-v-0fdab88f>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
					image: photo.value,
					alt: alt.value,
					sizes: (0, vue_exports.unref)(HERO_SIZES_DESKTOP),
					eager: ""
				}, null, _parent));
				_push(`</span></span>`);
			} else {
				_push(`<span class="hero__outline" aria-hidden="true" data-v-0fdab88f>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(WheelOutline_default, {
					bolts: 5,
					size: "82%"
				}, null, _parent));
				_push(`</span>`);
			}
			_push(`<!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(callouts.value, (c) => {
				_push((0, server_renderer_exports.ssrRenderComponent)(SpecCallout_default, {
					key: c.key,
					"data-callout": c.key,
					label: c.label,
					value: c.value,
					note: c.note,
					side: c.side,
					x: c.x,
					y: c.y,
					tx: c.tx,
					ty: c.ty,
					elbow: c.elbow,
					ring: c.ring,
					ratio: layout.value.ratio,
					weight: layout.value.weight
				}, null, _parent));
			});
			_push(`<!--]--></div></div>`);
			if (named.value && source.value) _push(`<span class="hero__caption" data-v-0fdab88f><span class="small hero__caption-name" translate="no" data-v-0fdab88f>${(0, server_renderer_exports.ssrInterpolate)(source.value.brand)} ${(0, server_renderer_exports.ssrInterpolate)(source.value.name)} · ${(0, server_renderer_exports.ssrInterpolate)(finishes.value)}</span></span>`);
			else _push(`<!---->`);
			_push(`</div>`);
			if (facts.value) {
				_push(`<div class="hero__notes" data-v-0fdab88f><p class="small num hero__spec" translate="no" data-v-0fdab88f>${(0, server_renderer_exports.ssrInterpolate)(facts.value.specLine)}`);
				if (kba.value) _push(`<span class="visually-hidden" data-v-0fdab88f> · ${(0, server_renderer_exports.ssrInterpolate)(kba.value.label)} ${(0, server_renderer_exports.ssrInterpolate)(kba.value.value)}</span>`);
				else _push(`<!---->`);
				_push(`</p>`);
				if (photo.value) _push(`<span class="micro quiet hero__shown" data-v-0fdab88f>${(0, server_renderer_exports.ssrInterpolate)(CAPTION)}</span>`);
				else _push(`<span class="micro quiet hero__symbolic" data-v-0fdab88f>${(0, server_renderer_exports.ssrInterpolate)(SYMBOLIC)}</span>`);
				if ((0, vue_exports.unref)(page).props.demo) _push(`<span class="micro quiet demo-note" data-v-0fdab88f>${(0, server_renderer_exports.ssrInterpolate)(DEMO)}</span>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div></div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/HomeHero.vue
var _sfc_setup$7 = HomeHero_vue_vue_type_script_setup_true_lang_default.setup;
HomeHero_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/HomeHero.vue");
	return _sfc_setup$7 ? _sfc_setup$7(props, ctx) : void 0;
};
var HomeHero_default = /*#__PURE__*/ _plugin_vue_export_helper_default(HomeHero_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-0fdab88f"]]);
//#endregion
//#region resources/js/Components/Home/KomplettradBand.vue?vue&type=script&setup=true&lang.ts
var WHEEL_SIZES = "(min-width: 1280px) 416px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 240px";
var WHEEL_ALT = "Illustration eines Komplettrads aus Felge und Reifen, Ansicht von vorn";
var KomplettradBand_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "KomplettradBand",
	__ssrInlineRender: true,
	props: {
		tyre: {},
		vehicle: {},
		wheel: { default: null }
	},
	setup(__props) {
		/**
		* H7 · Kompletträder — the one dark band on the page, signature moment 3.
		*
		* What a Komplettrad is, in one sentence; the one regulated fact about a tyre, its EU label, from
		* the featured tyre's own record (only with a verified EPREL entry); and a complete wheel that
		* turns with the scroll.
		*
		* The wheel is a real product (the client's #9): the hero's wheel photographed in its other finish, from the cut-out the
		* client gave us the rights to, captioned with its name — „Felge im Bild“, because the band speaks of Kompletträder and
		* the photograph shows the rim. Where no wheel is photographed it is the illustration, and the page says so: the
		* parametric rim with a parametric tyre, rendered offline by scripts/3d/render-komplettrad.mjs — generated, no brand
		* (docs/phase0/ACCURACY.md §3.1). Never a photograph of somebody else's wheel. Neither claims a size: the label beside
		* it is the featured tyre's, not the picture's. No 3D mounts here (nothing ever did: the viewer's `replacePoster` was
		* never switched on); the picture
		* turns 0 → −720° (two full turns) by a CSS `view()` timeline where the browser has one and stands still where it
		* has none — no scroll listener. Under reduced motion nothing turns. No lifestyle photograph beside
		* it (spec H7 "Never"), and no scrim: a scrim would be a second gradient.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const photo = (0, vue_exports.computed)(() => props.wheel === null ? null : {
			image: props.wheel.image,
			alt: bandWheelAlt(props.wheel),
			caption: bandWheelCaption(props.wheel),
			style: bandWheelStyle(props.wheel)
		});
		const TYRE_CLASSES = [
			"A",
			"B",
			"C",
			"D",
			"E"
		];
		function isTyreClass(value) {
			return TYRE_CLASSES.includes(value);
		}
		const label = (0, vue_exports.computed)(() => {
			const tyre = props.tyre;
			if (tyre === null || !isTyreClass(tyre.fuel) || !isTyreClass(tyre.wet)) return null;
			return {
				title: tyre.title,
				fuel: tyre.fuel,
				wet: tyre.wet,
				noiseDb: tyre.noiseDb,
				noiseClass: tyre.noiseClass,
				snowGrip: tyre.snowGrip,
				iceGrip: tyre.iceGrip,
				eprelId: tyre.eprelId
			};
		});
		const href = (0, vue_exports.computed)(() => props.vehicle === null ? "/felgen-suchen?ziel=komplettraeder" : "/felgen");
		const wheelFailed = (0, vue_exports.ref)(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h7",
				class: "komplett dark",
				"data-section": "H7",
				"aria-labelledby": "h7-heading"
			}, _attrs))} data-v-d1d1cddb><div class="container grid komplett__grid" data-v-d1d1cddb><div class="komplett__text" data-v-d1d1cddb><h2 id="h7-heading" class="h2" data-v-d1d1cddb>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.komplettraeder-montiert-und-gewuchtet"))}</h2><p class="body-l komplett__lead" data-v-d1d1cddb>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.felge-und-reifen-kommen-zusammen"))}</p>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: href.value,
				class: "btn btn--light komplett__button"
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.komplettraeder-fuer-dein-fahrzeug-anzeig"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.komplettraeder-fuer-dein-fahrzeug-anzeig")), 1)];
				}),
				_: 1
			}, _parent));
			_push(`</div><figure class="komplett__stage" data-v-d1d1cddb>`);
			if (!wheelFailed.value) {
				_push(`<div class="komplett__wheel" data-v-d1d1cddb><span class="komplett__turn" data-v-d1d1cddb>`);
				if (photo.value) {
					_push(`<span class="komplett__photo" style="${(0, server_renderer_exports.ssrRenderStyle)(photo.value.style)}" data-v-d1d1cddb>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
						image: photo.value.image,
						alt: photo.value.alt,
						sizes: WHEEL_SIZES
					}, null, _parent));
					_push(`</span>`);
				} else _push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
					image: (0, vue_exports.unref)(komplettrad_illustration_default),
					alt: WHEEL_ALT,
					sizes: WHEEL_SIZES
				}, null, _parent));
				_push(`</span></div>`);
			} else {
				_push(`<div class="komplett__fallback" aria-hidden="true" data-v-d1d1cddb>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(WheelOutline_default, { size: "60%" }, null, _parent));
				_push(`</div>`);
			}
			_push(`<figcaption class="micro quiet komplett__caption" data-v-d1d1cddb>`);
			if (photo.value && !wheelFailed.value && __props.wheel?.href) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: __props.wheel.href,
				class: "komplett__caption-link"
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(photo.value.caption)}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(photo.value.caption), 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(photo.value && !wheelFailed.value ? photo.value.caption : "Illustration")}<!--]-->`);
			_push(`</figcaption></figure><div class="komplett__label" data-v-d1d1cddb>`);
			if (label.value) _push((0, server_renderer_exports.ssrRenderComponent)(TyreLabel_default, label.value, null, _parent));
			else _push(`<!---->`);
			_push(`</div></div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/KomplettradBand.vue
var _sfc_setup$6 = KomplettradBand_vue_vue_type_script_setup_true_lang_default.setup;
KomplettradBand_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/KomplettradBand.vue");
	return _sfc_setup$6 ? _sfc_setup$6(props, ctx) : void 0;
};
var KomplettradBand_default = /*#__PURE__*/ _plugin_vue_export_helper_default(KomplettradBand_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-d1d1cddb"]]);
//#endregion
//#region resources/js/Components/Home/PartnersSection.vue?vue&type=script&setup=true&lang.ts
var LON_MIN = 5.5;
var LAT_MAX = 55.3;
var VB_W = 600;
var VB_H = 800;
var PartnersSection_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "PartnersSection",
	__ssrInlineRender: true,
	props: { demo: { type: Boolean } },
	setup(__props) {
		/**
		* H9 · Montage in deiner Nähe (F10, behind the `partners` flag).
		*
		* A postcode field and a schematic map of Germany, drawn as one hairline — no tile server, no
		* third-party map, no request leaves the page. The partner search itself has no backend yet: the
		* field checks the postcode's shape, and a well-formed postcode meets the honest empty state
		* rather than an invented list. When the seeded data is demo data, the badge says so.
		*
		* Projection for the map: a fixed linear mapping of longitude 5.5–15.5° E to x 0–600 and latitude
		* 55.3–47.0° N to y 0–800, which is close enough to a plate carrée for a schematic outline.
		*/
		const tx = useShopText(startseite_default);
		const shared = useShared();
		const contact = (0, vue_exports.computed)(() => shared.value.contact);
		const telHref = (0, vue_exports.computed)(() => `tel:${(contact.value.phoneIntl ?? contact.value.phone ?? "").replace(/\s/g, "")}`);
		const uid = (0, vue_exports.useId)();
		const plz = (0, vue_exports.ref)("");
		const error = (0, vue_exports.ref)(null);
		const searched = (0, vue_exports.ref)(null);
		const empty = (0, vue_exports.computed)(() => plz.value.trim() === "");
		const BORDER = [
			[9.43, 54.79],
			[10, 54.5],
			[10.7, 54],
			[11.1, 54.1],
			[11.5, 53.95],
			[12.3, 54.3],
			[13.1, 54.55],
			[13.4, 54.65],
			[13.8, 54.2],
			[14.2, 53.9],
			[14.35, 53.3],
			[14.15, 52.85],
			[14.6, 52.6],
			[14.7, 52.1],
			[14.75, 51.6],
			[15, 51.15],
			[14.8, 50.87],
			[14.3, 51.05],
			[13.8, 50.7],
			[13, 50.45],
			[12.35, 50.2],
			[12.5, 49.9],
			[12.7, 49.55],
			[13.4, 49],
			[13.75, 48.55],
			[13.3, 48.3],
			[12.9, 47.95],
			[13, 47.6],
			[12.5, 47.65],
			[12, 47.6],
			[11.4, 47.5],
			[10.9, 47.4],
			[10.4, 47.3],
			[10.1, 47.45],
			[9.75, 47.55],
			[9.3, 47.65],
			[8.8, 47.7],
			[8.4, 47.6],
			[7.9, 47.55],
			[7.6, 47.6],
			[7.6, 48],
			[7.8, 48.6],
			[8.2, 48.95],
			[7.9, 49.05],
			[7.2, 49.1],
			[6.8, 49.2],
			[6.4, 49.45],
			[6.35, 49.85],
			[6.15, 50.2],
			[6, 50.5],
			[5.95, 50.8],
			[6, 51],
			[6.2, 51.4],
			[6.1, 51.75],
			[5.95, 51.85],
			[6.4, 52],
			[6.7, 52.1],
			[7.05, 52.35],
			[6.7, 52.55],
			[7.05, 52.8],
			[7.2, 53.25],
			[7, 53.5],
			[7.3, 53.7],
			[7.9, 53.75],
			[8.5, 53.55],
			[8.9, 53.85],
			[8.85, 54.3],
			[8.6, 54.55],
			[8.3, 54.9],
			[8.65, 55.05],
			[9, 54.85]
		];
		function project([lon, lat]) {
			const x = (lon - LON_MIN) / 10 * VB_W;
			const y = (LAT_MAX - lat) / 8.299999999999997 * VB_H;
			return `${x.toFixed(1)} ${y.toFixed(1)}`;
		}
		const border = `M ${BORDER.map(project).join(" L ")} Z`;
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h9",
				class: "partners",
				"data-section": "H9",
				"aria-labelledby": "h9-heading"
			}, _attrs))} data-v-12ab87f8><div class="container grid partners__grid" data-v-12ab87f8><div class="partners__main" data-v-12ab87f8><div class="partners__title" data-v-12ab87f8><h2 id="h9-heading" class="h2" data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.montage-in-deiner-naehe"))}</h2>`);
			if (__props.demo) _push(`<span class="badge" data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.beispieldaten"))}</span>`);
			else _push(`<!---->`);
			_push(`</div><form class="partners__form" novalidate data-v-12ab87f8><div class="partners__row" data-v-12ab87f8><div class="form-field partners__field" data-v-12ab87f8><label class="form-field__label"${(0, server_renderer_exports.ssrRenderAttr)("for", `${(0, vue_exports.unref)(uid)}-plz`)} data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.postleitzahl"))}</label><input${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(uid)}-plz`)}${(0, server_renderer_exports.ssrRenderAttr)("value", plz.value)} class="input num" type="text" inputmode="numeric" maxlength="5" autocomplete="postal-code"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", error.value ? "true" : void 0)}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", `${(0, vue_exports.unref)(uid)}-plz-error`)} data-v-12ab87f8></div><button class="btn btn--primary" type="submit"${(0, server_renderer_exports.ssrRenderAttr)("aria-disabled", empty.value ? "true" : void 0)} data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)(empty.value ? "Postleitzahl eingeben" : "Partner finden")}</button></div><p${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(uid)}-plz-error`)} class="form-field__error" data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)(error.value ?? "")}</p></form><div class="partners__result" data-v-12ab87f8>`);
			if (searched.value === null) _push(`<p class="body muted" data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.gib-deine-postleitzahl-ein"))}</p>`);
			else {
				_push(`<div class="empty partners__empty" role="status" data-v-12ab87f8><p class="empty__title" data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.noch-keine-partner-in-deiner"))}</p>`);
				if (contact.value.phone) _push(`<p class="empty__text" data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.ruf-uns-an-wir-finden"))} <a${(0, server_renderer_exports.ssrRenderAttr)("href", telHref.value)} class="num" data-v-12ab87f8>${(0, server_renderer_exports.ssrInterpolate)(contact.value.phone)}</a></p>`);
				else {
					_push(`<p class="empty__text" data-v-12ab87f8>`);
					_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), { href: (0, vue_exports.unref)(contactHref)({
						subject: `Montagepartner gesucht (PLZ ${searched.value})`,
						from: "/"
					}) }, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.schreib-uns"))}`);
							else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.schreib-uns")), 1)];
						}),
						_: 1
					}, _parent));
					_push(`, wir finden einen Weg. </p>`);
				}
				_push(`</div>`);
			}
			_push(`</div></div><div class="partners__map" data-v-12ab87f8><svg class="de-map"${(0, server_renderer_exports.ssrRenderAttr)("viewBox", `0 0 ${VB_W} ${VB_H}`)} role="img" aria-label="Schematische Karte von Deutschland" focusable="false" data-v-12ab87f8><path class="de-map__border"${(0, server_renderer_exports.ssrRenderAttr)("d", border)} data-v-12ab87f8></path></svg></div></div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/PartnersSection.vue
var _sfc_setup$5 = PartnersSection_vue_vue_type_script_setup_true_lang_default.setup;
PartnersSection_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/PartnersSection.vue");
	return _sfc_setup$5 ? _sfc_setup$5(props, ctx) : void 0;
};
var PartnersSection_default = /*#__PURE__*/ _plugin_vue_export_helper_default(PartnersSection_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-12ab87f8"]]);
//#endregion
//#region resources/js/Components/Home/PopularWheels.vue?vue&type=script&setup=true&lang.ts
var PopularWheels_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "PopularWheels",
	__ssrInlineRender: true,
	props: {
		popular: {},
		recentlyViewed: {},
		vehicle: {}
	},
	setup(__props) {
		/**
		* H5 · the shelf — „Meistgekaufte Felgen“, or before the first sale „Neu im Shop“ (the client's #5, the operator's
		* brief „THE 34“) — and H5b · Zuletzt angesehen.
		*
		* Up to eight real wheels under one heading the server chose from its data: what sold in the last 90 days, by paid
		* order lines, or the newest in the shop — never a bestseller claim without a sale behind it, never „beliebt“
		* (ACCURACY.md D7). With a vehicle chosen the cards are that car's answer, every tile carries its verdict and the
		* button the count. While fewer than four wheels are on sale the server sends no shelf (`popular` null): the section is
		* absent, not empty — only the recently viewed may still stand.
		*
		* Never a rating, never a "Details" button, never a price without its legal line — the tile itself guarantees that
		* (docs/phase0/ADDENDUM.md §D2).
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const buttonLabel = (0, vue_exports.computed)(() => {
			if (props.vehicle === null) return "Alle Felgen ansehen";
			const total = props.popular?.total ?? null;
			if (total === null) return "Passende Felgen anzeigen";
			return total === 1 ? "1 passende Felge anzeigen" : `${decimal(total, 0)} passende Felgen anzeigen`;
		});
		function keyOf(card) {
			return `${card.modelId}-${card.finishId}`;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h5",
				class: "popular",
				"data-section": "H5",
				"data-ranking": __props.popular?.ranking,
				"aria-labelledby": __props.popular ? "h5-heading" : "h5b-heading"
			}, _attrs))} data-v-8ece88f2><div class="container" data-v-8ece88f2>`);
			if (__props.popular) {
				_push(`<!--[--><h2 id="h5-heading" class="h2 popular__title" data-v-8ece88f2>${(0, server_renderer_exports.ssrInterpolate)(__props.popular.title)}</h2>`);
				if (__props.vehicle) _push(`<p class="body popular__for" data-v-8ece88f2>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.passend-fuer-fahrzeug", { fahrzeug: __props.vehicle.short }))}</p>`);
				else _push(`<!---->`);
				if (__props.popular.cards.length > 0) {
					_push(`<div class="tile-grid popular__grid" data-v-8ece88f2><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.popular.cards, (card) => {
						_push((0, server_renderer_exports.ssrRenderComponent)(ProductTile_default, {
							key: keyOf(card),
							card,
							vehicle: __props.vehicle,
							compare: ""
						}, null, _parent));
					});
					_push(`<!--]--></div>`);
				} else _push(`<div class="empty popular__none" data-v-8ece88f2><p class="empty__title" data-v-8ece88f2>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fuer-dein-fahrzeug-ist-hier"))}</p><p class="empty__text" data-v-8ece88f2>In der Felgenliste siehst du jede Felge, deren Freigabe für dein Fahrzeug bei uns hinterlegt ist.</p></div>`);
				_push(`<div class="popular__more" data-v-8ece88f2>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/felgen",
					class: "btn btn--secondary",
					prefetch: ""
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(buttonLabel.value)}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(buttonLabel.value), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div><!--]-->`);
			} else _push(`<!---->`);
			if (__props.recentlyViewed.length > 0) {
				_push(`<section id="h5b" class="${(0, server_renderer_exports.ssrRenderClass)([{ "recent--alone": !__props.popular }, "recent"])}" data-section="H5b" aria-labelledby="h5b-heading" data-v-8ece88f2><h2 id="h5b-heading" class="h2" data-v-8ece88f2>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zuletzt-angesehen"))}</h2><div class="tile-grid recent__grid" data-v-8ece88f2><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(__props.recentlyViewed, (card) => {
					_push((0, server_renderer_exports.ssrRenderComponent)(ProductTile_default, {
						key: keyOf(card),
						card,
						vehicle: __props.vehicle
					}, null, _parent));
				});
				_push(`<!--]--></div></section>`);
			} else _push(`<!---->`);
			_push(`</div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/PopularWheels.vue
var _sfc_setup$4 = PopularWheels_vue_vue_type_script_setup_true_lang_default.setup;
PopularWheels_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/PopularWheels.vue");
	return _sfc_setup$4 ? _sfc_setup$4(props, ctx) : void 0;
};
var PopularWheels_default = /*#__PURE__*/ _plugin_vue_export_helper_default(PopularWheels_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-8ece88f2"]]);
//#endregion
//#region resources/js/Components/Home/PromiseRow.vue?vue&type=script&setup=true&lang.ts
var PromiseRow_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "PromiseRow",
	__ssrInlineRender: true,
	props: { promises: {} },
	setup(__props) {
		/**
		* H3 · The promise row: four facts the shop stands behind, read in one glance. One hairline above,
		* no boxes, no cards, no numbers — the wording comes from the page's content block, so the client
		* confirms each line without a deployment (docs/design/sections/home.md §H3).
		*/
		const tx = useShopText(startseite_default);
		function iconOf(name) {
			return isIconName(name) ? name : "check";
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h3",
				class: "promises",
				"data-section": "H3",
				"aria-labelledby": "h3-heading"
			}, _attrs))} data-v-56326adc><h2 id="h3-heading" class="visually-hidden" data-v-56326adc>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.was-wir-zusagen"))}</h2><div class="container" data-v-56326adc><ul class="grid promises__list" data-v-56326adc><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(__props.promises, (promise) => {
				_push(`<li class="promise" data-v-56326adc><span class="promise__icon" data-v-56326adc>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: iconOf(promise.icon),
					size: 20
				}, null, _parent));
				_push(`</span><div class="promise__text" data-v-56326adc><p class="body promise__title" data-v-56326adc>${(0, server_renderer_exports.ssrInterpolate)(promise.title)}</p><p class="small muted" data-v-56326adc>${(0, server_renderer_exports.ssrInterpolate)(promise.text)}</p></div></li>`);
			});
			_push(`<!--]--></ul></div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/PromiseRow.vue
var _sfc_setup$3 = PromiseRow_vue_vue_type_script_setup_true_lang_default.setup;
PromiseRow_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/PromiseRow.vue");
	return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
var PromiseRow_default = /*#__PURE__*/ _plugin_vue_export_helper_default(PromiseRow_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-56326adc"]]);
//#endregion
//#region resources/js/Components/Home/RimCodeSection.vue?vue&type=script&setup=true&lang.ts
var RimCodeSection_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "RimCodeSection",
	__ssrInlineRender: true,
	props: { product: {} },
	setup(__props) {
		/**
		* H8 · *Was die Zahlen auf einer Felge bedeuten* — the desktop document's section (ACCURACY.md
		* §5, D9). It takes the calculator's place on the homepage: the heading and the lead here, the
		* values, the photograph, the cross-section, the sentence and the teaser to `/felgenrechner` in
		* `RimCode`. The page renders it only when the hero product has facts (`rimFactsOf`), and its
		* rhythm class arrives by attribute fallthrough like every other section's.
		*/
		const tx = useShopText(startseite_default);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h8",
				class: "rim-code",
				"data-section": "H8",
				"aria-labelledby": "h8-heading"
			}, _attrs))} data-v-57e0100b><div class="container" data-v-57e0100b><div class="grid" data-v-57e0100b><div class="rim-code__head" data-v-57e0100b><h2 id="h8-heading" class="h2" data-v-57e0100b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.was-die-zahlen-auf-einer"))}</h2><p class="body muted rim-code__lead" data-v-57e0100b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.waehle-einen-wert-das"))}</p></div></div>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(RimCode_default, {
				class: "rim-code__body",
				product: __props.product,
				layout: "desktop"
			}, null, _parent));
			_push(`</div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/RimCodeSection.vue
var _sfc_setup$2 = RimCodeSection_vue_vue_type_script_setup_true_lang_default.setup;
RimCodeSection_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/RimCodeSection.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var RimCodeSection_default = /*#__PURE__*/ _plugin_vue_export_helper_default(RimCodeSection_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-57e0100b"]]);
//#endregion
//#region resources/js/Components/Home/ServiceFaq.vue?vue&type=script&setup=true&lang.ts
var REFRESH_MS = 6e4;
var ServiceFaq_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "ServiceFaq",
	__ssrInlineRender: true,
	props: { faq: {} },
	setup(__props) {
		/**
		* H11 · Service und FAQ.
		*
		* A person to ask, with an honest "now" or "when": the status line is computed on the server in
		* Europe/Berlin and re-fetched once a minute after mount, so the text swaps and nothing else does.
		* The contact values come from the shared `contact` prop only — never typed here. The five
		* questions are the same rows the FAQ page shows, answered in place.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const shared = useShared();
		const contact = (0, vue_exports.computed)(() => shared.value.contact);
		const status = (0, vue_exports.computed)(() => shared.value.serviceStatus);
		const telHref = (0, vue_exports.computed)(() => `tel:${(contact.value.phoneIntl ?? contact.value.phone ?? "").replace(/\s/g, "")}`);
		const waHref = (0, vue_exports.computed)(() => `https://wa.me/${(contact.value.whatsapp ?? "").replace(/[^\d]/g, "")}`);
		const mailHref = contactHref({
			subject: "Frage zu einer Felge",
			from: "/"
		});
		const items = (0, vue_exports.computed)(() => props.faq.map((entry) => ({
			id: entry.id,
			title: entry.question,
			body: entry.answer
		})));
		let timer;
		(0, vue_exports.onMounted)(() => {
			timer = window.setInterval(() => {
				router.reload({
					only: ["serviceStatus"],
					showProgress: false,
					async: true
				});
			}, REFRESH_MS);
		});
		(0, vue_exports.onBeforeUnmount)(() => {
			if (timer !== void 0) window.clearInterval(timer);
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "h11",
				class: "service",
				"data-section": "H11",
				"aria-labelledby": "h11-heading"
			}, _attrs))} data-v-a7701d09><div class="container grid service__grid" data-v-a7701d09><div class="service__contact" data-v-a7701d09><h2 id="h11-heading" class="h2 service__title" data-v-a7701d09>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fragen-zu-einer-felge-wir"))}</h2><p class="${(0, server_renderer_exports.ssrRenderClass)([status.value.open ? "status--open" : "status--closed", "small status"])}" data-v-a7701d09>${(0, server_renderer_exports.ssrInterpolate)(status.value.label)}</p><ul class="contacts" data-v-a7701d09>`);
			if (contact.value.phone) {
				_push(`<li class="contacts__row" data-v-a7701d09>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "phone",
					size: 20
				}, null, _parent));
				_push(`<a${(0, server_renderer_exports.ssrRenderAttr)("href", telHref.value)} class="num contacts__link" data-v-a7701d09>${(0, server_renderer_exports.ssrInterpolate)(contact.value.phone)}</a></li>`);
			} else _push(`<!---->`);
			if (contact.value.whatsapp) _push(`<li class="contacts__row" data-v-a7701d09><span class="contacts__slot" aria-hidden="true" data-v-a7701d09></span><a${(0, server_renderer_exports.ssrRenderAttr)("href", waHref.value)} class="num contacts__link" rel="noopener" target="_blank" data-v-a7701d09>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.whatsapp-whatsapp", { whatsapp: contact.value.whatsapp }))}</a></li>`);
			else _push(`<!---->`);
			_push(`<li class="contacts__row" data-v-a7701d09>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "mail",
				size: 20
			}, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: (0, vue_exports.unref)(mailHref),
				class: "contacts__link"
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(contact.value.email)}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(contact.value.email), 1)];
				}),
				_: 1
			}, _parent));
			_push(`</li><li class="contacts__row" data-v-a7701d09>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "clock",
				size: 20,
				class: "contacts__fact"
			}, null, _parent));
			_push(`<span class="num" data-v-a7701d09>${(0, server_renderer_exports.ssrInterpolate)(contact.value.hours)}</span></li></ul></div><div class="service__faq" data-v-a7701d09>`);
			if (items.value.length > 0) _push((0, server_renderer_exports.ssrRenderComponent)(Accordion_default, {
				items: items.value,
				level: 3
			}, {
				body: (0, vue_exports.withCtx)(({ item }, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<!--[-->`);
						(0, server_renderer_exports.ssrRenderList)((0, vue_exports.unref)(paragraphs)(item.body), (paragraph, p) => {
							_push(`<p class="service__para" data-v-a7701d09${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(paragraph)}</p>`);
						});
						_push(`<!--]-->`);
					} else return [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)((0, vue_exports.unref)(paragraphs)(item.body), (paragraph, p) => {
						return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
							key: p,
							class: "service__para"
						}, (0, vue_exports.toDisplayString)(paragraph), 1);
					}), 128))];
				}),
				_: 1
			}, _parent));
			else _push(`<p class="body muted" data-v-a7701d09>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.die-haeufigsten-fragen-beantworten-wir"))}</p>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: "/faq",
				class: "link service__all",
				prefetch: ""
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.alle-fragen-ansehen"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.alle-fragen-ansehen")), 1)];
				}),
				_: 1
			}, _parent));
			_push(`</div></div></section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/ServiceFaq.vue
var _sfc_setup$1 = ServiceFaq_vue_vue_type_script_setup_true_lang_default.setup;
ServiceFaq_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/ServiceFaq.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var ServiceFaq_default = /*#__PURE__*/ _plugin_vue_export_helper_default(ServiceFaq_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-a7701d09"]]);
//#endregion
//#region resources/js/Pages/Startseite/Desktop.vue?vue&type=script&setup=true&lang.ts
var Desktop_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	__name: "Desktop",
	__ssrInlineRender: true,
	props: {
		hero: {},
		stats: {},
		photoWheel: {},
		selector: {},
		fitmentCount: {},
		promises: {},
		popular: {},
		shopEmpty: { type: Boolean },
		recentlyViewed: {},
		sizes: {},
		brands: {},
		komplettrad: {},
		calculator: {},
		partners: {},
		guides: {},
		faq: {},
		demo: { type: Boolean }
	},
	setup(__props) {
		/**
		* The homepage, desktop document (docs/design/sections/home.md).
		*
		* Every section either moves the visitor to a vehicle, shows evidence that the answer is real, or
		* gets out of the way. The hero (H2) and the promise row (H3) are fixed; from H4 on, the background
		* and the section padding are assigned by position over the sections actually rendered — band and
		* surface alternate over the light sections, `.section` and `.section--tight` over all of them —
		* so two neighbours never share a tone or a padding, whichever sections the data switches off.
		*
		* Everything on the page is data from the props; nothing is typed into a template.
		*/
		const props = __props;
		const shared = useShared();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle);
		const showPromises = (0, vue_exports.computed)(() => props.promises.length > 0);
		const showPopular = (0, vue_exports.computed)(() => props.popular !== null || props.recentlyViewed.length > 0);
		const showFindFast = (0, vue_exports.computed)(() => props.sizes.some((s) => s.count > 0) || props.brands.length > 0);
		const showRimCode = (0, vue_exports.computed)(() => rimFactsOf(props.photoWheel) !== null);
		const showPartners = (0, vue_exports.computed)(() => props.partners.enabled);
		const showGuides = (0, vue_exports.computed)(() => props.guides.length > 0);
		const rhythm = (0, vue_exports.computed)(() => {
			const order = ["h4"];
			if (showPopular.value) order.push("h5");
			if (showFindFast.value) order.push("h6");
			order.push("h7");
			if (showRimCode.value) order.push("h8");
			if (showPartners.value) order.push("h9");
			if (showGuides.value) order.push("h10");
			order.push("h11");
			const out = {};
			let light = 0;
			order.forEach((key, i) => {
				const density = i % 2 === 0 ? "section" : "section--tight";
				if (key === "h7") {
					out[key] = density;
					return;
				}
				out[key] = light % 2 === 0 ? `band ${density}` : density;
				light++;
			});
			return out;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(TITLE) }, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<meta name="description"${(0, server_renderer_exports.ssrRenderAttr)("content", (0, vue_exports.unref)(DESCRIPTION))} head-key="description"${_scopeId}>`);
					else return [(0, vue_exports.createVNode)("meta", {
						name: "description",
						content: (0, vue_exports.unref)(DESCRIPTION),
						"head-key": "description"
					}, null, 8, ["content"])];
				}),
				_: 1
			}, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(HomeHero_default, {
				hero: __props.hero,
				selector: __props.selector
			}, null, _parent));
			if (showPromises.value) _push((0, server_renderer_exports.ssrRenderComponent)(PromiseRow_default, { promises: __props.promises }, null, _parent));
			else _push(`<!---->`);
			_push((0, server_renderer_exports.ssrRenderComponent)(GutachtenStory_default, {
				class: rhythm.value.h4,
				stats: __props.stats
			}, null, _parent));
			if (showPopular.value) _push((0, server_renderer_exports.ssrRenderComponent)(PopularWheels_default, {
				class: rhythm.value.h5,
				popular: __props.popular,
				"recently-viewed": __props.recentlyViewed,
				vehicle: vehicle.value
			}, null, _parent));
			else _push(`<!---->`);
			if (showFindFast.value) _push((0, server_renderer_exports.ssrRenderComponent)(FindFast_default, {
				class: rhythm.value.h6,
				sizes: __props.sizes,
				brands: __props.brands,
				vehicle: vehicle.value
			}, null, _parent));
			else _push(`<!---->`);
			_push((0, server_renderer_exports.ssrRenderComponent)(KomplettradBand_default, {
				class: rhythm.value.h7,
				tyre: __props.komplettrad.tyre,
				vehicle: vehicle.value,
				wheel: __props.komplettrad.wheel ?? null
			}, null, _parent));
			if (showRimCode.value) _push((0, server_renderer_exports.ssrRenderComponent)(RimCodeSection_default, {
				class: rhythm.value.h8,
				product: __props.photoWheel
			}, null, _parent));
			else _push(`<!---->`);
			if (showPartners.value) _push((0, server_renderer_exports.ssrRenderComponent)(PartnersSection_default, {
				class: rhythm.value.h9,
				demo: __props.partners.demo
			}, null, _parent));
			else _push(`<!---->`);
			if (showGuides.value) _push((0, server_renderer_exports.ssrRenderComponent)(GuidesSection_default, {
				class: rhythm.value.h10,
				guides: __props.guides
			}, null, _parent));
			else _push(`<!---->`);
			_push((0, server_renderer_exports.ssrRenderComponent)(ServiceFaq_default, {
				class: rhythm.value.h11,
				faq: __props.faq
			}, null, _parent));
			_push(`<!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Startseite/Desktop.vue
var _sfc_setup = Desktop_vue_vue_type_script_setup_true_lang_default.setup;
Desktop_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Startseite/Desktop.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Desktop_default = Desktop_vue_vue_type_script_setup_true_lang_default;
//#endregion
export { Desktop_default as default };
