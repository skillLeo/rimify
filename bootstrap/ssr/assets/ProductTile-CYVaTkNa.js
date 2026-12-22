import { a as useCompare, g as usePriceTerms, l as contactHref, o as WheelOutline_default } from "./useShopFeedback-BhAW00fy.js";
import { a as link_default, d as vue_exports, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as formatMoney } from "./num-Br8qlecZ.js";
import "./toast-Ckkabove.js";
import { c as zoll } from "./format-6R0uUMt3.js";
import { t as Picture_default } from "./Picture-BPIkDQNa.js";
import { t as ValueText_default } from "./ValueText-YEd3Pu5w.js";
import { t as VerdictBadge_default } from "./VerdictBadge-DN_QDpGr.js";
import { i as fitsWhole, r as countedDe, t as CARD_ROOM } from "./auflagen-GU7i_IxY.js";
import { t as compareKeyOf } from "./rimify-DyJVZT0A.js";
import { t as liste_default } from "./liste-C_6qIdHp.js";
//#region resources/js/Components/Ui/ProductTile.vue?vue&type=script&setup=true&lang.ts
var ProductTile_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "ProductTile",
	__ssrInlineRender: true,
	props: {
		card: {},
		vehicle: { default: null },
		eager: {
			type: Boolean,
			default: false
		},
		prompt: {
			type: Boolean,
			default: false
		},
		compare: {
			type: Boolean,
			default: false
		},
		sizes: { default: "(min-width: 1280px) 306px, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 62vw" }
	},
	setup(__props) {
		/**
		* The product card, v2 (docs/design/sections/home-overhaul.md §1): one card everywhere a wheel is
		* listed. It shows the wheel as an object, names it, prices it per wheel with its legal line,
		* states the verdict when a vehicle is known, and offers one action — *Details ansehen*, the
		* card's only link, stretched over the whole card. The compare checkbox sits after it in the DOM,
		* above the stretched link, so a keyboard reaches the CTA and then the checkbox.
		*
		* With a vehicle chosen, the engine's verdict sits in the image corner, and a `CONDITIONAL`
		* verdict brings its Auflagen with it as sentences (R-15) — or, where they are a Gutachten's
		* paragraphs, their count and the way to their wording (D-197). Without a vehicle, no compatibility
		* claim is made at all. A size no document permits on the car is greyed and named as such for
		* assistive technology — never struck.
		*
		* The cut-out comes from the catalogue. When there is none, or it fails to load, the flat
		* technical drawing stands in without a caption — never a stock photo, never a drawing dressed
		* as one — and the card says so in `data-fallback` for the page gate that counts them.
		*/
		const tx = useShopText(liste_default);
		const terms = usePriceTerms();
		const props = __props;
		const href = (0, vue_exports.computed)(() => {
			const size = props.card.fitment?.openOn ?? null;
			return `/felgen/${props.card.slug}?ausfuehrung=${props.card.finishId}${size === null ? "" : `&groesse=${size}`}${props.card.fitment?.onlyAsSet ? "&modus=komplettrad" : ""}`;
		});
		const fullName = (0, vue_exports.computed)(() => `${props.card.brandName} ${props.card.modelName} ${props.card.finishName}`);
		const page = usePage();
		const enquiryHref = (0, vue_exports.computed)(() => props.card.inStock || !props.card.enquiry ? null : contactHref({
			subject: props.card.enquiry,
			from: page.url
		}));
		const failed = (0, vue_exports.ref)(false);
		(0, vue_exports.watch)(() => props.card.image, () => {
			failed.value = false;
		});
		const photo = (0, vue_exports.computed)(() => props.card.image && !failed.value ? props.card.image : null);
		const alt = (0, vue_exports.computed)(() => photo.value?.alt ?? `${props.card.brandName} ${props.card.modelName} in ${props.card.finishName}, Ansicht von vorn`);
		const armed = (0, vue_exports.ref)(false);
		const altReady = (0, vue_exports.ref)(false);
		const altFailed = (0, vue_exports.ref)(false);
		const hoverView = (0, vue_exports.computed)(() => armed.value && !altFailed.value ? photo.value?.views?.[0] ?? null : null);
		const tileRoot = (0, vue_exports.ref)(null);
		let watcher = null;
		(0, vue_exports.watch)(() => photo.value?.views?.[0]?.name, () => {
			altReady.value = false;
			altFailed.value = false;
		});
		let idle = null;
		(0, vue_exports.onMounted)(() => {
			if (!(typeof window.matchMedia === "function" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) || !photo.value?.views?.length || tileRoot.value === null || typeof IntersectionObserver !== "function") return;
			watcher = new IntersectionObserver((entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				watcher?.disconnect();
				const arm = () => {
					armed.value = true;
				};
				idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(arm, { timeout: 3e3 }) : window.setTimeout(arm, 1500);
			}, { rootMargin: "200px" });
			watcher.observe(tileRoot.value);
		});
		(0, vue_exports.onBeforeUnmount)(() => {
			watcher?.disconnect();
			if (idle !== null) {
				if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
				else window.clearTimeout(idle);
			}
		});
		const verdict = (0, vue_exports.computed)(() => {
			if (props.vehicle === null || props.card.fitment === null) return null;
			const { status = "PERMITTED", requiresEntry, conditions = [], conditionsVary = false, notesOnly = false, tyresOpen = false, wheelConditional = false } = props.card.fitment;
			const effective = status === "PERMITTED" && requiresEntry ? "CONDITIONAL" : status;
			const notes = effective === "CONDITIONAL" && notesOnly && !requiresEntry;
			return {
				status: effective,
				conditions: effective === "CONDITIONAL" && !notes ? conditions : [],
				vary: effective === "CONDITIONAL" && !notes && conditionsVary,
				notesOnly: notes,
				hint: props.card.fitment.hint ?? "yellow",
				tyresOpen: effective === "UNKNOWN" && tyresOpen ? `${wheelConditional ? "Felge freigegeben mit Auflagen" : "Felge freigegeben"}, Reifen noch nicht bestätigt – was fehlt, steht auf der Produktseite.` : null
			};
		});
		const conditionsWhole = (0, vue_exports.computed)(() => fitsWhole(verdict.value?.conditions ?? [], CARD_ROOM));
		const conditionsCounted = (0, vue_exports.computed)(() => `${countedDe(verdict.value?.conditions.length ?? 0)} – im Wortlaut auf der Produktseite.`);
		/** With a vehicle and the server's subset, each size knows whether a document permits it. */
		const sizedByVehicle = (0, vue_exports.computed)(() => props.vehicle !== null && Array.isArray(props.card.diametersFitting));
		const sizeList = (0, vue_exports.computed)(() => {
			const fitting = new Set(props.card.diametersFitting ?? []);
			return props.card.diameters.map((label) => ({
				label,
				none: sizedByVehicle.value && !fitting.has(label)
			}));
		});
		const sizesPlain = (0, vue_exports.computed)(() => props.card.diameters.length ? zoll(props.card.diameters) : "");
		const versionsText = (0, vue_exports.computed)(() => (props.card.versionCount ?? 0) > 1 ? `${props.card.versionCount}\u00A0Ausführungen` : "");
		const perWheel = (0, vue_exports.computed)(() => formatMoney(props.card.fromPriceCents));
		const store = props.compare ? useCompare() : null;
		const key = (0, vue_exports.computed)(() => compareKeyOf(props.card));
		const inCompare = (0, vue_exports.computed)(() => store?.has(key.value) ?? false);
		/** At the cap and not ticked: the input is disabled and the label explains through the toast. */
		const capped = (0, vue_exports.computed)(() => (store?.isFull ?? false) && !inCompare.value);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<article${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				ref_key: "tileRoot",
				ref: tileRoot,
				class: "tile",
				"data-demo": __props.card.isDemo ? "true" : void 0,
				"data-fallback": photo.value ? void 0 : "true"
			}, _attrs))} data-v-a3c1fc5a><div class="tile__media" data-v-a3c1fc5a>`);
			if (photo.value) _push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
				image: photo.value,
				alt: alt.value,
				sizes: __props.sizes,
				eager: __props.eager,
				prompt: __props.prompt,
				class: "tile__picture"
			}, null, _parent));
			else _push((0, server_renderer_exports.ssrRenderComponent)(WheelOutline_default, {
				spokes: __props.card.art.spokes,
				size: "60%"
			}, null, _parent));
			if (hoverView.value) _push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
				key: hoverView.value.name,
				image: hoverView.value,
				alt: "",
				sizes: __props.sizes,
				soon: "",
				class: ["tile__picture tile__media--alt", { "tile__media--ready": altReady.value }],
				"aria-hidden": "true"
			}, null, _parent));
			else _push(`<!---->`);
			if (verdict.value) _push((0, server_renderer_exports.ssrRenderComponent)(VerdictBadge_default, {
				status: verdict.value.status,
				"notes-only": verdict.value.notesOnly,
				hint: verdict.value.hint,
				class: "tile__badge"
			}, null, _parent));
			else _push(`<!---->`);
			_push(`</div><span class="tile__brand" translate="no" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(__props.card.brandName)}</span><h3 class="tile__title" data-v-a3c1fc5a>`);
			if (enquiryHref.value) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: href.value,
				class: "tile__name tile__name--link",
				translate: "no",
				"aria-label": `${fullName.value}: Details ansehen`,
				prefetch: ""
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(__props.card.modelName)}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.card.modelName), 1)];
				}),
				_: 1
			}, _parent));
			else _push(`<span class="tile__name" translate="no" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(__props.card.modelName)}</span>`);
			_push(`</h3>`);
			if (__props.card.statedRating) _push(`<p class="tile__stars" data-stated-rating data-v-a3c1fc5a><span class="tile__stars-glyph" aria-hidden="true" data-v-a3c1fc5a>★</span> <span class="num" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(__props.card.statedRating.label)}</span><span class="tile__stars-note" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(" – " + __props.card.statedRating.disclosure)}</span></p>`);
			else _push(`<!---->`);
			_push(`<span class="tile__meta" data-v-a3c1fc5a><span class="tile__finish" translate="no" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(__props.card.finishName)}</span>`);
			if (__props.card.diameters.length) _push(`<span class="tile__sep" aria-hidden="true" data-v-a3c1fc5a> · </span>`);
			else _push(`<!---->`);
			if (sizedByVehicle.value && __props.card.diameters.length) {
				_push(`<span class="tile__sizes num" translate="no" data-v-a3c1fc5a><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(sizeList.value, (size, i) => {
					_push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(i > 0 ? " · " : "")}<span class="${(0, server_renderer_exports.ssrRenderClass)({ "tile__size--none": size.none })}" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(size.label)}`);
					if (size.none) _push(`<span class="visually-hidden" translate="yes" data-v-a3c1fc5a> (für dein Fahrzeug nicht bestätigt)</span>`);
					else _push(`<!---->`);
					_push(`</span><!--]-->`);
				});
				_push(`<!--]-->${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(" "))}Zoll`);
				if (versionsText.value) _push(`<span class="tile__versions" translate="yes" data-v-a3c1fc5a><span class="tile__versions-sep" data-v-a3c1fc5a> · </span>${(0, server_renderer_exports.ssrInterpolate)(versionsText.value)}</span>`);
				else _push(`<!---->`);
				_push(`</span>`);
			} else if (sizesPlain.value) {
				_push(`<span class="tile__sizes num" translate="no" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(sizesPlain.value)}`);
				if (versionsText.value) _push(`<span class="tile__versions" translate="yes" data-v-a3c1fc5a><span class="tile__versions-sep" data-v-a3c1fc5a> · </span>${(0, server_renderer_exports.ssrInterpolate)(versionsText.value)}</span>`);
				else _push(`<!---->`);
				_push(`</span>`);
			} else _push(`<!---->`);
			_push(`</span>`);
			if (__props.card.fitment?.onlyAsSet) _push(`<p class="tile__set" data-only-set data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.nur-als-komplettraeder-vorne-und"))}</p>`);
			else _push(`<!---->`);
			if (__props.card.fitment?.setPrice) {
				_push(`<p class="tile__price" data-v-a3c1fc5a>`);
				if (__props.card.fitment.setPriceFrom) _push(`<!--[-->ab <!--]-->`);
				else _push(`<!---->`);
				_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, {
					text: __props.card.fitment.setPrice,
					whole: ""
				}, null, _parent));
				_push(` <small data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.fuer-4-felgen"))}</small></p>`);
			} else {
				_push(`<p class="tile__price" data-v-a3c1fc5a>ab `);
				_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, {
					text: perWheel.value,
					whole: ""
				}, null, _parent));
				_push(` <small data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.pro-felge"))}</small></p>`);
			}
			_push(`<span class="tile__legal" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(terms).note)}</span>`);
			if (verdict.value && verdict.value.conditions.length) {
				_push(`<!--[-->`);
				if (conditionsWhole.value) {
					_push(`<ul class="tile__conditions" data-v-a3c1fc5a><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(verdict.value.conditions, (condition) => {
						_push(`<li data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(condition)}</li>`);
					});
					_push(`<!--]--></ul>`);
				} else _push(`<p class="tile__vary" data-conditions="counted" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(conditionsCounted.value)}</p>`);
				_push(`<!--]-->`);
			} else _push(`<!---->`);
			if (verdict.value && verdict.value.vary) _push(`<p class="tile__vary" data-v-a3c1fc5a>Weitere Auflagen je nach Größe – auf der Produktseite.</p>`);
			else _push(`<!---->`);
			if (verdict.value && verdict.value.notesOnly) _push(`<p class="tile__vary" data-v-a3c1fc5a>Mit Hinweisen aus dem Gutachten – auf der Produktseite.</p>`);
			else _push(`<!---->`);
			if (verdict.value && verdict.value.tyresOpen) _push(`<p class="tile__vary" data-tyres="open" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)(verdict.value.tyresOpen)}</p>`);
			else _push(`<!---->`);
			if (!__props.card.inStock) _push(`<span class="stock stock--out" data-v-a3c1fc5a>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.nicht-verfuegbar"))}</span>`);
			else _push(`<!---->`);
			_push(`<div class="tile__actions" data-v-a3c1fc5a>`);
			if (enquiryHref.value) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: enquiryHref.value,
				class: "tile__enquiry btn btn--primary btn--sm",
				"aria-label": `${fullName.value}: Anfrage zur Verfügbarkeit`
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.anfrage"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.anfrage")), 1)];
				}),
				_: 1
			}, _parent));
			else _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
				href: href.value,
				class: "tile__cta btn btn--primary btn--sm",
				"aria-label": `${fullName.value}: Details ansehen`,
				prefetch: ""
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.details-ansehen"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("liste.details-ansehen")), 1)];
				}),
				_: 1
			}, _parent));
			if (__props.compare) _push(`<label class="${(0, server_renderer_exports.ssrRenderClass)([{ "tile__compare--full": capped.value }, "tile__compare"])}" data-v-a3c1fc5a><input type="checkbox" class="tile__compare-input" name="vergleich"${(0, server_renderer_exports.ssrRenderAttr)("value", key.value)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(inCompare.value) ? " checked" : ""}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(capped.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-label", `${fullName.value} vergleichen`)} data-v-a3c1fc5a> ${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("liste.vergleichen") + " ")}</label>`);
			else _push(`<!---->`);
			_push(`</div></article>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Ui/ProductTile.vue
var _sfc_setup = ProductTile_vue_vue_type_script_setup_true_lang_default.setup;
ProductTile_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Ui/ProductTile.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ProductTile_default = /*#__PURE__*/ _plugin_vue_export_helper_default(ProductTile_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-a3c1fc5a"]]);
//#endregion
export { ProductTile_default as t };
