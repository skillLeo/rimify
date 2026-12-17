import { a as link_default, d as vue_exports, i as head_default, o as useForm } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as AppLayout_default } from "./AppLayout-BjVppT0C.js";
import { t as konto_default } from "./konto-CjMPbP3X.js";
//#region resources/js/Pages/Konto/Vergessen.vue?vue&type=script&setup=true&lang.ts
var Vergessen_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Vergessen",
	__ssrInlineRender: true,
	setup(__props) {
		/**
		* Mein Konto › Passwort vergessen: a new link to the address, if it has an account — the page says the same either
		* way, so it never tells anyone which addresses are customers. Once sent, the sentence stands in the form's place.
		*/
		const tx = useShopText(konto_default);
		const form = useForm({ email: "" });
		const sent = (0, vue_exports.ref)(false);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(tx)("konto.passwort-vergessen-2") }, null, _parent));
			_push(`<section class="section--tight" data-v-9be961c1><div class="container" data-v-9be961c1><div class="konto" data-v-9be961c1><h1 class="h1" data-v-9be961c1>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("konto.passwort-vergessen-2"))}</h1>`);
			if (sent.value) _push(`<p class="konto__lead" role="status" data-v-9be961c1>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("konto.wenn-es-zu-email-ein", { email: (0, vue_exports.unref)(form).email }))}</p>`);
			else _push(`<!--[--><p class="konto__lead" data-v-9be961c1>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("konto.wir-schicken-dir-einen-link"))}</p><form class="konto__form" novalidate data-v-9be961c1><div class="form-field" data-v-9be961c1><label class="form-field__label" for="konto-mail" data-v-9be961c1>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("konto.e-mail"))}</label><input id="konto-mail"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).email)} class="input" type="email" inputmode="email" autocomplete="email" aria-describedby="konto-mail-err"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(form).errors.email ? "true" : void 0)} data-v-9be961c1><p id="konto-mail-err" class="form-field__error" data-v-9be961c1>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.email ?? "")}</p></div><div data-v-9be961c1><button class="btn btn--primary" type="submit"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(form).processing) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", (0, vue_exports.unref)(form).processing ? "true" : void 0)} data-v-9be961c1>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("konto.link-schicken"))}</button></div></form><!--]-->`);
			_push(`<p class="konto__alt" data-v-9be961c1>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				class: "link",
				href: "/konto/anmelden"
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("konto.zurueck-zur-anmeldung"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("konto.zurueck-zur-anmeldung")), 1)];
				}),
				_: 1
			}, _parent));
			_push(`</p></div></div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Konto/Vergessen.vue
var _sfc_setup = Vergessen_vue_vue_type_script_setup_true_lang_default.setup;
Vergessen_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Konto/Vergessen.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Vergessen_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Vergessen_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-9be961c1"]]);
//#endregion
export { Vergessen_default as default };
