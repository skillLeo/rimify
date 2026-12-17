import { C as useShared } from "./useShopFeedback-B6YnJmjk.js";
import { a as link_default, d as vue_exports, i as head_default } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as AppLayout_default } from "./AppLayout-BjVppT0C.js";
import { t as ValueText_default } from "./ValueText-YEd3Pu5w.js";
import { a as rechner_default, i as OffsetDrawing_default, n as useEtRechner, o as EtCalculator_default, r as RechnerShare_default, t as DISCLAIMER } from "./rechner-BizyYTox.js";
//#region resources/js/Pages/Felgenrechner/Desktop.vue?vue&type=script&setup=true&lang.ts
var LEAD = "Vergleiche deine Felge mit einer neuen: wie weit sich Innen- und Außenkante verschieben – gerechnet aus Breite, Einpresstiefe und Distanzscheibe.";
var Desktop_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	__name: "Desktop",
	__ssrInlineRender: true,
	props: {
		prefill: {},
		state: {}
	},
	setup(__props) {
		/**
		* /felgenrechner, desktop document — rebuilt close to the client's example (his #11: „replicate it as closely as
		* possible“; the operator's brief of 29.10.2026, Batch 2). As there: the drawing on the left, the two blocks on the
		* right; under the drawing the two answers in words, under everything the steps and the line about the papers. Below
		* 1024 one column in reading order: drawing, answers, blocks, share, steps, papers.
		*
		* The comparison arrives from the server: `state` when the address carried `?rechner=`, else the prefill (the smallest
		* size a Gutachten names for the chosen car — the sentence says exactly that), else his example — so the first paint
		* already shows it. Everything printed is arithmetic (lib/etRechner); nothing here judges a size (ACCURACY.md §6).
		*/
		const tx = useShopText(rechner_default);
		const props = __props;
		const shared = useShared();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle);
		const { state, update, sentences, shareParam, prefillLine } = useEtRechner({
			prefill: () => props.prefill,
			vehicle: () => vehicle.value,
			state: props.state,
			writeUrl: true
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(tx)("rechner.felgenrechner") }, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<meta name="description"${(0, server_renderer_exports.ssrRenderAttr)("content", LEAD)} head-key="description" data-v-5fa32305${_scopeId}>`);
					else return [(0, vue_exports.createVNode)("meta", {
						name: "description",
						content: LEAD,
						"head-key": "description"
					})];
				}),
				_: 1
			}, _parent));
			_push(`<section class="section rechner" aria-labelledby="rechner-title" data-v-5fa32305><div class="container" data-v-5fa32305><nav class="small muted rechner__crumbs" aria-label="Du bist hier" data-v-5fa32305><ol class="rechner__crumb-list" data-v-5fa32305><li data-v-5fa32305>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: "/",
				class: "rechner__crumb",
				prefetch: ""
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("rechner.startseite"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("rechner.startseite")), 1)];
				}),
				_: 1
			}, _parent));
			_push(`</li><li aria-current="page" data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("rechner.felgenrechner"))}</li></ol></nav><h1 id="rechner-title" class="h1 rechner__title" data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("rechner.felgenrechner"))}</h1><p class="body-l muted rechner__lead" data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)(LEAD)}</p><div class="grid rechner__grid" data-v-5fa32305><div class="rechner__picture" data-v-5fa32305><div class="rechner__answers" aria-live="polite" aria-atomic="true" data-v-5fa32305><p class="h3 num rechner__answer" data-v-5fa32305>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: (0, vue_exports.unref)(sentences).inner }, null, _parent));
			_push(`</p><p class="h3 num rechner__answer" data-v-5fa32305>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: (0, vue_exports.unref)(sentences).outer }, null, _parent));
			_push(`</p></div>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(OffsetDrawing_default, { state: (0, vue_exports.unref)(state) }, null, _parent));
			_push(`</div><div class="rechner__form" data-v-5fa32305>`);
			if ((0, vue_exports.unref)(prefillLine)) _push(`<p class="small quiet rechner__prefill" data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(prefillLine))}</p>`);
			else _push(`<!---->`);
			_push((0, server_renderer_exports.ssrRenderComponent)(EtCalculator_default, {
				"model-value": (0, vue_exports.unref)(state),
				"onUpdate:modelValue": (0, vue_exports.unref)(update)
			}, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(RechnerShare_default, { param: (0, vue_exports.unref)(shareParam) }, null, _parent));
			_push(`</div><div class="rechner__about" data-v-5fa32305><h2 class="h4" data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("rechner.so-rechnest-du"))}</h2><ol class="rechner__steps" data-v-5fa32305><li data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("rechner.gib-breite-und-einpresstiefe-deiner"))}</li><li data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("rechner.gib-dann-die-werte-der"))}</li><li data-v-5fa32305>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("rechner.die-zwei-zeilen-ueber-der"))}</li></ol><p class="small muted rechner__disclaimer" data-v-5fa32305>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: (0, vue_exports.unref)(DISCLAIMER) }, null, _parent));
			_push(`</p></div></div></div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Felgenrechner/Desktop.vue
var _sfc_setup = Desktop_vue_vue_type_script_setup_true_lang_default.setup;
Desktop_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Felgenrechner/Desktop.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Desktop_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Desktop_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-5fa32305"]]);
//#endregion
export { Desktop_default as default };
