import { d as vue_exports, i as head_default } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as AppLayout_default } from "./AppLayout-BjVppT0C.js";
import { t as Icon_default } from "./Icon-CYoqlV9Q.js";
//#region resources/texts/shop/gutachten-beispiel.json
var gutachten_beispiel_default = {
	"gutachten-beispiel.beispieldaten": "Beispieldaten",
	"gutachten-beispiel.das-dokument-oeffnen-pdf": "Das Dokument öffnen (PDF",
	"gutachten-beispiel.die-datei-zu-diesem-dokument": "Die Datei zu diesem Dokument liegt gerade nicht bei uns."
};
//#endregion
//#region resources/js/Pages/Gutachten/Beispiel.vue?vue&type=script&setup=true&lang.ts
var Beispiel_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Beispiel",
	__ssrInlineRender: true,
	props: {
		document: {},
		pdf: {}
	},
	setup(__props) {
		/**
		* An example document, opened from the shop (decision 6, D-239). The PDF carries no mark of its own, so the shop never
		* links it bare: it opens through this page, which says first — before anything else, in the heading — that the document
		* is held here only as an example and that no answer drawn from it is evidence for a car, and then offers the file.
		*/
		const tx = useShopText(gutachten_beispiel_default);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: `Beispiel: ${__props.document.label}` }, null, _parent));
			_push(`<section class="section-dense" data-v-03152708><div class="wrap ex" data-v-03152708><p class="ex__mark" data-v-03152708>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "info",
				size: 20
			}, null, _parent));
			_push(`<span class="tag tag--unknown" data-v-03152708>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("gutachten-beispiel.beispieldaten"))}</span></p><h1 class="t-h1" data-v-03152708>${(0, server_renderer_exports.ssrInterpolate)(__props.document.label)} – nur als Beispiel hinterlegt</h1><p class="t-lead ex__lead" data-v-03152708> Dieses Gutachten gehört zu den Beispieldaten dieses Shops. Eine Freigabe, die auf ihm beruht, ist hier kein Nachweis für ein Fahrzeug, und eine Bestellung damit ist ein Testkauf. </p>`);
			if (__props.document.issuer) _push(`<p class="ex__issuer" data-v-03152708>${(0, server_renderer_exports.ssrInterpolate)(__props.document.issuer)}</p>`);
			else _push(`<!---->`);
			if (__props.pdf) {
				_push(`<p class="ex__open" data-v-03152708><a class="btn btn--secondary"${(0, server_renderer_exports.ssrRenderAttr)("href", __props.pdf.url)} target="_blank" rel="noopener" data-v-03152708>${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("gutachten-beispiel.das-dokument-oeffnen-pdf"))}`);
				if (__props.pdf.page) _push(`<!--[-->, Seite ${(0, server_renderer_exports.ssrInterpolate)(__props.pdf.page)}<!--]-->`);
				else _push(`<!---->`);
				_push(`) </a></p>`);
			} else _push(`<p class="ex__issuer" data-v-03152708>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("gutachten-beispiel.die-datei-zu-diesem-dokument"))}</p>`);
			_push(`</div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Gutachten/Beispiel.vue
var _sfc_setup = Beispiel_vue_vue_type_script_setup_true_lang_default.setup;
Beispiel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Gutachten/Beispiel.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Beispiel_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Beispiel_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-03152708"]]);
//#endregion
export { Beispiel_default as default };
