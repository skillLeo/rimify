import { d as vue_exports, i as head_default, o as useForm } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as AppLayout_default } from "./AppLayout-BjVppT0C.js";
import { t as bestellung_default } from "./bestellung-Bu2CSX6V.js";
//#region resources/js/Pages/Bestellung/Abgelaufen.vue?vue&type=script&setup=true&lang.ts
var Abgelaufen_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Abgelaufen",
	__ssrInlineRender: true,
	props: { number: {} },
	setup(__props) {
		/**
		* Where an order link leads once its twelve months are up (D-240): one sentence saying so, and the way back — the order
		* number and the address the order went to, and a fresh link goes to that same address. The answer is the same whether
		* or not the two belong together, so the page tells nobody which orders exist. Once sent, the sentence stands in the
		* form's place.
		*/
		const tx = useShopText(bestellung_default);
		const form = useForm({
			order_number: __props.number,
			email: ""
		});
		const sent = (0, vue_exports.ref)(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(tx)("bestellung.link-abgelaufen") }, null, _parent));
			_push(`<section class="section--tight" data-v-c777c6d6><div class="container" data-v-c777c6d6><div class="ablauf" data-v-c777c6d6><h1 class="h1" data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("bestellung.dieser-link-ist-abgelaufen"))}</h1><p class="ablauf__lead" data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("bestellung.ein-link-zu-deiner-bestellung"))}</p>`);
			if (sent.value) _push(`<p class="ablauf__lead" role="status" data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("bestellung.wenn-bestellnummer-und-adresse-zusammeng", { email: (0, vue_exports.unref)(form).email }))}</p>`);
			else _push(`<form class="ablauf__form" novalidate data-v-c777c6d6><div class="form-field" data-v-c777c6d6><label class="form-field__label" for="ablauf-nummer" data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("bestellung.bestellnummer"))}</label><input id="ablauf-nummer"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).order_number)} class="input" type="text" autocomplete="off" aria-describedby="ablauf-nummer-err"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(form).errors.order_number ? "true" : void 0)} data-v-c777c6d6><p id="ablauf-nummer-err" class="form-field__error" data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.order_number ?? "")}</p></div><div class="form-field" data-v-c777c6d6><label class="form-field__label" for="ablauf-mail" data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("bestellung.e-mail-adresse-der-bestellung"))}</label><input id="ablauf-mail"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).email)} class="input" type="email" inputmode="email" autocomplete="email" aria-describedby="ablauf-mail-err"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(form).errors.email ? "true" : void 0)} data-v-c777c6d6><p id="ablauf-mail-err" class="form-field__error" data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.email ?? "")}</p></div><div data-v-c777c6d6><button class="btn btn--primary" type="submit"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(form).processing) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", (0, vue_exports.unref)(form).processing ? "true" : void 0)} data-v-c777c6d6>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("bestellung.neuen-link-schicken"))}</button></div></form>`);
			_push(`</div></div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Bestellung/Abgelaufen.vue
var _sfc_setup = Abgelaufen_vue_vue_type_script_setup_true_lang_default.setup;
Abgelaufen_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Bestellung/Abgelaufen.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Abgelaufen_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Abgelaufen_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-c777c6d6"]]);
//#endregion
export { Abgelaufen_default as default };
