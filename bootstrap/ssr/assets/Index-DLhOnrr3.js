import { l as contactHref } from "./useShopFeedback-BhAW00fy.js";
import { a as link_default, d as vue_exports, i as head_default } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { a as paragraphs } from "./format-6R0uUMt3.js";
import { t as AppLayout_default } from "./AppLayout-DEKlrHCD.js";
import { t as Icon_default } from "./Icon-CYoqlV9Q.js";
//#region resources/texts/shop/faq.json
var faq_default = {
	"faq.eine-bestimmte-felge-pruefen": "Eine bestimmte Felge prüfen",
	"faq.fragen-durchsuchen": "Fragen durchsuchen",
	"faq.haeufige-fragen": "Häufige Fragen",
	"faq.keine-antwort-zu-suchbegriff-gefunden": "Keine Antwort zu „{suchbegriff}“ gefunden.",
	"faq.nicht-gefunden-was-du-suchst": "Nicht gefunden, was du suchst?",
	"faq.rimify-check-oeffnen": "RIMIFY-Check öffnen",
	"faq.schreib-uns-wir-helfen": "Schreib uns – wir helfen dir gern weiter.",
	"faq.suche-loeschen": "Suche löschen",
	"faq.suchen": "Suchen",
	"faq.whatsapp": "WhatsApp"
};
//#endregion
//#region resources/js/Pages/Faq/Index.vue?vue&type=script&setup=true&lang.ts
var Index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		groups: {},
		contact: {}
	},
	setup(__props) {
		/**
		* The FAQ. Groups and answers come from `faq_entries`, so an editor adds an answer without a
		* deployment — and the answers are the legally reviewed copy, rendered as stored.
		*
		* A search field above the groups filters questions and answers as the customer types. When
		* nothing matches, the empty state names the term that was searched and offers to clear it,
		* rather than showing an empty page.
		*
		* The help card sits beside the list from 1200px and after it below that.
		*/
		const tx = useShopText(faq_default);
		const props = __props;
		const open = (0, vue_exports.ref)(null);
		const query = (0, vue_exports.ref)("");
		const visibleGroups = (0, vue_exports.computed)(() => {
			const needle = query.value.trim().toLowerCase();
			if (needle === "") return props.groups;
			return props.groups.map((group) => ({
				...group,
				entries: group.entries.filter((entry) => entry.question.toLowerCase().includes(needle) || entry.answer.toLowerCase().includes(needle))
			})).filter((group) => group.entries.length > 0);
		});
		const phone = (0, vue_exports.computed)(() => props.contact.phoneIntl ?? props.contact.phone);
		const telHref = (0, vue_exports.computed)(() => `tel:${(phone.value ?? "").replace(/\s/g, "")}`);
		const waHref = (0, vue_exports.computed)(() => `https://wa.me/${(props.contact.whatsapp ?? "").replace(/[^0-9]/g, "")}`);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(tx)("faq.haeufige-fragen") }, null, _parent));
			_push(`<section class="section-dense" data-v-dce5c222><div class="wrap faq" data-v-dce5c222><div class="faq__main" data-v-dce5c222><h1 class="t-h1" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.haeufige-fragen"))}</h1><form class="faq__search" role="search" data-v-dce5c222><label class="visually-hidden" for="faq-q" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.fragen-durchsuchen"))}</label>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "search",
				size: 20
			}, null, _parent));
			_push(`<input id="faq-q"${(0, server_renderer_exports.ssrRenderAttr)("value", query.value)} class="field faq__input" type="search"${(0, server_renderer_exports.ssrRenderAttr)("placeholder", (0, vue_exports.unref)(tx)("faq.suchen"))} autocomplete="off" data-v-dce5c222></form><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(visibleGroups.value, (group) => {
				_push(`<div class="faq__group" data-v-dce5c222><h2 class="micro faq__group-title" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)(group.key)}</h2><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(group.entries, (entry) => {
					_push(`<div class="acc" data-v-dce5c222><button class="acc__head" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-expanded", open.value === entry.id)}${(0, server_renderer_exports.ssrRenderAttr)("aria-controls", `faq-a-${entry.id}`)} data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)(entry.question)} <span class="${(0, server_renderer_exports.ssrRenderClass)([{ "faq__chev--open": open.value === entry.id }, "faq__chev"])}" data-v-dce5c222>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "chevron-down",
						size: 20
					}, null, _parent));
					_push(`</span></button><div${(0, server_renderer_exports.ssrRenderAttr)("id", `faq-a-${entry.id}`)} class="acc__body t-body" style="${(0, server_renderer_exports.ssrRenderStyle)(open.value === entry.id ? null : { display: "none" })}" data-v-dce5c222><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)((0, vue_exports.unref)(paragraphs)(entry.answer), (paragraph, p) => {
						_push(`<p class="faq__para" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)(paragraph)}</p>`);
					});
					_push(`<!--]--></div></div>`);
				});
				_push(`<!--]--></div>`);
			});
			_push(`<!--]-->`);
			if (visibleGroups.value.length === 0) {
				_push(`<div class="state faq__empty" data-v-dce5c222>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "search",
					size: 24
				}, null, _parent));
				_push(`<p class="state__title" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.keine-antwort-zu-suchbegriff-gefunden", { suchbegriff: query.value.trim() }))}</p><p class="t-body" data-v-dce5c222>Versuche einen anderen Begriff, etwa „Eintragung“ oder „HSN“.</p><button class="btn btn--primary" type="button" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.suche-loeschen"))}</button></div>`);
			} else _push(`<!---->`);
			_push(`</div><aside class="card faq__help" aria-labelledby="faq-help-title" data-v-dce5c222><h2 id="faq-help-title" class="t-h3" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.nicht-gefunden-was-du-suchst"))}</h2><p class="t-body faq__help-sub" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.schreib-uns-wir-helfen"))}</p><ul class="faq__ways" data-v-dce5c222>`);
			if (phone.value) {
				_push(`<li data-v-dce5c222><a class="faq__way"${(0, server_renderer_exports.ssrRenderAttr)("href", telHref.value)} data-v-dce5c222>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "phone",
					size: 20
				}, null, _parent));
				_push(`<span data-v-dce5c222><span class="faq__way-value tabular" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)(phone.value)}</span><span class="faq__way-note" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)(__props.contact.hours)}</span></span></a></li>`);
			} else _push(`<!---->`);
			if (__props.contact.whatsapp) {
				_push(`<li data-v-dce5c222><a class="faq__way"${(0, server_renderer_exports.ssrRenderAttr)("href", waHref.value)} rel="noopener" data-v-dce5c222>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "phone",
					size: 20
				}, null, _parent));
				_push(`<span data-v-dce5c222><span class="faq__way-value tabular" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)(__props.contact.whatsapp)}</span><span class="faq__way-note" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.whatsapp"))}</span></span></a></li>`);
			} else _push(`<!---->`);
			_push(`<li data-v-dce5c222>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				class: "faq__way",
				href: (0, vue_exports.unref)(contactHref)({
					subject: "Meine Frage ist nicht dabei",
					from: "/faq"
				})
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
							name: "mail",
							size: 20
						}, null, _parent, _scopeId));
						_push(`<span data-v-dce5c222${_scopeId}><span class="faq__way-value" data-v-dce5c222${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(__props.contact.email)}</span><span class="faq__way-note" data-v-dce5c222${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(phone.value ? "Nachricht schreiben" : `Nachricht schreiben · ${__props.contact.hours}`)}</span></span>`);
					} else return [(0, vue_exports.createVNode)(Icon_default, {
						name: "mail",
						size: 20
					}), (0, vue_exports.createVNode)("span", null, [(0, vue_exports.createVNode)("span", { class: "faq__way-value" }, (0, vue_exports.toDisplayString)(__props.contact.email), 1), (0, vue_exports.createVNode)("span", { class: "faq__way-note" }, (0, vue_exports.toDisplayString)(phone.value ? "Nachricht schreiben" : `Nachricht schreiben · ${__props.contact.hours}`), 1)])];
				}),
				_: 1
			}, _parent));
			_push(`</li></ul><hr class="hr faq__rule" data-v-dce5c222><p class="faq__promo" data-v-dce5c222>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.eine-bestimmte-felge-pruefen"))}</p>`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: "/rimify-check",
				class: "btn btn--secondary btn--block"
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("faq.rimify-check-oeffnen"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("faq.rimify-check-oeffnen")), 1)];
				}),
				_: 1
			}, _parent));
			_push(`</aside></div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Faq/Index.vue
var _sfc_setup = Index_vue_vue_type_script_setup_true_lang_default.setup;
Index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Faq/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-dce5c222"]]);
//#endregion
export { Index_default as default };
