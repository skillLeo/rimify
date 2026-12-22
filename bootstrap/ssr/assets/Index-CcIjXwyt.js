import { C as useShared, g as usePriceTerms, l as contactHref, w as claimBottomEdge } from "./useShopFeedback-BhAW00fy.js";
import { a as link_default, d as vue_exports, i as head_default, l as router, o as useForm, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as formatMoney } from "./num-Br8qlecZ.js";
import { t as Picture_default } from "./Picture-BPIkDQNa.js";
import { t as StepBar_default } from "./StepBar-W5cSEwAj.js";
import { t as AppLayout_default } from "./AppLayout-DEKlrHCD.js";
import { c as priceWith, i as freeStandardColour, n as extrasHint, o as initialExtras, r as flowSum, s as offerOf, t as chosenSet } from "./komplettradFlow-DiG_KwLb.js";
import { n as KomplettradRefusal_default } from "./basketAdd-C_trgO7r.js";
import { t as RimifyCheckBox_default } from "./RimifyCheckBox-aj5DiXhg.js";
import { t as ProductPhoto_default } from "./ProductPhoto-CExXv1RE.js";
import { t as komplettrad_default } from "./komplettrad-DcV2XTLP.js";
import { t as AxleRow_default } from "./AxleRow-Dydr8qJT.js";
import { t as TyreDetails_default } from "./TyreDetails-DEHajpTO.js";
//#region resources/js/Pages/Komplettrad/Index.vue?vue&type=script&setup=true&lang.ts
var PAIR_TILES = 8;
var Index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		product: {},
		config: {},
		options: {},
		achsen: {},
		checkTexts: {},
		mounting: {},
		schritt: {},
		inBasket: {},
		rimChoices: {}
	},
	setup(__props) {
		/**
		* The Komplettrad, step by step (the Gutachten rework §9): 1 Reifen, as tiles with pictures, filters and more on request, 2 Extras,
		* nothing chosen for the customer, 3 Warenkorb. The address names the step, so Back goes one step back and a link opens the step it
		* names. What was chosen stays for this version in this browser's session.
		*
		* Since D-489 (the client's round of 18.11.2026, item 5) there is no step „Felge“: it only repeated the rim chosen on the product
		* page. What it held moved into the tyre step — the rim in one line with its photo and price, the other dimensions to switch to
		* (D-488), „Andere Ausführung wählen“, a refusal with its way on — and „Zurück“ there leads to the product page, the rim in the
		* address. The RIMIFY-Check for the sizes chosen stands right above „Weiter“ (D-488), and again, whole, in the last step.
		*
		* Nothing here decides whether a tyre may be fitted: only what the server sent is a card (TyreEligibility, R-13), and the basket asks
		* the engine again on the add (R-11). Every figure is the server's.
		*/
		const tx = useShopText(komplettrad_default);
		const props = __props;
		const STEPS = [
			"Reifen",
			"Extras",
			"Warenkorb"
		];
		const STEP_NAMES = [
			"reifen",
			"extras",
			"warenkorb"
		];
		const shared = useShared();
		const terms = usePriceTerms();
		const page = usePage();
		const offer = (0, vue_exports.computed)(() => offerOf(props.config, {}));
		const tpms = (0, vue_exports.computed)(() => props.options?.tpms ?? null);
		const colours = (0, vue_exports.computed)(() => props.options?.colours ?? []);
		const productHref = (0, vue_exports.computed)(() => `/felgen/${props.product.slug}?ausfuehrung=${props.product.finishId}&groesse=${props.config.id}${props.config.rearId ? `&satz=${props.config.id}-${props.config.rearId}` : ""}&modus=komplettrad`);
		const canGoOn = (0, vue_exports.computed)(() => props.config.inStock && offer.value.refusal === null);
		const start = initialExtras();
		const colourId = (0, vue_exports.ref)(start.colourId);
		const rdks = (0, vue_exports.ref)(start.rdks);
		const mode = (0, vue_exports.computed)(() => props.achsen.mode ?? (offer.value.same.length > 0 ? "same" : "mixed"));
		const pair = (0, vue_exports.computed)(() => offer.value.pairs.find((item) => item.slug === props.achsen.pair) ?? null);
		const rows = (0, vue_exports.computed)(() => props.achsen.rows);
		const chosen = (0, vue_exports.computed)(() => chosenSet(rows.value, pair.value, props.achsen.photos));
		const chosenKey = (0, vue_exports.computed)(() => chosen.value?.key ?? null);
		const loading = (0, vue_exports.ref)(false);
		const colour = (0, vue_exports.computed)(() => colours.value.find((item) => item.id === colourId.value) ?? null);
		const standardColour = (0, vue_exports.computed)(() => freeStandardColour(colours.value));
		const shownColour = (0, vue_exports.computed)(() => colour.value ?? standardColour.value);
		const extrasOpen = (0, vue_exports.computed)(() => extrasHint(tpms.value, rdks.value, colours.value, colourId.value));
		const rimChoices = (0, vue_exports.computed)(() => props.rimChoices ?? []);
		const currentRim = (0, vue_exports.computed)(() => rimChoices.value.find((choice) => choice.current) ?? null);
		const checkFor = (0, vue_exports.computed)(() => {
			if (mode.value === "mixed") return pair.value?.answer ? {
				answer: pair.value.answer,
				sizes: pairLine(pair.value)
			} : null;
			const row = rows.value[0] ?? null;
			const answer = row?.chosen?.answer ?? row?.answer ?? null;
			return answer ? {
				answer,
				sizes: answer.chosen ?? row?.size ?? ""
			} : null;
		});
		const STANDING_WORD = {
			auflagen: "Mit Auflagen",
			hinweise: "Mit Hinweisen",
			keine: "Ohne Auflagen"
		};
		function standingOf(answer) {
			return answer?.standing ?? null;
		}
		function toneOf(answer) {
			const standing = standingOf(answer);
			if (standing === "auflagen") return answer?.hint ?? "yellow";
			return standing === "keine" ? "green" : "quiet";
		}
		const filtersOpen = (0, vue_exports.ref)(false);
		const seasons = (0, vue_exports.computed)(() => props.achsen.facets.seasons);
		const brands = (0, vue_exports.computed)(() => props.achsen.facets.brands);
		const filter = (0, vue_exports.computed)(() => props.achsen.filter);
		const filterable = (0, vue_exports.computed)(() => seasons.value.length > 0 || brands.value.length > 1);
		const filtersOn = (0, vue_exports.computed)(() => filter.value.brands.length);
		const detailsCard = (0, vue_exports.ref)(null);
		const detailsOpen = (0, vue_exports.ref)(false);
		const front = (0, vue_exports.computed)(() => rows.value.find((row) => row.axle === "vorne")?.chosen ?? null);
		const tyreGone = (0, vue_exports.computed)(() => props.achsen.gone);
		function stepUrl(change) {
			const url = new URL(window.location.href);
			for (const [key, value] of Object.entries(change)) if (value === null || value === "") url.searchParams.delete(key);
			else url.searchParams.set(key, value);
			return url.pathname + url.search;
		}
		const FIRST_PAGES = {
			seite: null,
			seite_vorne: null,
			seite_hinten: null
		};
		function reload(change, focus = null) {
			loading.value = true;
			router.get(stepUrl(change), {}, {
				only: ["achsen"],
				preserveState: true,
				preserveScroll: true,
				replace: true,
				onFinish: () => {
					loading.value = false;
					if (focus !== null) (0, vue_exports.nextTick)(() => document.querySelector(focus)?.focus({ preventScroll: true }));
				}
			});
		}
		const PAGE_PARAM = {
			alle: "seite",
			vorne: "seite_vorne",
			hinten: "seite_hinten"
		};
		const TYRE_PARAM = {
			alle: "reifen",
			vorne: "reifen_vorne",
			hinten: "reifen_hinten"
		};
		function more(row) {
			const at = row.tyres.length + (row.chosen !== null && !row.tyres.some((tyre) => tyre.id === row.chosen?.id) ? 1 : 0);
			reload({ [PAGE_PARAM[row.axle]]: String(row.pages + 1) }, `#kf-axle-${row.axle} [data-tyre-card]:nth-of-type(${at + 1}) input`);
		}
		function choose(row, tyre) {
			const next = rows.value.map((item) => item.axle === row.axle ? {
				...item,
				chosen: tyre
			} : item);
			const rear = next.find((item) => item.axle === "hinten") ?? null;
			const dropRear = row.axle === "vorne" && rear?.chosen != null && (tyre.match === null || tyre.match !== rear.chosen.match);
			const rowsNow = dropRear ? next.map((item) => item.axle === "hinten" ? {
				...item,
				chosen: null
			} : item) : next;
			router.replace({
				url: stepUrl({
					[TYRE_PARAM[row.axle]]: String(tyre.id),
					...dropRear ? { reifen_hinten: null } : {}
				}),
				preserveScroll: true,
				preserveState: true,
				props: (current) => ({
					...current,
					achsen: {
						...current.achsen,
						rows: rowsNow,
						gone: false
					}
				})
			});
		}
		const detailsOf = (0, vue_exports.ref)(null);
		const detailsChosen = (0, vue_exports.computed)(() => detailsOf.value !== null && rows.value.find((row) => row.axle === detailsOf.value?.row.axle)?.chosen?.id === detailsOf.value.tyre.id);
		function openDetails(row, card, tyre, blocked) {
			detailsCard.value = card;
			detailsOf.value = {
				row,
				tyre,
				blocked
			};
			detailsOpen.value = true;
		}
		function chooseFromDetails() {
			if (detailsOf.value !== null && !detailsOf.value.blocked) choose(detailsOf.value.row, detailsOf.value.tyre);
		}
		const openHint = (0, vue_exports.computed)(() => {
			const open = rows.value.filter((row) => row.chosen === null);
			if (open.length === 0 || rows.value.length === 0) return null;
			return open.length === rows.value.length && rows.value.length > 1 ? "Wähl für jede Achse einen Reifen." : rows.value.length === 1 ? "Wähl zuerst einen Reifen." : `Wähl noch einen Reifen für die ${open[0].title}.`;
		});
		function pairLine(item) {
			return item.sameSize === true ? `vorne und hinten ${item.front}` : `vorne ${item.front} · hinten ${item.rear}`;
		}
		function allowed(to) {
			if (to >= 1 && (!canGoOn.value || chosen.value === null)) return 0;
			return to >= 2 && extrasOpen.value !== null ? 1 : to;
		}
		const step = (0, vue_exports.ref)(allowed((props.schritt ?? 1) - 1));
		const reached = (0, vue_exports.ref)(step.value);
		const settled = (0, vue_exports.ref)((props.schritt ?? 1) <= 1);
		(0, vue_exports.watch)(() => allowed(step.value), (fit) => {
			step.value = fit;
		});
		(0, vue_exports.watch)([colours, tpms], () => {
			if (colourId.value !== null && !colours.value.some((item) => item.id === colourId.value)) colourId.value = null;
			if (rdks.value === "ja" && tpms.value?.available !== true) rdks.value = null;
		});
		(0, vue_exports.watch)(() => shared.value.vehicle?.id, () => {
			colourId.value = null;
			rdks.value = null;
			reload({
				reifen: null,
				reifen_vorne: null,
				reifen_hinten: null,
				...FIRST_PAGES
			});
		});
		(0, vue_exports.watch)(() => props.schritt, (now) => {
			step.value = allowed((now ?? 1) - 1);
			reached.value = Math.max(reached.value, step.value);
		});
		const STORE_KEY = (0, vue_exports.computed)(() => `rimify-komplettrad-${props.config.id}-${props.config.rearId ?? ""}-${shared.value.vehicle?.id ?? "ohne"}`);
		function go(to) {
			step.value = allowed(to);
			reached.value = Math.max(reached.value, step.value);
			const url = new URL(window.location.href);
			url.searchParams.set("schritt", STEP_NAMES[step.value] ?? "reifen");
			router.push({
				url: url.pathname + url.search,
				preserveScroll: true,
				preserveState: true,
				props: (current) => ({
					...current,
					schritt: step.value + 1
				})
			});
			window.scrollTo({ top: 0 });
			(0, vue_exports.nextTick)(() => document.querySelector(".kf-step__title")?.focus({ preventScroll: true }));
		}
		(0, vue_exports.onMounted)(() => {
			try {
				const saved = JSON.parse(sessionStorage.getItem(STORE_KEY.value) ?? "null");
				if (saved !== null) {
					colourId.value = colours.value.some((item) => item.id === saved.colour) ? saved.colour : null;
					rdks.value = saved.rdks === "nein" || saved.rdks === "ja" && tpms.value?.available === true ? saved.rdks : null;
					reached.value = Math.max(reached.value, saved.reached ?? 0);
				}
			} catch {}
			step.value = allowed((props.schritt ?? 1) - 1);
			reached.value = Math.max(reached.value, step.value);
			settled.value = true;
			(0, vue_exports.watch)([
				colourId,
				rdks,
				reached
			], () => {
				try {
					sessionStorage.setItem(STORE_KEY.value, JSON.stringify({
						colour: colourId.value,
						rdks: rdks.value,
						reached: reached.value
					}));
				} catch {}
			});
		});
		const held = (0, vue_exports.computed)(() => {
			const card = chosen.value;
			return card !== null && props.inBasket.keys.includes(`wheel:${props.config.id}${props.config.rearId ? `:satz:${props.config.rearId}` : ""}:tyre:${card.frontTyreId}${card.rearTyreId === null ? "" : `:rear:${card.rearTyreId}`}`);
		});
		const rdksShared = (0, vue_exports.computed)(() => {
			const wheels = props.inBasket.wheels;
			const before = tpms.value?.choice === "ja" ? "Mit RDKS-Sensoren" : tpms.value?.choice === "nein" ? "Ohne RDKS-Sensoren" : null;
			if (wheels === 0) return null;
			return before === null ? `Deine Antwort gilt auch für die ${wheels} Räder in deinem Warenkorb.` : `Für die ${wheels} Räder in deinem Warenkorb steht „${before}“. Deine Antwort hier gilt für alle Räder im Warenkorb.`;
		});
		const rdksNote = (0, vue_exports.computed)(() => {
			const wheels = props.inBasket.wheels;
			if (wheels === 0 || rdks.value === null) return null;
			if (rdks.value === "ja") return `Die Sensoren für die ${wheels} Räder, die schon im Warenkorb liegen, sind in der Summe enthalten.`;
			return tpms.value?.choice === "ja" ? `Ohne RDKS-Sensoren gilt auch für die ${wheels} Räder, die schon im Warenkorb liegen.` : null;
		});
		const sum = (0, vue_exports.computed)(() => chosen.value ? flowSum(props.config, chosen.value, props.mounting, shownColour.value, tpms.value, rdks.value, props.inBasket.wheels) : null);
		const basket = useForm({
			kind: "WHEEL",
			wheelConfigId: props.config.id,
			rearWheelConfigId: props.config.rearId ?? null,
			tyreVariantId: null,
			rearTyreVariantId: null,
			weightColourId: null,
			rdks: null,
			quantity: 4,
			vehicleId: null
		});
		const offline = (0, vue_exports.ref)(false);
		const addError = (0, vue_exports.computed)(() => {
			const errors = basket.errors;
			return errors.tyreVariantId ?? errors.rearTyreVariantId ?? errors.wheelConfigId ?? errors.quantity ?? errors.weightColourId ?? errors.rdks ?? (offline.value ? "Keine Verbindung – es wurde nichts in den Warenkorb gelegt. Versuch es gleich noch einmal." : null);
		});
		(0, vue_exports.watch)([
			chosenKey,
			colourId,
			rdks
		], () => basket.clearErrors());
		claimBottomEdge(() => true);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: `Komplettrad: ${__props.product.brandName} ${__props.product.modelName}` }, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`<meta head-key="robots" name="robots" content="noindex" data-v-0507334f${_scopeId}>`);
					else return [(0, vue_exports.createVNode)("meta", {
						"head-key": "robots",
						name: "robots",
						content: "noindex"
					})];
				}),
				_: 1
			}, _parent));
			_push(`<section class="section--tight" data-v-0507334f><div class="container kf" data-v-0507334f><header class="kf-head" data-v-0507334f><h1 class="h1" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.komplettrad"))}`);
			if ((0, vue_exports.unref)(shared).vehicle) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("komplettrad.fuer-fahrzeug", { fahrzeug: (0, vue_exports.unref)(shared).vehicle.short }))}<!--]-->`);
			else _push(`<!---->`);
			_push(`</h1>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(StepBar_default, {
				steps: STEPS,
				current: step.value,
				reached: reached.value,
				label: (0, vue_exports.unref)(tx)("komplettrad.schritte-zum-komplettrad"),
				onGo: go
			}, null, _parent));
			_push(`</header>`);
			if (addError.value && step.value !== 2) {
				_push(`<p class="notice notice--bad" role="alert" data-v-0507334f>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "warning",
					size: 20
				}, null, _parent));
				_push(`<span data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(addError.value)}</span></p>`);
			} else _push(`<!---->`);
			if (!settled.value) _push(`<p class="kf-loading" role="status" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.wird-geladen"))}</p>`);
			else if (step.value === 0) {
				_push(`<section class="kf-step" aria-labelledby="kf-tyres-h" data-v-0507334f><div class="kf-rim" data-kf-rim data-v-0507334f><div class="well kf-rim__well" data-v-0507334f>`);
				if (__props.product.image) _push((0, server_renderer_exports.ssrRenderComponent)(Picture_default, {
					image: __props.product.image,
					alt: `${__props.product.brandName} ${__props.product.modelName} in ${__props.product.finishName}`,
					sizes: "64px"
				}, null, _parent));
				else _push((0, server_renderer_exports.ssrRenderComponent)(ProductPhoto_default, {
					spokes: __props.product.art.spokes,
					finish: __props.product.art.finish,
					size: 64,
					note: false
				}, null, _parent));
				_push(`</div><div class="kf-rim__facts" data-v-0507334f><p class="kf-rim__name" translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(__props.product.brandName)} ${(0, server_renderer_exports.ssrInterpolate)(__props.product.modelName)} · ${(0, server_renderer_exports.ssrInterpolate)(__props.product.finishName)}</p>`);
				if (rimChoices.value.length > 1) {
					_push(`<div class="kf-rim__choice" data-v-0507334f><label class="kf-rim__label" for="kf-rim" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.felge"))}</label><select id="kf-rim" class="input kf-rim__select"${(0, server_renderer_exports.ssrRenderAttr)("value", currentRim.value?.href ?? "")} data-v-0507334f>`);
					if (currentRim.value === null) _push(`<option value="" disabled data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(__props.config.setAxles ? __props.config.setAxles.join(" · ") : __props.config.sizeLabel)}</option>`);
					else _push(`<!---->`);
					_push(`<!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(rimChoices.value, (choice) => {
						_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", choice.href)} data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(choice.set ? `Satz: ${choice.label}` : choice.label)}</option>`);
					});
					_push(`<!--]--></select></div>`);
				} else {
					_push(`<!--[--><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.config.setAxles ?? [], (axle) => {
						_push(`<p class="kf-rim__spec" translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(axle)}</p>`);
					});
					_push(`<!--]-->`);
					if (!__props.config.setAxles) _push(`<p class="kf-rim__spec" translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(__props.config.fullLabel)}</p>`);
					else _push(`<!---->`);
					_push(`<!--]-->`);
				}
				if (__props.config.priceForFour) {
					_push(`<p class="kf-rim__spec" data-v-0507334f><span translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(__props.config.priceForFour)}</span> für 4 Felgen`);
					if (__props.config.setPriceNote) _push(`<!--[-->: <span translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(__props.config.setPriceNote)}</span><!--]-->`);
					else _push(`<!---->`);
					_push(`</p>`);
				} else _push(`<!---->`);
				_push(`</div>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					class: "link kf-link kf-rim__other",
					href: productHref.value
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.andere-ausfuehrung-waehlen"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("komplettrad.andere-ausfuehrung-waehlen")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div><div class="kf-step__head" data-v-0507334f><h2 id="kf-tyres-h" class="h3 kf-step__title" tabindex="-1" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.reifen-waehlen"))}</h2></div>`);
				if (offer.value.refusal) _push((0, server_renderer_exports.ssrRenderComponent)(KomplettradRefusal_default, {
					sentence: offer.value.refusal,
					code: offer.value.refusalCode
				}, null, _parent));
				else if (!__props.config.inStock) {
					_push(`<p class="notice" role="status" data-rim-out data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "info",
						size: 20
					}, null, _parent));
					_push(`<span data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.diese-felge-ist-gerade-nicht"))}</span></p>`);
				} else _push(`<!---->`);
				if (tyreGone.value) {
					_push(`<p class="notice notice--bad" role="alert" data-tyre-gone data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "warning",
						size: 20
					}, null, _parent));
					_push(`<span data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.der-gewaehlte-reifen-ist-gerade"))}</span></p>`);
				} else _push(`<!---->`);
				if (__props.achsen.modes.same && __props.achsen.modes.mixed) {
					_push(`<fieldset class="kf-mode" data-v-0507334f><legend class="label kf-mode__legend" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.bereifung"))}</legend><label class="${(0, server_renderer_exports.ssrRenderClass)([{ "kf-opt--on": mode.value === "same" }, "kf-opt"])}" data-v-0507334f><input class="visually-hidden" type="radio" name="kf-mode" value="same"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(mode.value === "same") ? " checked" : ""} data-v-0507334f><span class="kf-opt__name" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.vorne-und-hinten-gleich"))}</span><span class="kf-opt__sub" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.4-gleiche-reifen"))}</span><span class="kf-opt__check" aria-hidden="true" data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "check",
						size: 20
					}, null, _parent));
					_push(`</span></label><label class="${(0, server_renderer_exports.ssrRenderClass)([{ "kf-opt--on": mode.value === "mixed" }, "kf-opt"])}" data-v-0507334f><input class="visually-hidden" type="radio" name="kf-mode" value="mixed"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(mode.value === "mixed") ? " checked" : ""} data-v-0507334f><span class="kf-opt__name" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.vorne-und-hinten-verschieden"))}</span><span class="kf-opt__sub" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.2-vorne-2-hinten"))}</span><span class="kf-opt__check" aria-hidden="true" data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "check",
						size: 20
					}, null, _parent));
					_push(`</span></label></fieldset>`);
				} else if (__props.achsen.modes.same && offer.value.mixedRefusal) _push(`<p class="small quiet kf-measure" data-v-0507334f>Vorne und hinten verschieden: ${(0, server_renderer_exports.ssrInterpolate)(offer.value.mixedRefusal)}</p>`);
				else _push(`<!---->`);
				if (mode.value === "mixed" && offer.value.pairs.length > 1 && offer.value.pairs.length <= PAIR_TILES) {
					_push(`<fieldset class="kf-mode kf-pairs" data-v-0507334f><legend class="label kf-mode__legend" data-v-0507334f>Kombination aus dem Gutachten</legend><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(offer.value.pairs, (item) => {
						_push(`<label class="${(0, server_renderer_exports.ssrRenderClass)([{ "kf-opt--on": item.slug === __props.achsen.pair }, "kf-opt kf-pair"])}" data-v-0507334f><input class="visually-hidden" type="radio" name="kf-pair"${(0, server_renderer_exports.ssrRenderAttr)("value", item.slug)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(item.slug === __props.achsen.pair) ? " checked" : ""} data-v-0507334f><span class="kf-opt__name" translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(pairLine(item))}</span><span class="kf-opt__sub" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.kombination-nr-nummer", { nummer: item.number }))}</span>`);
						if (standingOf(item.answer)) _push(`<span class="${(0, server_renderer_exports.ssrRenderClass)([`kf-opt__tag--${toneOf(item.answer)}`, "kf-opt__tag"])}" data-standing data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(STANDING_WORD[standingOf(item.answer)])}</span>`);
						else _push(`<!---->`);
						_push(`<span class="kf-opt__check" aria-hidden="true" data-v-0507334f>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
							name: "check",
							size: 20
						}, null, _parent));
						_push(`</span></label>`);
					});
					_push(`<!--]--></fieldset>`);
				} else if (mode.value === "mixed" && offer.value.pairs.length > PAIR_TILES) {
					_push(`<div class="kf-pairlist" data-v-0507334f><label class="label" for="kf-pair" data-v-0507334f>Kombination aus dem Gutachten</label><select id="kf-pair" class="input"${(0, server_renderer_exports.ssrRenderAttr)("value", __props.achsen.pair ?? "")} data-v-0507334f><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(offer.value.pairs, (item) => {
						_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", item.slug)} data-v-0507334f>Nr. ${(0, server_renderer_exports.ssrInterpolate)(item.number)} · ${(0, server_renderer_exports.ssrInterpolate)(pairLine(item))}`);
						if (standingOf(item.answer)) _push(`<!--[--> · ${(0, server_renderer_exports.ssrInterpolate)(STANDING_WORD[standingOf(item.answer)])}<!--]-->`);
						else _push(`<!---->`);
						_push(`</option>`);
					});
					_push(`<!--]--></select></div>`);
				} else if (mode.value === "mixed" && pair.value) {
					_push(`<p class="kf-onepair" data-v-0507334f>`);
					if (pair.value.sameSize) _push(`<!--[-->Vorne und hinten <span class="kf-size" translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(pair.value.front)}</span><!--]-->`);
					else _push(`<!--[-->Vorne <span class="kf-size" translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(pair.value.front)}</span> · hinten <span class="kf-size" translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(pair.value.rear)}</span><!--]-->`);
					_push(`</p>`);
				} else _push(`<!---->`);
				if (mode.value === "mixed" && pair.value) {
					_push(`<p class="small quiet kf-source" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.kombination-nr-nummer-2", { nummer: pair.value.number }))}`);
					if (offer.value.sourcePage) _push(`<!--[--> im Gutachten, Seite ${(0, server_renderer_exports.ssrInterpolate)(offer.value.sourcePage)}<!--]-->`);
					else _push(`<!---->`);
					_push(`</p>`);
				} else _push(`<!---->`);
				if (checkFor.value && (0, vue_exports.unref)(shared).vehicle) _push((0, server_renderer_exports.ssrRenderComponent)(RimifyCheckBox_default, {
					class: "kf-check",
					verdict: __props.config.verdict ?? null,
					vehicle: (0, vue_exports.unref)(shared).vehicle,
					texts: __props.checkTexts ?? {},
					combination: checkFor.value
				}, null, _parent));
				else _push(`<!---->`);
				if (mode.value === "mixed" && pair.value && !pair.value.hasSet) {
					_push(`<p class="notice kf-noset" data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "info",
						size: 20
					}, null, _parent));
					_push(`<span data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(pair.value.noSet ?? "Reifen für diese Kombination können wir dir gerade nicht anbieten. Die Felge allein kannst du bestellen.")}</span></p>`);
				} else _push(`<!---->`);
				if (rows.value.length > 0) {
					_push(`<!--[-->`);
					if (filterable.value) {
						_push(`<button class="btn btn--secondary kf-filters__toggle" type="button" aria-controls="kf-filters"${(0, server_renderer_exports.ssrRenderAttr)("aria-expanded", filtersOpen.value)} data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.filter"))}`);
						if (filtersOn.value > 0) _push(`<!--[--> (${(0, server_renderer_exports.ssrInterpolate)(filtersOn.value)})<!--]-->`);
						else _push(`<!---->`);
						_push(`</button>`);
					} else _push(`<!---->`);
					_push(`<div class="kf-filters" data-v-0507334f>`);
					if (filterable.value) {
						_push(`<div id="kf-filters" class="${(0, server_renderer_exports.ssrRenderClass)([{ "kf-filters--open": filtersOpen.value }, "kf-filters__groups"])}" data-v-0507334f>`);
						if (seasons.value.length > 0) {
							_push(`<div class="kf-filter" role="radiogroup" aria-label="Saison" data-v-0507334f><span class="kf-filter__label" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.saison"))}</span><!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(seasons.value, (item) => {
								_push(`<button class="${(0, server_renderer_exports.ssrRenderClass)([{ "chip--on": filter.value.season === item.value }, "chip"])}" type="button" role="radio"${(0, server_renderer_exports.ssrRenderAttr)("aria-checked", filter.value.season === item.value)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(loading.value || !item.available) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("title", item.available ? void 0 : "Nicht für beide Achsen lieferbar")} data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(item.label)}</button>`);
							});
							_push(`<!--]--></div>`);
						} else _push(`<!---->`);
						if (brands.value.length > 1) {
							_push(`<div class="kf-filter" role="group" aria-label="Marke" data-v-0507334f><span class="kf-filter__label" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.marke"))}</span><!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(brands.value, (brand) => {
								_push(`<button class="chip" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-pressed", filter.value.brands.includes(brand))}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(loading.value) ? " disabled" : ""} translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(brand)}</button>`);
							});
							_push(`<!--]--></div>`);
						} else _push(`<!---->`);
						_push(`</div>`);
					} else _push(`<!---->`);
					_push(`<label class="kf-sort" data-v-0507334f><span class="kf-sort__label" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.sortieren"))}</span><select class="input kf-sort__select"${(0, server_renderer_exports.ssrRenderAttr)("value", filter.value.sort)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(loading.value) ? " disabled" : ""} data-v-0507334f><option value="preis-auf" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.preis-aufsteigend"))}</option><option value="preis-ab" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.preis-absteigend"))}</option><option value="marke" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.marke-a-z"))}</option></select></label></div><div id="kf-rows" class="kf-rows" tabindex="-1" data-v-0507334f><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(rows.value, (row) => {
						_push((0, server_renderer_exports.ssrRenderComponent)(AxleRow_default, {
							key: row.axle,
							row,
							photos: __props.achsen.photos,
							"page-size": __props.achsen.pageSize,
							partner: row.axle === "hinten" ? front.value : null,
							loading: loading.value,
							"papers-exempt": __props.config.verdict?.papersExempt === true,
							onChoose: ($event) => choose(row, $event),
							onMore: ($event) => more(row),
							onDetails: (card, tyre, blocked) => openDetails(row, card, tyre, blocked)
						}, null, _parent));
					});
					_push(`<!--]--></div>`);
					if (filtersOn.value > 0 && rows.value.every((row) => row.total === 0)) _push(`<p class="kf-empty" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.kein-reifen-passt-zu-diesen"))} <button class="link" type="button" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.filter-zuruecksetzen"))}</button></p>`);
					else _push(`<!---->`);
					_push(`<div class="kf-sum" data-step-summary data-v-0507334f><dl class="kf-sum__rows" data-v-0507334f><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(rows.value, (row) => {
						_push(`<div class="kf-sum__row" data-v-0507334f><dt data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(row.axle === "alle" ? "Reifen" : row.title)}</dt>`);
						if (row.chosen) _push(`<dd translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(row.chosen.brandName)} ${(0, server_renderer_exports.ssrInterpolate)(row.chosen.name)} · ${(0, server_renderer_exports.ssrInterpolate)(row.chosen.sizeLabel)}</dd>`);
						else _push(`<dd class="quiet" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.noch-nicht-gewaehlt"))}</dd>`);
						_push(`<dd class="kf-sum__price" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(row.chosen ? `${row.count} × ${row.chosen.tyrePrice}` : "")}</dd></div>`);
					});
					_push(`<!--]--></dl>`);
					if (chosen.value) _push(`<p class="kf-sum__total" data-v-0507334f><span data-v-0507334f>Reifen zusammen <strong translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(chosen.value.set)}</strong></span><span data-v-0507334f>Komplettrad mit Felgen und Montage <strong translate="no" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(priceWith)(chosen.value, shownColour.value?.id ?? null).forFour)}</strong></span></p>`);
					else _push(`<!---->`);
					_push(`</div><!--]-->`);
				} else _push(`<!---->`);
				if (mode.value === "mixed" && offer.value.rules) {
					_push(`<figure class="kf-rules" data-v-0507334f><figcaption class="label" data-v-0507334f>Dazu verlangt das Gutachten`);
					if (offer.value.rulesPage) _push(`<!--[--> (Seite ${(0, server_renderer_exports.ssrInterpolate)(offer.value.rulesPage)})<!--]-->`);
					else _push(`<!---->`);
					_push(`</figcaption><blockquote class="kf-quote" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(offer.value.rules)}</blockquote></figure>`);
				} else _push(`<!---->`);
				_push(`<div class="kf-actions" data-v-0507334f>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					class: "btn btn--secondary kf-actions__left",
					href: productHref.value
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.zurueck"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("komplettrad.zurueck")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<span id="kf-pick" class="kf-pick small" role="status" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(chosen.value ? `Gewählt: ${[chosen.value.brands.join(" · "), chosen.value.name].filter(Boolean).join(" ")} · ${held.value ? "liegt schon im Warenkorb" : chosen.value.set}` : openHint.value ?? "Wähl zuerst einen Reifen.")}</span>`);
				if (held.value) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: "/warenkorb",
					class: "btn btn--primary"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) {
							_push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.zum-warenkorb"))} `);
							_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
								name: "arrow-right",
								size: 20
							}, null, _parent, _scopeId));
						} else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("komplettrad.zum-warenkorb")) + " ", 1), (0, vue_exports.createVNode)(Icon_default, {
							name: "arrow-right",
							size: 20
						})];
					}),
					_: 1
				}, _parent));
				else {
					_push(`<button class="btn btn--primary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(!chosen.value || !canGoOn.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", chosen.value ? void 0 : "kf-pick")} data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.weiter-extras"))} `);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "arrow-right",
						size: 20
					}, null, _parent));
					_push(`</button>`);
				}
				_push(`</div>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(TyreDetails_default, {
					open: detailsOpen.value,
					"onUpdate:open": ($event) => detailsOpen.value = $event,
					card: detailsCard.value,
					chosen: detailsChosen.value || detailsOf.value?.blocked === true,
					onChoose: chooseFromDetails
				}, null, _parent));
				_push(`</section>`);
			} else if (step.value === 1) {
				_push(`<section class="kf-step" aria-labelledby="kf-extras-h" data-v-0507334f><div class="kf-step__head" data-v-0507334f><h2 id="kf-extras-h" class="h3 kf-step__title" tabindex="-1" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.extras"))}</h2><p class="small quiet kf-measure" data-v-0507334f>`);
				if (__props.mounting) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.montage-und-auswuchten-gehoeren-zum", {
					betrag: __props.mounting.total,
					einzelpreis: __props.mounting.each
				}) + " ")}<!--]-->`);
				else _push(`<!---->`);
				_push(` ${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.extras-mit-aufpreis-kommen-nur"))}</p></div>`);
				if (colours.value.length > 0) {
					_push(`<fieldset class="kf-group" data-weights data-v-0507334f><legend class="label" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.wuchtgewichte"))}</legend><p class="small quiet" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.die-gewichte-sitzen-innen-an"))}`);
					if (standardColour.value) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("komplettrad.ohne-wahl-setzen-wir-farbe", { farbe: standardColour.value.name }))}<!--]-->`);
					else _push(`<!---->`);
					_push(`</p><div class="kf-swatches" data-v-0507334f><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(colours.value, (item) => {
						_push(`<label class="${(0, server_renderer_exports.ssrRenderClass)([{ "kf-swatch--on": item.id === colourId.value }, "kf-swatch"])}" data-v-0507334f><input${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, server_renderer_exports.ssrLooseEqual)(colourId.value, item.id)) ? " checked" : ""} class="visually-hidden" type="radio" name="kf-weights"${(0, server_renderer_exports.ssrRenderAttr)("value", item.id)} data-v-0507334f><span class="kf-swatch__dot" data-qa-ignore style="${(0, server_renderer_exports.ssrRenderStyle)(item.swatchHex ? { "--swatch": item.swatchHex } : void 0)}" aria-hidden="true" data-v-0507334f></span><span class="kf-swatch__name" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(item.name)}</span><span class="kf-swatch__price" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(item.surchargeCents === 0 ? "ohne Aufpreis" : `+ ${item.surcharge} pro Rad`)}</span><span class="kf-swatch__check" aria-hidden="true" data-v-0507334f>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
							name: "check",
							size: 16
						}, null, _parent));
						_push(`</span></label>`);
					});
					_push(`<!--]--></div></fieldset>`);
				} else _push(`<!---->`);
				if (tpms.value) {
					_push(`<fieldset class="kf-group" data-rdks data-v-0507334f><legend class="label" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.rdks-sensoren"))}</legend><p class="small quiet" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.misst-dein-auto-den-reifendruck"))}</p>`);
					if (rdksShared.value) _push(`<p class="small" data-rdks-shared data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(rdksShared.value)}</p>`);
					else _push(`<!---->`);
					if (!tpms.value.available && tpms.value.notice) {
						_push(`<p class="notice" data-v-0507334f><span data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(tpms.value.notice)} `);
						_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
							href: (0, vue_exports.unref)(contactHref)({
								subject: "Preis für RDKS-Sensoren",
								from: (0, vue_exports.unref)(page).url
							}),
							class: "link"
						}, {
							default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.zum-kontaktformular"))}`);
								else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("komplettrad.zum-kontaktformular")), 1)];
							}),
							_: 1
						}, _parent));
						_push(`</span></p>`);
					} else _push(`<!---->`);
					_push(`<div class="kf-opts" data-v-0507334f>`);
					if (tpms.value.available) {
						_push(`<label class="${(0, server_renderer_exports.ssrRenderClass)([{ "kf-opt--on": rdks.value === "ja" }, "kf-opt"])}" data-v-0507334f><input${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, server_renderer_exports.ssrLooseEqual)(rdks.value, "ja")) ? " checked" : ""} class="visually-hidden" type="radio" name="kf-rdks" value="ja" data-v-0507334f><span class="kf-opt__name" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.mit-rdks-sensoren"))}</span><span class="kf-opt__price" data-v-0507334f>+ ${(0, server_renderer_exports.ssrInterpolate)(tpms.value.yesTotal)}`);
						if (tpms.value.line) _push(`<!--[--> (${(0, server_renderer_exports.ssrInterpolate)(tpms.value.line)})<!--]-->`);
						else _push(`<!---->`);
						_push(`</span><span class="kf-opt__sub" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.wir-setzen-sie-gleich-mit"))}</span><span class="kf-opt__check" aria-hidden="true" data-v-0507334f>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
							name: "check",
							size: 20
						}, null, _parent));
						_push(`</span></label>`);
					} else _push(`<!---->`);
					_push(`<label class="${(0, server_renderer_exports.ssrRenderClass)([{ "kf-opt--on": rdks.value === "nein" }, "kf-opt"])}" data-v-0507334f><input${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, server_renderer_exports.ssrLooseEqual)(rdks.value, "nein")) ? " checked" : ""} class="visually-hidden" type="radio" name="kf-rdks" value="nein" data-v-0507334f><span class="kf-opt__name" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.ohne-rdks-sensoren"))}</span><span class="kf-opt__price" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.ohne-aufpreis"))}</span><span class="kf-opt__check" aria-hidden="true" data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "check",
						size: 20
					}, null, _parent));
					_push(`</span></label></div></fieldset>`);
				} else _push(`<!---->`);
				_push(`<div class="kf-actions kf-actions--measure" data-v-0507334f><button class="btn btn--secondary kf-actions__left" type="button" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.zurueck"))}</button>`);
				if (extrasOpen.value) _push(`<span id="kf-rdks-hint" class="kf-pick small" role="status" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(extrasOpen.value)}</span>`);
				else _push(`<!---->`);
				_push(`<button class="btn btn--primary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(extrasOpen.value !== null) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", extrasOpen.value ? "kf-rdks-hint" : void 0)} data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.weiter-warenkorb"))} `);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "arrow-right",
					size: 20
				}, null, _parent));
				_push(`</button></div></section>`);
			} else {
				_push(`<section class="kf-step" aria-labelledby="kf-basket-h" data-v-0507334f><h2 id="kf-basket-h" class="h3 kf-step__title" tabindex="-1" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.dein-komplettrad"))}</h2>`);
				if (chosen.value && held.value) {
					_push(`<!--[--><p class="notice notice--ok kf-panel" role="status" data-held data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "check",
						size: 20
					}, null, _parent));
					_push(`<span data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.dieses-komplettrad-liegt-in-deinem"))}</span></p><div class="kf-actions kf-actions--measure" data-v-0507334f><button class="btn btn--secondary kf-actions__left" type="button" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.anderen-reifen-waehlen"))}</button>`);
					_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: "/warenkorb",
						class: "btn btn--primary"
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.zum-warenkorb"))} `);
								_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
									name: "arrow-right",
									size: 20
								}, null, _parent, _scopeId));
							} else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("komplettrad.zum-warenkorb")) + " ", 1), (0, vue_exports.createVNode)(Icon_default, {
								name: "arrow-right",
								size: 20
							})];
						}),
						_: 1
					}, _parent));
					_push(`</div><!--]-->`);
				} else if (chosen.value && sum.value) {
					_push(`<!--[--><div class="kf-sum" data-v-0507334f><table class="kf-basket" data-v-0507334f><caption class="visually-hidden" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.was-in-den-warenkorb-kommt"))}</caption><tbody data-v-0507334f><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(sum.value.lines, (line) => {
						_push(`<tr data-v-0507334f><th scope="row" data-v-0507334f><span class="kf-basket__cell" data-v-0507334f><span class="kf-basket__label" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(line.label)}</span><span class="small quiet" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(line.detail)}</span></span></th><td data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(line.price)}</td></tr>`);
					});
					_push(`<!--]--></tbody><tfoot data-v-0507334f><tr data-v-0507334f><th scope="row" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.summe"))}</th><td data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(formatMoney)(sum.value.totalCents))}</td></tr></tfoot></table><p class="small quiet" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(terms).note)}</p>`);
					if (sum.value.open) _push(`<p class="small quiet" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.summe-ohne-montage-und-auswuchten"))}</p>`);
					else _push(`<!---->`);
					if (rdksNote.value) _push(`<p class="small quiet" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(rdksNote.value)}</p>`);
					else _push(`<!---->`);
					_push(`</div>`);
					if (addError.value) {
						_push(`<p class="notice notice--bad" role="alert" data-v-0507334f>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
							name: "warning",
							size: 20
						}, null, _parent));
						_push(`<span data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)(addError.value)}</span></p>`);
					} else _push(`<!---->`);
					_push(`<div class="kf-actions kf-actions--measure" data-v-0507334f><button class="btn btn--secondary kf-actions__left" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(basket).processing) ? " disabled" : ""} data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.zurueck"))}</button><button class="btn btn--primary kf-add" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", (0, vue_exports.unref)(basket).processing ? "true" : void 0)} data-v-0507334f>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "cart",
						size: 20
					}, null, _parent));
					_push(` ${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(basket).processing ? "Wird hinzugefügt …" : "In den Warenkorb")}</button></div><!--]-->`);
				} else _push(`<p class="kf-empty" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.noch-kein-reifen-gewaehlt"))} <button class="link" type="button" data-v-0507334f>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("komplettrad.reifen-waehlen"))}</button></p>`);
				_push(`</section>`);
			}
			_push(`</div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Komplettrad/Index.vue
var _sfc_setup = Index_vue_vue_type_script_setup_true_lang_default.setup;
Index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Komplettrad/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-0507334f"]]);
//#endregion
export { Index_default as default };
