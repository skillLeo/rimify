import { r as __exportAll } from "./rolldown-runtime-Dr7-SnC6.js";
import { d as vue_exports } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { a as goesWith, u as stepCard } from "./komplettradFlow-DiG_KwLb.js";
import { t as komplettrad_default } from "./komplettrad-DcV2XTLP.js";
import { t as TyreCard_default } from "./TyreCard-TG4Z-4x-.js";
//#region resources/js/Pages/Komplettrad/parts/AxleRow.vue?vue&type=script&setup=true&lang.ts
var AxleRow_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "AxleRow",
	__ssrInlineRender: true,
	props: {
		row: {},
		photos: {},
		pageSize: {},
		partner: { default: null },
		loading: {
			type: Boolean,
			default: false
		},
		papersExempt: {
			type: Boolean,
			default: false
		}
	},
	emits: [
		"choose",
		"more",
		"details"
	],
	setup(__props, { emit: __emit }) {
		/**
		* One row of the Komplettrad's tyre step (the client's lists: Storefront 2.1 item 4, D-532): an axle of the combination chosen, or
		* all four wheels alike — its tyres side by side in a row that scrolls sideways, a radio group of its own. The server sends a page
		* at a time; „Weitere Reifen“ at the row's end asks for the next. The tyre chosen stays in the row wherever it stands in the list.
		* A rear tyre that does not go with the front one chosen is shown, greyed out, with the difference in a few words — the server's
		* key decides (MixedPair::matchKey), never this row.
		*/
		const tx = useShopText(komplettrad_default);
		const props = __props;
		const emit = __emit;
		const headingId = (0, vue_exports.computed)(() => `kf-axle-${props.row.axle}-h`);
		const tyres = (0, vue_exports.computed)(() => {
			const chosen = props.row.chosen;
			return chosen === null || props.row.tyres.some((tyre) => tyre.id === chosen.id) ? props.row.tyres : [chosen, ...props.row.tyres];
		});
		const cards = (0, vue_exports.computed)(() => tyres.value.map((tyre) => ({
			tyre,
			card: stepCard(tyre, props.row, props.photos),
			fit: goesWith(props.partner, tyre)
		})));
		const left = (0, vue_exports.computed)(() => Math.max(0, props.row.total - props.row.tyres.length));
		const countLine = (0, vue_exports.computed)(() => {
			const { total, offered } = props.row;
			if (total === offered) return total === 1 ? "1 Reifen" : `${total} Reifen`;
			return `${total} von ${offered} Reifen passen zu deinen Filtern`;
		});
		const track = (0, vue_exports.ref)(null);
		const atStart = (0, vue_exports.ref)(true);
		const atEnd = (0, vue_exports.ref)(true);
		function measure() {
			const el = track.value;
			if (el !== null) {
				atStart.value = el.scrollLeft <= 1;
				atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
			}
		}
		(0, vue_exports.onMounted)(measure);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				class: "ar",
				"aria-labelledby": headingId.value,
				"data-axle-row": __props.row.axle
			}, _attrs))} data-v-d6007315><header class="ar__head" data-v-d6007315><h3${(0, server_renderer_exports.ssrRenderAttr)("id", headingId.value)} class="ar__title" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)(__props.row.title)}`);
			if (__props.row.size) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(" ")}<span class="ar__size data" translate="no" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)(__props.row.size)}</span><!--]-->`);
			else _push(`<!---->`);
			_push(`</h3><p class="ar__count" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)(countLine.value)}</p>`);
			if (!(atStart.value && atEnd.value)) {
				_push(`<div class="ar__nav" data-v-d6007315><button class="btn btn--ghost ar__step" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(atStart.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-controls", `kf-axle-${__props.row.axle}`)} data-v-d6007315>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "chevron-left",
					size: 20
				}, null, _parent));
				_push(`<span class="visually-hidden" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.vorherige-reifen"))}</span></button><button class="btn btn--ghost ar__step" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(atEnd.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-controls", `kf-axle-${__props.row.axle}`)} data-v-d6007315>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "chevron-right",
					size: 20
				}, null, _parent));
				_push(`<span class="visually-hidden" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.naechste-reifen"))}</span></button></div>`);
			} else _push(`<!---->`);
			_push(`</header>`);
			if (cards.value.length > 0) {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttr)("id", `kf-axle-${__props.row.axle}`)} class="ar__track" role="radiogroup"${(0, server_renderer_exports.ssrRenderAttr)("aria-labelledby", headingId.value)}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", __props.loading ? "true" : void 0)} data-v-d6007315><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(cards.value, (item) => {
					_push((0, server_renderer_exports.ssrRenderComponent)(TyreCard_default, {
						key: item.card.key,
						card: item.card,
						group: `kf-tyre-${__props.row.axle}`,
						chosen: __props.row.chosen?.id === item.tyre.id,
						blocked: item.fit.ok ? null : item.fit.reason,
						"papers-exempt": __props.papersExempt,
						onChoose: ($event) => emit("choose", item.tyre),
						onDetails: ($event) => emit("details", item.card, item.tyre, !item.fit.ok)
					}, null, _parent));
				});
				_push(`<!--]-->`);
				if (left.value > 0) _push(`<div class="ar__more" data-v-d6007315><button class="btn btn--secondary" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", __props.loading ? "true" : void 0)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(__props.loading) ? " disabled" : ""} data-v-d6007315> Weitere ${(0, server_renderer_exports.ssrInterpolate)(Math.min(__props.pageSize, left.value))} Reifen <span class="visually-hidden" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.fuer-die-achse", { achse: __props.row.title }))}</span></button><span class="ar__left" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.noch-anzahl", { anzahl: left.value }))}</span></div>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<p class="ar__empty" data-v-d6007315>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.fuer-diese-achse-passt-kein"))}</p>`);
			_push(`</section>`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Komplettrad/parts/AxleRow.vue
var AxleRow_exports = /* @__PURE__ */ __exportAll({ default: () => AxleRow_default });
var _sfc_setup = AxleRow_vue_vue_type_script_setup_true_lang_default.setup;
AxleRow_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Komplettrad/parts/AxleRow.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var AxleRow_default = /*#__PURE__*/ _plugin_vue_export_helper_default(AxleRow_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-d6007315"]]);
//#endregion
export { AxleRow_exports as n, AxleRow_default as t };
