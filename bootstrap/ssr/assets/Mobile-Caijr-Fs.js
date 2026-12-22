import { n as ListRow_default } from "./Toast-BSmTx4Gz.js";
import { C as useShared, l as contactHref, o as WheelOutline_default } from "./useShopFeedback-BhAW00fy.js";
import { a as link_default, d as vue_exports, i as head_default, o as useForm, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { i as isIconName, t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { i as modelle, n as decimal, o as passendeAnzeigen, r as felgen, t as anzahl } from "./format-6R0uUMt3.js";
import { t as Picture_default } from "./Picture-BPIkDQNa.js";
import { t as TyreLabel_default } from "./TyreLabel-Clkw8grh.js";
import { t as VerdictBadge_default } from "./VerdictBadge-DN_QDpGr.js";
import { t as VehicleSelector_default } from "./VehicleSelector-Dn1cWNfw.js";
import { t as startseite_default } from "./startseite-BEuwcmSG.js";
import { n as Accordion_default, t as SpecCallout_default } from "./SpecCallout-CbdH6ivk.js";
import { t as ProductTile_default } from "./ProductTile-CYVaTkNa.js";
import { t as MobileLayout_default } from "./MobileLayout-DVTcva5i.js";
import { C as ZERO_LABEL, E as BrandWall_default, S as HeroHelp_default, T as useRowMarker, _ as companionScene, a as bandWheelAlt, b as heroScene, c as komplettrad_illustration_default, g as PHONE_PAIR_LAYOUT, h as PHONE_LAYOUT, i as rimFactsOf, m as PHONE_COMPANION, n as TITLE, o as bandWheelCaption, p as HERO_SIZES_PHONE, r as RimCode_default, s as bandWheelStyle, t as DESCRIPTION, v as companionStyle, w as zeroSentence, x as rollStyle, y as frameStyle } from "./meta-BcYRz57g.js";
//#region resources/js/Components/Mobile/Home/GutachtenStory.vue?vue&type=script&setup=true&lang.ts
var GutachtenStory_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "GutachtenStory",
	__ssrInlineRender: true,
	props: { stats: { default: null } },
	setup(__props) {
		/**
		* The Gutachten story on a phone (H4, signature moment 2 "Textmarker"), static: three blocks,
		* each with its own crop of the example document in that step's state — the type columns
		* marked, then the whole row, then the row with its tyre sizes and the verdict stamp. Nothing
		* scrolls, nothing animates; the marker is already on the paper.
		*
		* The document is fictional (a made-up test centre, made-up approval numbers) and says so. It
		* is the one place on the site where an Auflage may appear as a code, because that is what a
		* Gutachten looks like — the steps beside it write the answer out in sentences (R-15).
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const facts = (0, vue_exports.computed)(() => {
			const s = props.stats;
			if (s === null || s.gutachten <= 0 || s.variants <= 0 || s.wheels <= 0) return null;
			return `${anzahl(s.gutachten, "Gutachten", "Gutachten")} · ${anzahl(s.variants, "Fahrzeugvariante", "Fahrzeugvarianten")} · ${anzahl(s.wheels, "Felgenmodell", "Felgenmodelle")} mit Gutachten`;
		});
		const rows = [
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
		].slice(2, 5).map((row) => ({
			...row,
			tyre: row.tyres.split(",")[0]?.trim() ?? row.tyres
		}));
		const STEPS = [
			{
				n: 1,
				title: "Fahrzeug eindeutig erkennen",
				text: "Aus Marke, Modell und Variante – oder aus HSN und TSN – bestimmen wir die Typgenehmigung deines Fahrzeugs. Gehören zu einer Schlüsselnummer mehrere Fahrzeuge, fragen wir nach, statt zu raten.",
				strokes: [1],
				stamp: false
			},
			{
				n: 2,
				title: "Gutachten abgleichen",
				text: "Wir suchen die Zeile, in der genau dein Fahrzeug steht – mit der Felgengröße, der Einpresstiefe und den Reifengrößen, die dort freigegeben sind.",
				strokes: [2, 3],
				stamp: false
			},
			{
				n: 3,
				title: "Klare Antwort",
				text: "Du bekommst eine von vier Antworten: freigegeben, mit Auflagen, nicht freigegeben oder noch nicht bestätigt. Nennt das Gutachten Auflagen, schreiben wir sie aus:",
				strokes: [
					1,
					2,
					3
				],
				stamp: true
			}
		];
		const STROKES = {
			1: "M 234 13 C 340 11.5 510 16 648 14",
			2: "M -6 14.5 C 250 12.5 700 16.5 1008 13.5",
			3: "M 634 13 C 760 15 900 11.5 1008 14"
		};
		const markedRow = (0, vue_exports.ref)(null);
		const markerStyle = useRowMarker(markedRow, {
			top: 56,
			height: 28
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "story" }, _attrs))} data-v-06f95acf>`);
			if (facts.value) _push(`<p class="body num muted story__facts" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(facts.value)}</p>`);
			else _push(`<!---->`);
			_push(`<ol class="story__steps" data-v-06f95acf><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(STEPS, (step) => {
				_push(`<li class="story__step" data-v-06f95acf><h3 class="h3 story__title" data-v-06f95acf><span class="story__n num" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(step.n)}</span> ${(0, server_renderer_exports.ssrInterpolate)(step.title)}</h3><div class="doc doc--crop" role="img" aria-label="Beispiel eines Gutachten-Auszugs; die Zeile eines Beispielfahrzeugs ist markiert" data-v-06f95acf><div class="doc__head" data-v-06f95acf><span class="doc__title" data-v-06f95acf>Teilegutachten Nr. 12-3456 (Beispiel)</span><span class="doc__page" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.seite-4-von-12"))}</span></div><p class="doc__issuer" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.technischer-dienst-musterstadt-auszug"))}</p><div class="doc__table-wrap" data-v-06f95acf><table class="doc__table" data-v-06f95acf><thead data-v-06f95acf><tr data-v-06f95acf><th class="doc__c1" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.hersteller"))}</th><th class="doc__c2" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.typ"))}</th><th class="doc__c3" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.genehmigungsnr"))}</th><th class="doc__c4" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.reifengroessen"))}</th><th class="doc__c5" data-v-06f95acf>Auflagen</th></tr></thead><tbody data-v-06f95acf><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)((0, vue_exports.unref)(rows), (row, r) => {
					_push(`<tr data-v-06f95acf><td data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(row.maker)}</td><td data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(row.type)}</td><td data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(row.approval)}</td><td data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(row.tyre)}</td><td data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(row.conditions)}</td></tr>`);
				});
				_push(`<!--]--></tbody></table><svg class="marker" style="${(0, server_renderer_exports.ssrRenderStyle)((0, vue_exports.unref)(markerStyle))}" viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true" focusable="false" data-v-06f95acf><defs data-v-06f95acf><linearGradient${(0, server_renderer_exports.ssrRenderAttr)("id", `marker-ink-${step.n}`)} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0" data-v-06f95acf><stop offset="0%" class="marker__stop marker__stop--a" data-v-06f95acf></stop><stop offset="45%" class="marker__stop marker__stop--b" data-v-06f95acf></stop><stop offset="100%" class="marker__stop marker__stop--c" data-v-06f95acf></stop></linearGradient></defs><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(step.strokes, (n) => {
					_push(`<!--[--><path${(0, server_renderer_exports.ssrRenderAttr)("d", STROKES[n])} class="marker__stroke"${(0, server_renderer_exports.ssrRenderAttr)("stroke", `url(#marker-ink-${step.n})`)} data-v-06f95acf></path><path${(0, server_renderer_exports.ssrRenderAttr)("d", STROKES[n])} class="marker__stroke marker__stroke--echo"${(0, server_renderer_exports.ssrRenderAttr)("stroke", `url(#marker-ink-${step.n})`)} transform="translate(0 1)" data-v-06f95acf></path><!--]-->`);
				});
				_push(`<!--]--></svg>`);
				if (step.stamp) {
					_push(`<span class="doc__stamp" data-v-06f95acf>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(VerdictBadge_default, {
						status: "PERMITTED",
						size: "lg"
					}, null, _parent));
					_push(`</span>`);
				} else _push(`<!---->`);
				_push(`</div><p class="micro quiet doc__caption" data-v-06f95acf>Gutachten-Auszug (Beispiel)</p></div><p class="body muted story__text" data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)(step.text)}</p>`);
				if (step.stamp) {
					_push(`<div class="story__example" data-v-06f95acf>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(VerdictBadge_default, { status: "CONDITIONAL" }, null, _parent));
					_push(`<ul class="story__conditions small" data-v-06f95acf><li data-v-06f95acf>Die Verwendung ist nur mit Reifen der Größe 225/40 R18 zulässig.</li><li data-v-06f95acf>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.die-aenderung-ist-in-die"))}</li></ul></div>`);
				} else _push(`<!---->`);
				_push(`</li>`);
			});
			_push(`<!--]--></ol></div>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Mobile/Home/GutachtenStory.vue
var _sfc_setup$5 = GutachtenStory_vue_vue_type_script_setup_true_lang_default.setup;
GutachtenStory_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Mobile/Home/GutachtenStory.vue");
	return _sfc_setup$5 ? _sfc_setup$5(props, ctx) : void 0;
};
var GutachtenStory_default = /*#__PURE__*/ _plugin_vue_export_helper_default(GutachtenStory_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-06f95acf"]]);
//#endregion
//#region resources/js/Components/Mobile/Home/HeroFrame.vue?vue&type=script&setup=true&lang.ts
var CAPTION = "Abbildung zeigt das Design; Werte der gezeigten Ausführung.";
var SYMBOLIC = "Symbolbild – Werte einer Beispielkonfiguration";
var DEMO = "Demodaten – Beispielsortiment; Preise und Bestände sind Beispielwerte.";
var HeroFrame_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "HeroFrame",
	__ssrInlineRender: true,
	props: { heroPhoto: { default: null } },
	setup(__props) {
		/**
		* The hero frame on a phone: the same photograph and the same anchors as the desktop stage
		* (`calloutSlots.ts`, docs/phase0/ACCURACY.md §4) — the product's shadowless `bare` cut-out on one
		* CSS contact shadow in a pool of studio light, and two leaders: the Lochkreis, a dashed circle
		* through the bolt-hole centres, and the KBA number at the stamp (only when the photographed stamp
		* is this configuration's number). Under the frame: the spec line, the caption naming the product (no price and
		* no link, the client's #4), the line saying what the picture shows, and the Demodaten line.
		*
		* The photograph is the brand's (`heroPhoto`, chosen in Inhalte; PROTECTED.md P1) and stands whatever the catalogue holds,
		* with its leaders, spec line and caption: the wheel's own values as its document states them for the stamped size
		* (`heroPhoto.facts`) — no product query, so they stand with the shop empty too (the client's #4). Only where the release
		* shipped without the photograph is the outline drawn — with no brand, no model, no price, no link and no leader.
		*
		* The frame stands at the foot of the first screen — its top between 838 and 861 px on a 390 × 844 phone, and well
		* inside on a taller one — so neither wheel is lazy (the image rule of 14.10.2026, D-219) and neither is preloaded:
		* both are `soon`, asked for at once at low priority. The page's first paint needs the document alone; measured on a
		* throttled phone (Slow 4G, CPU × 4, seven interleaved loads) FCP and LCP stand where they stood with the wheels lazy
		* (1,94 s / 3,39 s against 1,96 s / 3,12 s) and the wheel is there 1,9 s sooner. Until then they were `late`, lazy
		* and last (the operator's brief of 05.10.2026, §5), on the measurement that put the frame's top at 861 px.
		* Once, on load, the wheel rolls in and the leaders draw after it; the resting frame is the default,
		* so without JavaScript and under reduced motion everything simply stands there.
		*/
		const props = __props;
		const page = usePage();
		const source = (0, vue_exports.computed)(() => props.heroPhoto ?? null);
		const facts = (0, vue_exports.computed)(() => props.heroPhoto?.facts ?? null);
		const layout = (0, vue_exports.computed)(() => source.value?.companion?.imageManifest ? PHONE_PAIR_LAYOUT : PHONE_LAYOUT);
		const scene = (0, vue_exports.computed)(() => heroScene(source.value, layout.value, facts.value));
		const failed = (0, vue_exports.ref)(false);
		const photo = (0, vue_exports.computed)(() => failed.value ? null : scene.value.picture);
		const pairFailed = (0, vue_exports.ref)(false);
		const pair = (0, vue_exports.computed)(() => photo.value === null || pairFailed.value ? null : companionScene(source.value, scene.value, layout.value, PHONE_COMPANION));
		const pairStyle = (0, vue_exports.computed)(() => pair.value === null ? {} : companionStyle(pair.value));
		const pairAlt = (0, vue_exports.computed)(() => source.value?.companion && source.value.brand ? `${source.value.brand} ${source.value.name} in ${source.value.companion.finish}, Ansicht von vorn` : "");
		const finishes = (0, vue_exports.computed)(() => source.value === null ? "" : pair.value !== null && source.value.companion ? `${source.value.finish} und ${source.value.companion.finish}` : source.value.finish);
		const callouts = (0, vue_exports.computed)(() => photo.value === null ? [] : scene.value.callouts);
		const kba = (0, vue_exports.computed)(() => callouts.value.find((c) => c.key === "kba") ?? null);
		const named = (0, vue_exports.computed)(() => facts.value !== null && photo.value !== null && source.value !== null && source.value.brand !== "");
		const alt = (0, vue_exports.computed)(() => source.value === null || !source.value.brand ? "Felge, Ansicht von vorn" : `${source.value.brand} ${source.value.name} in ${source.value.finish}, Ansicht von vorn`);
		const frameVars = (0, vue_exports.computed)(() => ({
			...frameStyle(layout.value),
			"--callout-delay": scene.value.roll === null ? "0ms" : pair.value === null ? "var(--d-roll)" : `calc(var(--d-roll) + 160ms)`
		}));
		const pictureStyle = (0, vue_exports.computed)(() => rollStyle(scene.value));
		const root = (0, vue_exports.ref)(null);
		(0, vue_exports.onMounted)(() => {
			const img = root.value?.querySelector("img") ?? null;
			if (img !== null && img.complete && img.getAttribute("src") !== null && img.naturalWidth === 0) failed.value = true;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				ref_key: "root",
				ref: root,
				class: "hero-mobile",
				"data-hero": facts.value ? "values" : "photo"
			}, _attrs))} data-v-ea28bc11><div class="frame hero-frame" style="${(0, server_renderer_exports.ssrRenderStyle)(frameVars.value)}" data-v-ea28bc11><span class="hero-studio" aria-hidden="true" data-v-ea28bc11></span>`);
			if (pair.value) {
				_push(`<span class="${(0, server_renderer_exports.ssrRenderClass)([{ "hero-frame__pair--rolling": pair.value.roll !== null }, "hero-frame__pair"])}" style="${(0, server_renderer_exports.ssrRenderStyle)(pairStyle.value)}" data-v-ea28bc11>`);
				if (pair.value.shadow) _push(`<span class="hero-contact" aria-hidden="true" data-v-ea28bc11></span>`);
				else _push(`<!---->`);
				_push(`<span class="hero-frame__spin" data-v-ea28bc11>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
					image: pair.value.picture,
					alt: pairAlt.value,
					sizes: (0, vue_exports.unref)(HERO_SIZES_PHONE),
					soon: ""
				}, null, _parent));
				_push(`</span></span>`);
			} else _push(`<!---->`);
			if (photo.value) {
				_push(`<span class="${(0, server_renderer_exports.ssrRenderClass)([{ "hero-frame__roll--rolling": scene.value.roll !== null }, "hero-frame__roll"])}" style="${(0, server_renderer_exports.ssrRenderStyle)(pictureStyle.value)}" data-v-ea28bc11>`);
				if (scene.value.shadow) _push(`<span class="hero-contact" aria-hidden="true" data-v-ea28bc11></span>`);
				else _push(`<!---->`);
				_push(`<span class="hero-frame__spin" data-v-ea28bc11>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
					image: photo.value,
					alt: alt.value,
					sizes: (0, vue_exports.unref)(HERO_SIZES_PHONE),
					soon: ""
				}, null, _parent));
				_push(`</span></span>`);
			} else {
				_push(`<span class="hero-frame__outline" aria-hidden="true" data-v-ea28bc11>`);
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
			_push(`<!--]--></div>`);
			if (facts.value) {
				_push(`<!--[--><p class="small num muted hero-mobile__spec" translate="no" data-v-ea28bc11>${(0, server_renderer_exports.ssrInterpolate)(facts.value.specLine)}`);
				if (kba.value) _push(`<span class="visually-hidden" data-v-ea28bc11> · ${(0, server_renderer_exports.ssrInterpolate)(kba.value.label)} ${(0, server_renderer_exports.ssrInterpolate)(kba.value.value)}</span>`);
				else _push(`<!---->`);
				_push(`</p>`);
				if (named.value) _push(`<p class="hero-mobile__caption" data-v-ea28bc11><span class="small hero-mobile__name" translate="no" data-v-ea28bc11>${(0, server_renderer_exports.ssrInterpolate)(source.value?.brand)} ${(0, server_renderer_exports.ssrInterpolate)(source.value?.name)} · ${(0, server_renderer_exports.ssrInterpolate)(finishes.value)}</span></p>`);
				else _push(`<!---->`);
				if (photo.value) _push(`<p class="micro quiet hero-mobile__shown" data-v-ea28bc11>${(0, server_renderer_exports.ssrInterpolate)(CAPTION)}</p>`);
				else _push(`<p class="micro quiet hero-mobile__symbolic" data-v-ea28bc11>${(0, server_renderer_exports.ssrInterpolate)(SYMBOLIC)}</p>`);
				_push(`<!--]-->`);
			} else _push(`<!---->`);
			if ((0, vue_exports.unref)(page).props.demo) _push(`<p class="micro quiet demo-note" data-v-ea28bc11>${(0, server_renderer_exports.ssrInterpolate)(DEMO)}</p>`);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Mobile/Home/HeroFrame.vue
var _sfc_setup$4 = HeroFrame_vue_vue_type_script_setup_true_lang_default.setup;
HeroFrame_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Mobile/Home/HeroFrame.vue");
	return _sfc_setup$4 ? _sfc_setup$4(props, ctx) : void 0;
};
var HeroFrame_default = /*#__PURE__*/ _plugin_vue_export_helper_default(HeroFrame_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-ea28bc11"]]);
//#endregion
//#region resources/js/Components/Mobile/Home/KomplettradWheel.vue?vue&type=script&setup=true&lang.ts
var KomplettradWheel_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "KomplettradWheel",
	__ssrInlineRender: true,
	props: { wheel: { default: null } },
	setup(__props) {
		/**
		* The wheel in the dark band (H7, signature moment 3) on a phone: a 240 px illustration of a
		* complete wheel, centred and labelled "Illustration", that turns with the scroll — a scroll-driven
		* animation where the browser has one, and simply a still wheel everywhere else. There is no scroll
		* listener, ever. Under reduced motion it stands at 0°. The picture is square and centred, so the
		* turn never changes the layout box.
		*
		* The wheel is a real product where one is photographed (the client's #9): the hero's wheel in its other finish, from
		* the client's own cut-out, captioned „Felge im Bild: …“ (lib/bandWheel). Without one it is the illustration, generated
		* and never photographed (docs/phase0/ACCURACY.md §3.1): the parametric rim with a parametric tyre, rendered by
		* scripts/3d/render-komplettrad.mjs — no brand, no size claimed. The alt text says what the picture is.
		*/
		const props = __props;
		const photo = (0, vue_exports.computed)(() => props.wheel === null ? null : {
			image: props.wheel.image,
			alt: bandWheelAlt(props.wheel),
			caption: bandWheelCaption(props.wheel),
			style: bandWheelStyle(props.wheel)
		});
		const failed = (0, vue_exports.ref)(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<figure${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "komplett-figure" }, _attrs))} data-v-2135e487><div class="komplett-wheel" data-v-2135e487>`);
			if (!failed.value) {
				_push(`<span class="komplett-wheel__turn" data-v-2135e487>`);
				if (photo.value) {
					_push(`<span class="komplett-wheel__photo" style="${(0, server_renderer_exports.ssrRenderStyle)(photo.value.style)}" data-v-2135e487>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
						image: photo.value.image,
						alt: photo.value.alt,
						sizes: "280px"
					}, null, _parent));
					_push(`</span>`);
				} else _push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
					image: (0, vue_exports.unref)(komplettrad_illustration_default),
					alt: "Illustration eines Komplettrads aus Felge und Reifen, Ansicht von vorn",
					sizes: "240px"
				}, null, _parent));
				_push(`</span>`);
			} else {
				_push(`<span class="komplett-wheel__fallback" aria-hidden="true" data-v-2135e487>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(WheelOutline_default, { size: "60%" }, null, _parent));
				_push(`</span>`);
			}
			_push(`</div><figcaption class="micro quiet komplett-figure__label" data-v-2135e487>`);
			if (photo.value && !failed.value && __props.wheel?.href) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: __props.wheel.href,
				class: "komplett-figure__link"
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(photo.value.caption)}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(photo.value.caption), 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(photo.value && !failed.value ? photo.value.caption : "Illustration")}<!--]-->`);
			_push(`</figcaption></figure>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Mobile/Home/KomplettradWheel.vue
var _sfc_setup$3 = KomplettradWheel_vue_vue_type_script_setup_true_lang_default.setup;
KomplettradWheel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Mobile/Home/KomplettradWheel.vue");
	return _sfc_setup$3 ? _sfc_setup$3(props, ctx) : void 0;
};
var KomplettradWheel_default = /*#__PURE__*/ _plugin_vue_export_helper_default(KomplettradWheel_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-2135e487"]]);
//#endregion
//#region resources/js/Components/Mobile/Home/VehiclePanel.vue?vue&type=script&setup=true&lang.ts
var VehiclePanel_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "VehiclePanel",
	__ssrInlineRender: true,
	props: {
		selector: {},
		total: { default: null },
		shopEmpty: {
			type: Boolean,
			default: false
		},
		garage: { default: () => [] }
	},
	setup(__props) {
		/**
		* The selector panel of the phone homepage (H2).
		*
		* Without a vehicle: the shop's one vehicle selector (`VehicleSelector`) — the client's list „Storefront 2.1“, #15:
		* „make the car selection tool in the homepage the same as the one on /felgen-suchen“ (D-531). Marke › Modell › Form ›
		* Typ › Name, the search, the key numbers and the scan with the phone's camera; as tabs in a panel of fixed height, the
		* list scrolling inside, so the homepage under it never jumps with a drill step. A car chosen comes back here.
		*
		* With a vehicle: the panel names it, says how many wheels carry a Gutachten for it (F1) and offers the listing.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const shared = useShared();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle);
		const totalLabel = (0, vue_exports.computed)(() => props.total === null ? null : decimal(props.total, 0));
		const choice = useForm({ fahrzeug: 0 });
		return (_ctx, _push, _parent, _attrs) => {
			if (vehicle.value) {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "vpanel vpanel--vehicle" }, _attrs))} data-v-aca14f50><span class="label" data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.dein-fahrzeug"))}</span><p class="h3" data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.label)}</p><p class="small num muted" data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.approval ?? `${vehicle.value.keyNumbers} · ${vehicle.value.buildWindow}`)}</p>`);
				if (__props.total === 0) _push(`<p class="small vpanel__count" data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(zeroSentence)(__props.shopEmpty))}</p>`);
				else if (totalLabel.value !== null) _push(`<p class="small num vpanel__count" data-v-aca14f50><strong data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)(totalLabel.value)}</strong> ${(0, server_renderer_exports.ssrInterpolate)(__props.total === 1 ? "Felge" : "Felgen")} mit Gutachten für ${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.label)}</p>`);
				else _push(`<!---->`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/felgen",
					class: "btn btn--primary btn--lg btn--block vpanel__go",
					"data-primary": "",
					prefetch: ""
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(__props.total === 0 ? (0, vue_exports.unref)(ZERO_LABEL) : __props.total !== null ? (0, vue_exports.unref)(passendeAnzeigen)(__props.total) : "Passende Felgen anzeigen")}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.total === 0 ? (0, vue_exports.unref)(ZERO_LABEL) : __props.total !== null ? (0, vue_exports.unref)(passendeAnzeigen)(__props.total) : "Passende Felgen anzeigen"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<div class="vpanel__links" data-v-aca14f50>`);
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
				_push(`<button class="link" type="button" data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fahrzeug-entfernen"))}</button></div></div>`);
			} else {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "vpanel vpanel--pick" }, _attrs))} data-v-aca14f50>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(VehicleSelector_default, {
					class: "vpanel__selector",
					layout: "tabs",
					makes: __props.selector.makes,
					models: __props.selector.models ?? [],
					variants: __props.selector.variants ?? [],
					"selected-make": __props.selector.selectedMake ?? null,
					"selected-model": __props.selector.selectedModel ?? null,
					"base-path": "/",
					"return-to": "/",
					"reload-only": ["selector"],
					"heading-level": 2
				}, null, _parent));
				if (__props.garage.length) {
					_push(`<div class="vpanel__garage" data-v-aca14f50><span class="label" data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zuletzt-gewaehlt"))}</span><div class="chip-row" data-v-aca14f50><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.garage, (entry) => {
						_push(`<button class="chip m-press" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(choice).processing) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-label", entry.range ? `${entry.label} · ${entry.range}` : entry.label)} data-v-aca14f50>${(0, server_renderer_exports.ssrInterpolate)(entry.short)}`);
						if (entry.range) _push(`<span class="vpanel__chip-range num" data-v-aca14f50> · ${(0, server_renderer_exports.ssrInterpolate)(entry.range)}</span>`);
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
//#region resources/js/Components/Mobile/Home/VehiclePanel.vue
var _sfc_setup$2 = VehiclePanel_vue_vue_type_script_setup_true_lang_default.setup;
VehiclePanel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Mobile/Home/VehiclePanel.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var VehiclePanel_default = /*#__PURE__*/ _plugin_vue_export_helper_default(VehiclePanel_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-aca14f50"]]);
//#endregion
//#region resources/js/Components/Mobile/Shelf.vue?vue&type=script&setup=true&lang.ts
var Shelf_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "Shelf",
	__ssrInlineRender: true,
	props: {
		title: {},
		href: { default: void 0 },
		linkLabel: { default: "Alle ansehen" },
		headingLevel: { default: 2 },
		width: { default: void 0 },
		listLabel: { default: void 0 },
		bare: {
			type: Boolean,
			default: false
		},
		hideHead: {
			type: Boolean,
			default: false
		},
		focusable: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		/**
		* A horizontal shelf: a row header with "Alle ansehen", then tiles that snap as they scroll,
		* 2.2 of them visible so the cut-off third says "there is more" without a hint. The track bleeds
		* to the viewport edges and its scroll padding equals the page margin, so a snapped tile sits
		* exactly on the page grid.
		*/
		const props = __props;
		const uid = (0, vue_exports.useId)();
		const style = (0, vue_exports.computed)(() => props.width ? { "--shelf-w": props.width } : void 0);
		return (_ctx, _push, _parent, _attrs) => {
			(0, server_renderer_exports.ssrRenderVNode)(_push, (0, vue_exports.createVNode)((0, vue_exports.resolveDynamicComponent)(__props.bare ? "div" : "section"), (0, vue_exports.mergeProps)({
				class: "mshelf",
				"aria-labelledby": __props.bare ? void 0 : `${(0, vue_exports.unref)(uid)}-title`
			}, _attrs), {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) {
						if (!__props.hideHead) {
							_push(`<div class="mshelf__head" data-v-1c954006${_scopeId}>`);
							(0, server_renderer_exports.ssrRenderVNode)(_push, (0, vue_exports.createVNode)((0, vue_exports.resolveDynamicComponent)(`h${__props.headingLevel}`), {
								id: `${(0, vue_exports.unref)(uid)}-title`,
								class: "h3 mshelf__title"
							}, {
								default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
									if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(__props.title)}`);
									else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.title), 1)];
								}),
								_: 1
							}), _parent, _scopeId);
							if (__props.href) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
								href: __props.href,
								class: "mshelf__all",
								prefetch: ""
							}, {
								default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
									if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(__props.linkLabel)}`);
									else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.linkLabel), 1)];
								}),
								_: 1
							}, _parent, _scopeId));
							else _push(`<!---->`);
							_push(`</div>`);
						} else _push(`<!---->`);
						_push(`<ul class="mshelf__track" style="${(0, server_renderer_exports.ssrRenderStyle)(style.value)}"${(0, server_renderer_exports.ssrRenderAttr)("aria-label", __props.listLabel ?? __props.title)}${(0, server_renderer_exports.ssrRenderAttr)("tabindex", __props.focusable ? 0 : void 0)} data-v-1c954006${_scopeId}>`);
						(0, server_renderer_exports.ssrRenderSlot)(_ctx.$slots, "default", {}, null, _push, _parent, _scopeId);
						_push(`</ul>`);
					} else return [!__props.hideHead ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("div", {
						key: 0,
						class: "mshelf__head"
					}, [((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)((0, vue_exports.resolveDynamicComponent)(`h${__props.headingLevel}`), {
						id: `${(0, vue_exports.unref)(uid)}-title`,
						class: "h3 mshelf__title"
					}, {
						default: (0, vue_exports.withCtx)(() => [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.title), 1)]),
						_: 1
					}, 8, ["id"])), __props.href ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)((0, vue_exports.unref)(link_default), {
						key: 0,
						href: __props.href,
						class: "mshelf__all",
						prefetch: ""
					}, {
						default: (0, vue_exports.withCtx)(() => [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.linkLabel), 1)]),
						_: 1
					}, 8, ["href"])) : (0, vue_exports.createCommentVNode)("", true)])) : (0, vue_exports.createCommentVNode)("", true), (0, vue_exports.createVNode)("ul", {
						class: "mshelf__track",
						style: style.value,
						"aria-label": __props.listLabel ?? __props.title,
						tabindex: __props.focusable ? 0 : void 0
					}, [(0, vue_exports.renderSlot)(_ctx.$slots, "default", {}, void 0, true)], 12, ["aria-label", "tabindex"])];
				}),
				_: 3
			}), _parent);
		};
	}
});
//#endregion
//#region resources/js/Components/Mobile/Shelf.vue
var _sfc_setup$1 = Shelf_vue_vue_type_script_setup_true_lang_default.setup;
Shelf_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Mobile/Shelf.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var Shelf_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Shelf_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1c954006"]]);
//#endregion
//#region resources/js/Pages/Startseite/Mobile.vue?vue&type=script&setup=true&lang.ts
var PHONE_SUBLINE = "Nur Felgen, deren Gutachten dein Fahrzeug nennt – mit Reifengrößen und Auflagen.";
var Mobile_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: MobileLayout_default,
	__name: "Mobile",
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
		* The homepage as an app screen (docs/design/sections/home.md, phone column).
		*
		* One column of blocks: the question and the panel that answers it, then evidence — the promise
		* row, the Gutachten story, the real catalogue as shelves, two shortcuts into it, the tyre label,
		* what the numbers on a wheel mean, the guides, a person to ask. Sections alternate surface and band by position
		* over the sections actually rendered (§0.3), so an absent block never leaves two bands touching.
		*
		* Same props as the desktop document; the split is presentation only.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const shared = useShared();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle);
		const contact = (0, vue_exports.computed)(() => shared.value.contact);
		const garage = (0, vue_exports.computed)(() => shared.value.garage ?? []);
		const service = (0, vue_exports.computed)(() => shared.value.serviceStatus ?? null);
		/** The phone sentence from home.md, for a homepage whose block carries no phone sentence of its own. */
		const title = (0, vue_exports.computed)(() => vehicle.value ? `Felgen mit Gutachten für ${vehicle.value.short}.` : props.hero.title);
		const subline = (0, vue_exports.computed)(() => props.hero.sublineMobile || PHONE_SUBLINE);
		/** F1 for the shared vehicle, in the first paint; the listing's total is the same figure's fallback. */
		const vehicleCount = (0, vue_exports.computed)(() => props.fitmentCount?.count ?? props.popular?.total ?? null);
		/** `1 passende Felge` · `9 passende Felgen` — `felgen()` with the adjective between the number and the noun. */
		const passende = (count) => felgen(count).replace(" ", ` passende `);
		const promiseIcon = (name) => isIconName(name) ? name : "check";
		const popularTitle = (0, vue_exports.computed)(() => props.popular?.title ?? "");
		const listingLabel = (0, vue_exports.computed)(() => vehicle.value && vehicleCount.value !== null ? `${passende(vehicleCount.value)} anzeigen` : "Alle Felgen ansehen");
		const sizes = (0, vue_exports.computed)(() => props.sizes.filter((s) => s.count > 0).map((s) => {
			const fitting = vehicle.value ? s.fitting : null;
			return {
				...s,
				none: fitting === 0,
				line: fitting === null ? modelle(s.count) : passende(fitting)
			};
		}));
		const tyre = (0, vue_exports.computed)(() => props.komplettrad.tyre);
		const komplettradHref = (0, vue_exports.computed)(() => vehicle.value ? "/felgen" : "/felgen-suchen");
		const plz = (0, vue_exports.ref)("");
		const partnerState = (0, vue_exports.ref)("idle");
		const faqItems = (0, vue_exports.computed)(() => props.faq.slice(0, 5).map((f) => ({
			id: f.id,
			title: f.question,
			body: f.answer
		})));
		const statusLine = (0, vue_exports.computed)(() => service.value?.label ?? contact.value.hours);
		const telHref = (0, vue_exports.computed)(() => `tel:${(contact.value.phoneIntl ?? contact.value.phone ?? "").replace(/\s/g, "")}`);
		const waHref = (0, vue_exports.computed)(() => `https://wa.me/${(contact.value.whatsapp ?? "").replace(/\D/g, "")}`);
		const rendered = (0, vue_exports.computed)(() => {
			const list = [
				{
					id: "h4",
					on: true
				},
				{
					id: "h5",
					on: props.popular !== null || props.recentlyViewed.length > 0
				},
				{
					id: "h6",
					on: sizes.value.length > 0 || props.brands.length > 0
				},
				{
					id: "h7",
					on: true,
					dark: true
				},
				{
					id: "h8",
					on: rimFactsOf(props.photoWheel) !== null
				},
				{
					id: "h9",
					on: props.partners.enabled
				},
				{
					id: "h10",
					on: props.guides.length > 0
				},
				{
					id: "h11",
					on: true
				}
			];
			const out = {};
			let position = 0;
			let light = 0;
			for (const s of list) {
				if (!s.on) continue;
				const padding = position % 2 === 0 ? "section" : "section--tight";
				let tone = "dark";
				if (!s.dark) {
					tone = light % 2 === 0 ? "band" : "surface";
					light++;
				}
				out[s.id] = `${tone} ${padding} home-below`;
				position++;
			}
			return out;
		});
		const cls = (id) => rendered.value[id] ?? "surface section";
		function measure() {
			const sections = [...document.querySelectorAll(".home-below")];
			const anchor = [...document.querySelectorAll("main section[id]")].find((s) => s.getBoundingClientRect().bottom > 0);
			const before = anchor?.getBoundingClientRect().top ?? 0;
			sections.forEach((section) => section.classList.add("home-below--measured"));
			if (anchor !== void 0 && window.scrollY > 0) window.scrollBy(0, anchor.getBoundingClientRect().top - before);
			requestAnimationFrame(() => requestAnimationFrame(() => sections.forEach((section) => section.classList.remove("home-below--measured"))));
		}
		let width = 0;
		let again;
		function onResize() {
			if (window.innerWidth === width) return;
			width = window.innerWidth;
			clearTimeout(again);
			again = setTimeout(measure, 150);
		}
		(0, vue_exports.onMounted)(() => {
			width = window.innerWidth;
			measure();
			window.addEventListener("resize", onResize);
		});
		(0, vue_exports.onBeforeUnmount)(() => {
			window.removeEventListener("resize", onResize);
			clearTimeout(again);
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(TITLE) }, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<meta name="description"${(0, server_renderer_exports.ssrRenderAttr)("content", (0, vue_exports.unref)(DESCRIPTION))} head-key="description" data-v-eefafc7a${_scopeId}>`);
					else return [(0, vue_exports.createVNode)("meta", {
						name: "description",
						content: (0, vue_exports.unref)(DESCRIPTION),
						"head-key": "description"
					}, null, 8, ["content"])];
				}),
				_: 1
			}, _parent));
			_push(`<section id="h2" data-section="H2" class="home-hero band" aria-labelledby="h2-title" data-v-eefafc7a><div class="container" data-v-eefafc7a><h1 id="h2-title" class="h1 home-hero__title" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(title.value)}</h1><p class="body-l muted home-hero__sub" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(subline.value)}</p><div class="home-hero__panel" data-v-eefafc7a>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(VehiclePanel_default, {
				selector: __props.selector,
				total: vehicleCount.value,
				"shop-empty": __props.fitmentCount?.shopEmpty ?? __props.shopEmpty,
				garage: garage.value
			}, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(HeroHelp_default, { class: "home-hero__help" }, null, _parent));
			_push(`</div><div class="home-hero__frame" data-v-eefafc7a>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(HeroFrame_default, { "hero-photo": __props.hero.photo ?? null }, null, _parent));
			_push(`</div></div></section>`);
			if (__props.promises.length) {
				_push(`<section id="h3" data-section="H3" class="home-promises" aria-label="Was wir zusagen" data-v-eefafc7a><ul class="container home-promises__list" data-v-eefafc7a><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(__props.promises, (item) => {
					_push(`<li class="home-promises__item" data-v-eefafc7a>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: promiseIcon(item.icon),
						size: 20
					}, null, _parent));
					_push(`<span class="home-promises__title" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(item.title)}</span><span class="small muted" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(item.text)}</span></li>`);
				});
				_push(`<!--]--></ul></section>`);
			} else _push(`<!---->`);
			_push(`<section id="h4" data-section="H4" class="${(0, server_renderer_exports.ssrRenderClass)(cls("h4"))}" aria-labelledby="h4-title" data-v-eefafc7a><div class="container" data-v-eefafc7a><h2 id="h4-title" class="h2 home-h2" data-v-eefafc7a>Wir lesen das Gutachten. Du bekommst die Antwort.</h2>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(GutachtenStory_default, { stats: __props.stats }, null, _parent));
			_push(`</div></section>`);
			if (rendered.value.h5) {
				_push(`<section id="h5" data-section="H5"${(0, server_renderer_exports.ssrRenderAttr)("data-ranking", __props.popular?.ranking)} class="${(0, server_renderer_exports.ssrRenderClass)(cls("h5"))}"${(0, server_renderer_exports.ssrRenderAttr)("aria-labelledby", __props.popular ? "h5-title" : void 0)}${(0, server_renderer_exports.ssrRenderAttr)("aria-label", __props.popular ? void 0 : "Zuletzt angesehen")} data-v-eefafc7a>`);
				if (__props.popular) {
					_push(`<!--[--><div class="container" data-v-eefafc7a><h2 id="h5-title" class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(popularTitle.value)}</h2>`);
					if (vehicle.value) _push(`<p class="body muted home-h5__for" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.passend-fuer-fahrzeug", { fahrzeug: vehicle.value.short }))}</p>`);
					else _push(`<!---->`);
					_push(`</div>`);
					if (__props.popular.cards.length) _push((0, server_renderer_exports.ssrRenderComponent)(Shelf_default, {
						bare: "",
						"hide-head": "",
						title: popularTitle.value,
						width: "62vw",
						"list-label": "Felgen"
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<!--[-->`);
								(0, server_renderer_exports.ssrRenderList)(__props.popular.cards, (card) => {
									_push(`<li data-v-eefafc7a${_scopeId}>`);
									_push((0, server_renderer_exports.ssrRenderComponent)(ProductTile_default, {
										card,
										vehicle: vehicle.value,
										compare: ""
									}, null, _parent, _scopeId));
									_push(`</li>`);
								});
								_push(`<!--]-->`);
							} else return [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(__props.popular.cards, (card) => {
								return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("li", { key: `${card.modelId}-${card.finishId}` }, [(0, vue_exports.createVNode)(ProductTile_default, {
									card,
									vehicle: vehicle.value,
									compare: ""
								}, null, 8, ["card", "vehicle"])]);
							}), 128))];
						}),
						_: 1
					}, _parent));
					else _push(`<div class="container empty" data-v-eefafc7a><p class="empty__title" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fuer-dein-fahrzeug-ist-hier"))}</p><p class="empty__text" data-v-eefafc7a>In der Felgenliste siehst du jede Felge, deren Freigabe für dein Fahrzeug bei uns hinterlegt ist.</p></div>`);
					_push(`<div class="container home-h5__foot" data-v-eefafc7a>`);
					_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: "/felgen",
						class: "btn btn--secondary btn--block",
						prefetch: ""
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(listingLabel.value)}`);
							else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(listingLabel.value), 1)];
						}),
						_: 1
					}, _parent));
					_push(`</div><!--]-->`);
				} else _push(`<!---->`);
				if (__props.recentlyViewed.length) {
					_push(`<div id="h5b" data-section="H5b" class="home-h5b" data-v-eefafc7a>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Shelf_default, {
						bare: "",
						title: (0, vue_exports.unref)(tx)("startseite.zuletzt-angesehen"),
						width: "62vw",
						"heading-level": 2
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`<!--[-->`);
								(0, server_renderer_exports.ssrRenderList)(__props.recentlyViewed.slice(0, 12), (card) => {
									_push(`<li data-v-eefafc7a${_scopeId}>`);
									_push((0, server_renderer_exports.ssrRenderComponent)(ProductTile_default, {
										card,
										vehicle: vehicle.value
									}, null, _parent, _scopeId));
									_push(`</li>`);
								});
								_push(`<!--]-->`);
							} else return [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(__props.recentlyViewed.slice(0, 12), (card) => {
								return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("li", { key: `rv-${card.modelId}-${card.finishId}` }, [(0, vue_exports.createVNode)(ProductTile_default, {
									card,
									vehicle: vehicle.value
								}, null, 8, ["card", "vehicle"])]);
							}), 128))];
						}),
						_: 1
					}, _parent));
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`</section>`);
			} else _push(`<!---->`);
			if (rendered.value.h6) {
				_push(`<section id="h6" data-section="H6" class="${(0, server_renderer_exports.ssrRenderClass)(cls("h6"))}" aria-labelledby="h6-title" data-v-eefafc7a><div class="container" data-v-eefafc7a><h2 id="h6-title" class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(sizes.value.length ? "Nach Zollgröße" : "Nach Marke")}</h2></div>`);
				if (sizes.value.length) _push((0, server_renderer_exports.ssrRenderComponent)(Shelf_default, {
					bare: "",
					"hide-head": "",
					title: (0, vue_exports.unref)(tx)("startseite.nach-zollgroesse"),
					width: "96px",
					"list-label": "Zollgrößen"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(sizes.value, (size) => {
								_push(`<li data-v-eefafc7a${_scopeId}>`);
								if (size.none) _push(`<span class="size-tile size-tile--none" aria-disabled="true" data-v-eefafc7a${_scopeId}><span class="display num size-tile__n" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(size.inch)}</span><span class="small quiet" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zoll"))}</span><span class="small num quiet" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(size.line)}</span></span>`);
								else _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
									href: size.href,
									class: "size-tile m-press"
								}, {
									default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
										if (_push) _push(`<span class="display num size-tile__n" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(size.inch)}</span><span class="small muted" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.zoll"))}</span><span class="small num muted" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(size.line)}</span>`);
										else return [
											(0, vue_exports.createVNode)("span", { class: "display num size-tile__n" }, (0, vue_exports.toDisplayString)(size.inch), 1),
											(0, vue_exports.createVNode)("span", { class: "small muted" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.zoll")), 1),
											(0, vue_exports.createVNode)("span", { class: "small num muted" }, (0, vue_exports.toDisplayString)(size.line), 1)
										];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`</li>`);
							});
							_push(`<!--]-->`);
						} else return [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(sizes.value, (size) => {
							return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("li", { key: size.inch }, [size.none ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("span", {
								key: 0,
								class: "size-tile size-tile--none",
								"aria-disabled": "true"
							}, [
								(0, vue_exports.createVNode)("span", { class: "display num size-tile__n" }, (0, vue_exports.toDisplayString)(size.inch), 1),
								(0, vue_exports.createVNode)("span", { class: "small quiet" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.zoll")), 1),
								(0, vue_exports.createVNode)("span", { class: "small num quiet" }, (0, vue_exports.toDisplayString)(size.line), 1)
							])) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)((0, vue_exports.unref)(link_default), {
								key: 1,
								href: size.href,
								class: "size-tile m-press"
							}, {
								default: (0, vue_exports.withCtx)(() => [
									(0, vue_exports.createVNode)("span", { class: "display num size-tile__n" }, (0, vue_exports.toDisplayString)(size.inch), 1),
									(0, vue_exports.createVNode)("span", { class: "small muted" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.zoll")), 1),
									(0, vue_exports.createVNode)("span", { class: "small num muted" }, (0, vue_exports.toDisplayString)(size.line), 1)
								]),
								_: 2
							}, 1032, ["href"]))]);
						}), 128))];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				if (__props.brands.length) {
					_push(`<div class="${(0, server_renderer_exports.ssrRenderClass)([{ "home-brands--after-sizes": sizes.value.length > 0 }, "container home-brands"])}" data-v-eefafc7a>`);
					if (sizes.value.length) _push(`<h2 class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.nach-marke"))}</h2>`);
					else _push(`<!---->`);
					_push((0, server_renderer_exports.ssrRenderComponent)(BrandWall_default, {
						brands: __props.brands,
						vehicle: vehicle.value,
						flush: ""
					}, null, _parent));
					_push(`</div>`);
				} else _push(`<!---->`);
				_push(`</section>`);
			} else _push(`<!---->`);
			if (rendered.value.h7) {
				_push(`<section id="h7" data-section="H7" class="${(0, server_renderer_exports.ssrRenderClass)(cls("h7"))}" aria-labelledby="h7-title" data-v-eefafc7a><div class="container home-komplett" data-v-eefafc7a><h2 id="h7-title" class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.komplettraeder"))} <br data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.montiert-und-gewuchtet"))}</h2><p class="body-l home-komplett__text" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.felge-und-reifen-kommen-zusammen"))}</p>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(KomplettradWheel_default, {
					class: "home-komplett__wheel",
					wheel: __props.komplettrad.wheel ?? null
				}, null, _parent));
				if (tyre.value) _push((0, server_renderer_exports.ssrRenderComponent)(TyreLabel_default, {
					title: tyre.value.title,
					fuel: tyre.value.fuel,
					wet: tyre.value.wet,
					"noise-db": tyre.value.noiseDb,
					"noise-class": tyre.value.noiseClass,
					"snow-grip": tyre.value.snowGrip,
					"ice-grip": tyre.value.iceGrip,
					"eprel-id": tyre.value.eprelId,
					class: "home-komplett__label"
				}, null, _parent));
				else _push(`<!---->`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: komplettradHref.value,
					class: "btn btn--light btn--block",
					prefetch: ""
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.komplettraeder-fuer-dein-fahrzeug-anzeig"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.komplettraeder-fuer-dein-fahrzeug-anzeig")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div></section>`);
			} else _push(`<!---->`);
			if (rendered.value.h8) {
				_push(`<section id="h8" data-section="H8" class="${(0, server_renderer_exports.ssrRenderClass)(cls("h8"))}" aria-labelledby="h8-title" data-v-eefafc7a><div class="container" data-v-eefafc7a><h2 id="h8-title" class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.was-die-zahlen-auf-einer"))}</h2><p class="body muted home-lead" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.tippe-auf-einen-wert"))}</p>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(RimCode_default, {
					product: __props.photoWheel,
					layout: "phone"
				}, null, _parent));
				_push(`</div></section>`);
			} else _push(`<!---->`);
			if (__props.partners.enabled) {
				_push(`<section id="h9" data-section="H9" class="${(0, server_renderer_exports.ssrRenderClass)(cls("h9"))}" aria-labelledby="h9-title" data-v-eefafc7a><div class="container home-partners" data-v-eefafc7a><div class="home-partners__head" data-v-eefafc7a><h2 id="h9-title" class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.montage-in-deiner-naehe"))}</h2>`);
				if (__props.partners.demo) _push(`<span class="badge" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.beispieldaten"))}</span>`);
				else _push(`<!---->`);
				_push(`</div><form class="home-partners__form" data-v-eefafc7a><div class="form-field" data-v-eefafc7a><label class="form-field__label" for="plz" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.postleitzahl"))}</label><input id="plz"${(0, server_renderer_exports.ssrRenderAttr)("value", plz.value)} class="input num" type="text" inputmode="numeric" maxlength="5" autocomplete="postal-code" enterkeyhint="search" data-v-eefafc7a><p class="form-field__error" data-v-eefafc7a>`);
				if (partnerState.value === "failed") _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.die-partnersuche-ist-gerade-nicht"))}<!--]-->`);
				else _push(`<!---->`);
				_push(`</p></div><button class="btn btn--primary btn--block" type="submit"${(0, server_renderer_exports.ssrRenderAttr)("aria-disabled", !/^\d{5}$/.test(plz.value) ? "true" : void 0)}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", partnerState.value === "busy" ? "true" : void 0)} data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(/^\d{5}$/.test(plz.value) ? "Partner finden" : "Postleitzahl eingeben")}</button></form><p class="body muted" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.gib-deine-postleitzahl-ein"))}</p></div></section>`);
			} else _push(`<!---->`);
			if (__props.guides.length) {
				_push(`<section id="h10" data-section="H10" class="${(0, server_renderer_exports.ssrRenderClass)(cls("h10"))}" aria-labelledby="h10-title" data-v-eefafc7a><div class="container" data-v-eefafc7a><h2 id="h10-title" class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.wissen-bevor-du-kaufst"))}</h2></div>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Shelf_default, {
					bare: "",
					"hide-head": "",
					title: (0, vue_exports.unref)(tx)("startseite.wissen-bevor-du-kaufst"),
					width: "78vw",
					"list-label": "Ratgeber"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`<!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(__props.guides, (guide) => {
								_push(`<li data-v-eefafc7a${_scopeId}>`);
								_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
									href: `/ratgeber/${guide.slug}`,
									class: "guide m-press",
									prefetch: ""
								}, {
									default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
										if (_push) _push(`<span class="h4 guide__title" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(guide.title)}</span><span class="small quiet num" data-v-eefafc7a${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.minuten-min-lesezeit", { minuten: guide.minutes }))}</span>`);
										else return [(0, vue_exports.createVNode)("span", { class: "h4 guide__title" }, (0, vue_exports.toDisplayString)(guide.title), 1), (0, vue_exports.createVNode)("span", { class: "small quiet num" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.minuten-min-lesezeit", { minuten: guide.minutes })), 1)];
									}),
									_: 2
								}, _parent, _scopeId));
								_push(`</li>`);
							});
							_push(`<!--]-->`);
						} else return [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(__props.guides, (guide) => {
							return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("li", { key: guide.slug }, [(0, vue_exports.createVNode)((0, vue_exports.unref)(link_default), {
								href: `/ratgeber/${guide.slug}`,
								class: "guide m-press",
								prefetch: ""
							}, {
								default: (0, vue_exports.withCtx)(() => [(0, vue_exports.createVNode)("span", { class: "h4 guide__title" }, (0, vue_exports.toDisplayString)(guide.title), 1), (0, vue_exports.createVNode)("span", { class: "small quiet num" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.minuten-min-lesezeit", { minuten: guide.minutes })), 1)]),
								_: 2
							}, 1032, ["href"])]);
						}), 128))];
					}),
					_: 1
				}, _parent));
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`<section id="h11" data-section="H11" class="${(0, server_renderer_exports.ssrRenderClass)(cls("h11"))}" aria-labelledby="h11-title" data-v-eefafc7a><div class="container" data-v-eefafc7a><h2 id="h11-title" class="h2 home-h2" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fragen-zu-einer-felge-wir"))}</h2><p class="${(0, server_renderer_exports.ssrRenderClass)([{ "home-status--open": service.value?.open }, "small home-status"])}" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)(statusLine.value)}</p></div><div class="home-contact" data-v-eefafc7a>`);
			if (contact.value.phone) _push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
				icon: "phone",
				title: contact.value.phone,
				href: telHref.value,
				external: "",
				chevron: false
			}, null, _parent));
			else _push(`<!---->`);
			if (contact.value.whatsapp) _push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
				title: `WhatsApp: ${contact.value.whatsapp}`,
				href: waHref.value,
				external: "",
				chevron: false
			}, {
				leading: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<span class="home-contact__slot" aria-hidden="true" data-v-eefafc7a${_scopeId}></span>`);
					else return [(0, vue_exports.createVNode)("span", {
						class: "home-contact__slot",
						"aria-hidden": "true"
					})];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
				icon: "mail",
				title: contact.value.email,
				sub: "Nachricht schreiben",
				href: (0, vue_exports.unref)(contactHref)({
					subject: "Frage zu einer Felge",
					from: "/"
				})
			}, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
				icon: "clock",
				title: contact.value.hours,
				static: ""
			}, null, _parent));
			_push(`</div><div class="container home-faq" data-v-eefafc7a>`);
			if (faqItems.value.length) _push((0, server_renderer_exports.ssrRenderComponent)(Accordion_default, {
				items: faqItems.value,
				level: 3
			}, null, _parent));
			else _push(`<p class="body muted" data-v-eefafc7a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.die-haeufigsten-fragen-beantworten-wir"))}</p>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: "/faq",
				class: "btn btn--secondary btn--block home-faq__all",
				prefetch: ""
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.alle-fragen-ansehen"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("startseite.alle-fragen-ansehen")), 1)];
				}),
				_: 1
			}, _parent));
			_push(`</div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Startseite/Mobile.vue
var _sfc_setup = Mobile_vue_vue_type_script_setup_true_lang_default.setup;
Mobile_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Startseite/Mobile.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Mobile_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Mobile_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-eefafc7a"]]);
//#endregion
export { Mobile_default as default };
