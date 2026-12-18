import { s as __toESM } from "./rolldown-runtime-Dr7-SnC6.js";
import { C as useShared, l as contactHref } from "./useShopFeedback-BhAW00fy.js";
import { a as link_default, d as vue_exports, o as useForm, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as anzahl } from "./format-6R0uUMt3.js";
import { n as Svg_default, r as docSVG, t as Icon_default$1 } from "./Icon-CYoqlV9Q.js";
import { t as startseite_default } from "./startseite-BEuwcmSG.js";
import { t as fahrzeug_default } from "./fahrzeug-BAx5dDw5.js";
//#region resources/js/Components/Art/DocFacsimile.vue?vue&type=script&setup=true&lang.ts
var DocFacsimile_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "DocFacsimile",
	__ssrInlineRender: true,
	props: {
		variant: { default: "neu" },
		width: { default: 560 },
		title: { default: void 0 }
	},
	setup(__props) {
		/**
		* The Fahrzeugschein facsimile with the two key-number fields ringed.
		*
		* Both layouts exist because both are in circulation. A customer shown only the certificate issued
		* since 2005, while holding the older document, is worse off than with no help at all.
		*/
		const props = __props;
		const markup = (0, vue_exports.computed)(() => docSVG(props.variant, {
			width: props.width,
			title: props.title
		}));
		return (_ctx, _push, _parent, _attrs) => {
			_push((0, server_renderer_exports.ssrRenderComponent)(Svg_default, (0, vue_exports.mergeProps)({ markup: markup.value }, _attrs), null, _parent));
		};
	}
});
//#endregion
//#region resources/js/Components/Art/DocFacsimile.vue
var _sfc_setup$2 = DocFacsimile_vue_vue_type_script_setup_true_lang_default.setup;
DocFacsimile_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Art/DocFacsimile.vue");
	return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
var DocFacsimile_default = DocFacsimile_vue_vue_type_script_setup_true_lang_default;
//#endregion
//#region resources/js/composables/useOcr.ts
var OCR_BASE = "/ocr";
var LONGEST_SIDE_PX = 1600;
var CONTRAST = 1.5;
var TIMEOUT_MS = 45e3;
var OCR_PARAMETERS = { debug_file: "/dev/null" };
async function load(file) {
	if (typeof createImageBitmap === "function") {
		const bitmap = await createImageBitmap(file);
		return {
			source: bitmap,
			width: bitmap.width,
			height: bitmap.height,
			release: () => bitmap.close()
		};
	}
	const url = URL.createObjectURL(file);
	const image = new Image();
	await new Promise((resolve, reject) => {
		image.onload = () => resolve();
		image.onerror = () => reject(/* @__PURE__ */ new Error("Bild konnte nicht gelesen werden."));
		image.src = url;
	});
	return {
		source: image,
		width: image.naturalWidth,
		height: image.naturalHeight,
		release: () => URL.revokeObjectURL(url)
	};
}
async function preprocess(file) {
	const drawable = await load(file);
	try {
		const scale = Math.min(1, LONGEST_SIDE_PX / Math.max(drawable.width, drawable.height));
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(drawable.width * scale));
		canvas.height = Math.max(1, Math.round(drawable.height * scale));
		const context = canvas.getContext("2d", { willReadFrequently: true });
		if (context === null) throw new Error("Kein Canvas.");
		context.drawImage(drawable.source, 0, 0, canvas.width, canvas.height);
		const image = context.getImageData(0, 0, canvas.width, canvas.height);
		const data = image.data;
		for (let i = 0; i < data.length; i += 4) {
			const luminance = .299 * (data[i] ?? 0) + .587 * (data[i + 1] ?? 0) + .114 * (data[i + 2] ?? 0);
			const value = Math.max(0, Math.min(255, (luminance - 128) * CONTRAST + 128));
			data[i] = value;
			data[i + 1] = value;
			data[i + 2] = value;
		}
		context.putImageData(image, 0, 0);
		return canvas;
	} finally {
		drawable.release();
	}
}
function withTimeout(promise, ms) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(/* @__PURE__ */ new Error("Zeitüberschreitung.")), ms);
		promise.then((value) => {
			clearTimeout(timer);
			resolve(value);
		}, (error) => {
			clearTimeout(timer);
			reject(error instanceof Error ? error : new Error(String(error)));
		});
	});
}
function useOcr() {
	let worker = null;
	let generation = 0;
	async function recognise(file) {
		const mine = generation;
		const canvas = await preprocess(file);
		const { createWorker, PSM } = await import("./src-CeOR68Wl.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1));
		if (worker === null) {
			const created = await createWorker("deu", 1, {
				workerPath: `${OCR_BASE}/worker.min.js`,
				corePath: OCR_BASE,
				langPath: OCR_BASE,
				workerBlobURL: false,
				gzip: true,
				errorHandler: () => {}
			});
			if (mine !== generation) {
				created.terminate();
				throw new Error("Abgebrochen.");
			}
			worker = created;
			await worker.setParameters({
				tessedit_pageseg_mode: PSM.AUTO,
				...OCR_PARAMETERS
			});
		}
		const { data } = await worker.recognize(canvas);
		return data.text;
	}
	function dispose() {
		generation++;
		worker?.terminate();
		worker = null;
	}
	(0, vue_exports.onBeforeUnmount)(dispose);
	return {
		read: (file) => withTimeout(recognise(file), TIMEOUT_MS),
		dispose
	};
}
//#endregion
//#region resources/js/lib/fahrzeugschein.ts
var DIGIT_LOOKALIKES = {
	O: "0",
	Q: "0",
	I: "1",
	L: "1"
};
var HSN_FIELD = /(?<![\d.,])2\s*[.,]\s*1(?!\d)[\s:.\-–]*([0-9OQIL]{4})(?![0-9A-Z])/i;
var TSN_FIELD = /(?<![\d.,])2\s*[.,]\s*2(?!\d)[\s:.\-–]*([A-Z0-9]{3})/i;
function parseKeyNumbers(text) {
	const upper = text.toUpperCase();
	const hsnMatch = HSN_FIELD.exec(upper);
	const tsnMatch = TSN_FIELD.exec(upper);
	const hsn = hsnMatch?.[1] === void 0 ? null : digitsOnly(hsnMatch[1]);
	const tsn = tsnMatch?.[1] === void 0 ? null : tsnMatch[1];
	return {
		hsn: hsn !== null && isHsn(hsn) ? hsn : null,
		tsn: tsn !== null && isTsn(tsn) ? tsn : null
	};
}
function digitsOnly(raw) {
	return raw.split("").map((c) => DIGIT_LOOKALIKES[c] ?? c).join("");
}
/** An HSN has four digits; leading zeros count (R-10). */
function isHsn(value) {
	return /^\d{4}$/.test(value);
}
/** A TSN has three characters, letters or digits. */
function isTsn(value) {
	return /^[A-Z0-9]{3}$/.test(value);
}
//#endregion
//#region resources/js/Components/Home/DocumentScan.vue?vue&type=script&setup=true&lang.ts
var DocumentScan_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "DocumentScan",
	__ssrInlineRender: true,
	props: { file: {} },
	emits: ["confirm", "failed"],
	setup(__props, { emit: __emit }) {
		/**
		* F5 — the Fahrzeugschein scan: one photo, read on the customer's own device (`useOcr`), and the two
		* key numbers read from the text by `lib/fahrzeugschein`. What was read is shown for confirmation and
		* can be edited before it is used; nothing is used unread.
		*
		* This component only emits: `confirm` with the two numbers, `failed` when nothing could be read.
		* The selector puts them into its own HSN and TSN fields.
		*/
		const tx = useShopText(startseite_default);
		const props = __props;
		const emit = __emit;
		const id = (0, vue_exports.useId)();
		const phase = (0, vue_exports.ref)("idle");
		const hsn = (0, vue_exports.ref)("");
		const tsn = (0, vue_exports.ref)("");
		(0, vue_exports.ref)(null);
		const hsnField = (0, vue_exports.ref)(null);
		const ocr = useOcr();
		const how = useShared().value?.isMobile === true ? "Foto aufnehmen" : "Datei wählen";
		(0, vue_exports.onMounted)(() => {
			if (props.file) read(props.file);
		});
		async function read(file) {
			phase.value = "busy";
			try {
				const found = parseKeyNumbers(await ocr.read(file));
				if (found.hsn === null && found.tsn === null) {
					fail();
					return;
				}
				hsn.value = found.hsn ?? "";
				tsn.value = found.tsn ?? "";
				phase.value = "confirm";
				await (0, vue_exports.nextTick)();
				hsnField.value?.focus();
			} catch {
				fail();
			}
		}
		function fail() {
			phase.value = "failed";
			ocr.dispose();
			emit("failed");
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "scan" }, _attrs))} data-v-abe52b4b><label${(0, server_renderer_exports.ssrRenderAttr)("for", `${(0, vue_exports.unref)(id)}-file`)} class="visually-hidden" data-v-abe52b4b>Foto der Zulassungsbescheinigung Teil I</label><input${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(id)}-file`)} class="visually-hidden" type="file" accept="image/*" capture="environment" tabindex="-1" data-v-abe52b4b>`);
			if (phase.value !== "confirm") {
				_push(`<!--[--><button class="btn btn--secondary btn--block" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", phase.value === "busy" ? "true" : void 0)}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", `${(0, vue_exports.unref)(id)}-how`)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(phase.value === "busy") ? " disabled" : ""} data-v-abe52b4b>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "camera",
					size: 20
				}, null, _parent));
				_push(` ${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.fahrzeugschein-scannen"))}</button><p${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(id)}-how`)} class="small quiet scan__how" data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(how))}</p><p class="small quiet scan__privacy" data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.die-erkennung-laeuft-auf-deinem"))}</p>`);
				if (phase.value === "busy") _push(`<p class="small muted scan__status" role="status" data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.erkennung-laeuft"))}</p>`);
				else _push(`<!---->`);
				if (phase.value === "failed") _push(`<p class="notice scan__failed" role="alert" data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.wir-konnten-hsn-und-tsn"))}</p>`);
				else _push(`<!---->`);
				_push(`<!--]-->`);
			} else _push(`<div class="scan__confirm" data-v-abe52b4b><p class="label" data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.stimmt-das"))}</p><div class="scan__keys" data-v-abe52b4b><div class="form-field" data-v-abe52b4b><label class="form-field__label"${(0, server_renderer_exports.ssrRenderAttr)("for", `${(0, vue_exports.unref)(id)}-hsn`)} data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.hsn-feld-2-1"))}</label><input${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(id)}-hsn`)} class="input input--code"${(0, server_renderer_exports.ssrRenderAttr)("value", hsn.value)} inputmode="numeric" maxlength="4" autocomplete="off" enterkeyhint="next"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", hsn.value !== "" && !(0, vue_exports.unref)(isHsn)(hsn.value) ? "true" : void 0)} data-v-abe52b4b></div><div class="form-field" data-v-abe52b4b><label class="form-field__label"${(0, server_renderer_exports.ssrRenderAttr)("for", `${(0, vue_exports.unref)(id)}-tsn`)} data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.tsn-feld-2-2"))}</label><input${(0, server_renderer_exports.ssrRenderAttr)("id", `${(0, vue_exports.unref)(id)}-tsn`)} class="input input--code"${(0, server_renderer_exports.ssrRenderAttr)("value", tsn.value)} maxlength="3" autocapitalize="characters" autocomplete="off" enterkeyhint="done"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", tsn.value !== "" && !(0, vue_exports.unref)(isTsn)(tsn.value) ? "true" : void 0)} data-v-abe52b4b></div></div><div class="scan__actions" data-v-abe52b4b><button class="btn btn--secondary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(!(0, vue_exports.unref)(isHsn)(hsn.value) || !(0, vue_exports.unref)(isTsn)(tsn.value)) ? " disabled" : ""} data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.uebernehmen"))}</button><button class="link small" type="button" data-v-abe52b4b>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("startseite.noch-einmal-scannen"))}</button></div></div>`);
			_push(`</div>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Home/DocumentScan.vue
var _sfc_setup$1 = DocumentScan_vue_vue_type_script_setup_true_lang_default.setup;
DocumentScan_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Home/DocumentScan.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var DocumentScan_default = /*#__PURE__*/ _plugin_vue_export_helper_default(DocumentScan_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-abe52b4b"]]);
//#endregion
//#region resources/js/lib/vehicleSearch.ts
/** The query's words: lower case, split at any space. */
function searchWords(query) {
	return query.toLowerCase().split(/\s+/u).filter((word) => word !== "");
}
/** Nothing is searched for below two characters: one letter matches half the list. */
function isSearch(query) {
	return searchWords(query).join("").length >= 2;
}
var squeeze = (value) => value.toLowerCase().replace(/\s+/gu, "");
/** The fields, a bar between two, so a match across a border needs the words on their own (as on the server). */
function haystack(car, make, model) {
	const form = car.form ?? car.bodyForm ?? null;
	const keys = car.hsn !== "" && car.tsn !== "" ? [`${car.hsn}${car.tsn}`, `${car.hsn}/${car.tsn}`] : [];
	return [
		make,
		model,
		form,
		car.typeDesignation,
		car.variant,
		car.hsn,
		car.tsn,
		...keys
	].filter((field) => typeof field === "string" && field !== "").map(squeeze).join("|");
}
/**
* The cars that match. The whole query first; every word on its own only where the whole finds none of the cars given.
*/
function searchCars(cars, query, make, model) {
	const words = searchWords(query);
	if (words.join("").length < 2) return cars;
	const hay = new Map(cars.map((car) => [car, haystack(car, make, model)]));
	const whole = cars.filter((car) => hay.get(car).includes(words.join("")));
	if (whole.length > 0 || words.length === 1) return whole;
	return cars.filter((car) => words.every((word) => hay.get(car).includes(word)));
}
/** A make or a model whose name holds the query, read the same way: case and spaces ignored. */
function nameMatches(name, query) {
	const words = searchWords(query);
	return words.length === 0 || squeeze(name).includes(words.join("")) || words.every((word) => squeeze(name).includes(word));
}
//#endregion
//#region resources/js/composables/useVehicleSearch.ts
/**
* The vehicle selector's search over the whole vehicle list (D-531), asked as the customer types: debounced, the older
* question cancelled by the newer, and an answer that arrives late never overwrites a newer one. The rule itself is
* the server's (`App\Services\Storefront\VehicleSearch`).
*/
var PAUSE_MS = 250;
function useVehicleSearch() {
	const answer = (0, vue_exports.ref)(null);
	const loading = (0, vue_exports.ref)(false);
	const failed = (0, vue_exports.ref)(false);
	let timer;
	let controller;
	let sequence = 0;
	function stop() {
		if (timer !== void 0) {
			clearTimeout(timer);
			timer = void 0;
		}
		controller?.abort();
		controller = void 0;
		sequence++;
	}
	async function ask(query, make) {
		controller = new AbortController();
		const mine = ++sequence;
		const params = new URLSearchParams({ q: query });
		if (make !== null && make !== "") params.set("marke", make);
		try {
			const response = await fetch(`/api/v1/vehicles/search?${params.toString()}`, {
				headers: { Accept: "application/json" },
				credentials: "same-origin",
				signal: controller.signal
			});
			if (mine !== sequence) return;
			if (!response.ok) {
				answer.value = null;
				failed.value = true;
				return;
			}
			answer.value = await response.json();
			failed.value = false;
		} catch (error) {
			if (error.name === "AbortError" || mine !== sequence) return;
			answer.value = null;
			failed.value = true;
		} finally {
			if (mine === sequence) loading.value = false;
		}
	}
	function run(query, make = null) {
		stop();
		if (query === null) {
			answer.value = null;
			loading.value = false;
			failed.value = false;
			return;
		}
		loading.value = true;
		timer = setTimeout(() => {
			timer = void 0;
			ask(query, make);
		}, PAUSE_MS);
	}
	return {
		answer,
		loading,
		failed,
		run
	};
}
//#endregion
//#region resources/js/Components/Vehicle/VehicleSelector.vue?vue&type=script&setup=true&lang.ts
var NO_FORM = "Ohne Angabe";
var NO_TYPE = "Ohne Typangabe";
var VehicleSelector_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "VehicleSelector",
	__ssrInlineRender: true,
	props: {
		makes: {},
		models: {},
		variants: {},
		selectedMake: {},
		selectedModel: {},
		basePath: { default: "/felgen-suchen" },
		baseQuery: { default: () => ({}) },
		returnTo: { default: null },
		compact: {
			type: Boolean,
			default: false
		},
		headingLevel: { default: 3 },
		reloadOnly: { default: null },
		layout: { default: "page" }
	},
	setup(__props) {
		/**
		* The vehicle selector: the key numbers and the guided route, side by side from 900 px — in that order in the markup,
		* so what is seen first is what Tab and a screen reader reach first.
		*
		* Two routes in, because the two halves of this audience are genuinely different. Someone who
		* knows their car picks Marke → Modell → Fahrzeugform → Typ → Fahrzeugname → the car (the client's lists of 26.11.2026,
		* D-519, and „Storefront 2.1“ #15, D-531); someone holding their Fahrzeugschein types four characters and three — or
		* scans it —, which is faster.
		* Both can end on several cars with one name — HSN, TSN and even VSN repeat in the vehicle data —, and both
		* then show what tells them apart: never one picked silently (D-517).
		*
		* Marke and Modell are server-driven (a shareable URL, Back works); the model's cars come in one answer, and
		* Fahrzeugform, Typ and Fahrzeugname group them here — a level with one entry is skipped.
		*
		* The search box finds a car by Hersteller, Modell, Form, Typ, Name, HSN and TSN, case and spaces ignored (D-531):
		* before a model is chosen it asks the server over the whole list (or the chosen make's part of it) and lists the cars
		* that match — or, above a page of them, where they stand; inside a model it narrows the tree to the branches that
		* hold a match, and stays while the customer drills on. The homepage uses this same component (#15).
		*
		* Three outcomes, and none of them is a dead end (R-09):
		*   one match       → the vehicle is written and the listing opens;
		*   several matches → the card expands into a chooser. NEVER an error — a confirmation;
		*   no match        → everything typed stays on screen and three ways forward are offered.
		*
		* The drill is server-driven, so the back button works and a chosen make is a shareable URL.
		*
		* Where the key numbers are found is written next to the fields, not hidden in the FAQ: it is the
		* question this form is asked most often, and an answer one tap away is not an answer.
		*/
		const tx = useShopText(fahrzeug_default);
		const props = __props;
		function drill(params) {
			return Object.fromEntries(Object.entries({
				...props.baseQuery,
				...params
			}).filter((entry) => entry[1] !== null && entry[1] !== ""));
		}
		const restartHref = (0, vue_exports.computed)(() => {
			const query = new URLSearchParams(Object.entries(drill({})).map(([k, v]) => [k, String(v)])).toString();
			return query === "" ? props.basePath : `${props.basePath}?${query}`;
		});
		const page = usePage();
		const keysClosed = (0, vue_exports.computed)(() => page.props.keyNumbersClosed ?? null);
		const lookup = (0, vue_exports.computed)(() => page.props.lookup ?? null);
		function fromUrl(name) {
			const value = new URLSearchParams(page.url.split("?")[1] ?? "").get(name);
			return value === null || value.trim() === "" ? null : value;
		}
		const query = (0, vue_exports.ref)(fromUrl("suche") ?? "");
		const doc = (0, vue_exports.ref)("neu");
		const helpOpen = (0, vue_exports.ref)(false);
		(0, vue_exports.ref)(null);
		const ROUTES = [
			{
				key: "fahrzeug",
				long: "Marke & Modell",
				short: "Marke & Modell"
			},
			{
				key: "nummern",
				long: "HSN/TSN",
				short: "HSN/TSN"
			},
			{
				key: "scan",
				long: "Fahrzeugschein scannen",
				short: "Scannen"
			}
		];
		const tabs = (0, vue_exports.computed)(() => props.layout === "tabs");
		const uid = (0, vue_exports.useId)();
		const route = (0, vue_exports.ref)(page.props.lookup ? "nummern" : "fahrzeug");
		const tabId = (key) => `${uid}-tab-${key}`;
		const panelId = (key) => `${uid}-panel-${key}`;
		const keysCol = (0, vue_exports.ref)(null);
		function answerInView() {
			const col = keysCol.value;
			const answer = col?.querySelector(".vsel__chooser, .vsel__miss");
			if (!tabs.value || !col || !answer) return;
			const top = col.scrollTop + answer.getBoundingClientRect().top - col.getBoundingClientRect().top;
			const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			col.scrollTo?.({
				top: Math.max(0, top - 8),
				behavior: still ? "auto" : "smooth"
			});
		}
		(0, vue_exports.watch)(() => page.props.lookup, (value) => {
			if (value) {
				route.value = "nummern";
				(0, vue_exports.nextTick)(answerInView);
			}
		});
		(0, vue_exports.onMounted)(() => {
			if (page.props.lookup) (0, vue_exports.nextTick)(answerInView);
		});
		const keys = useForm({
			hsn: "",
			tsn: "",
			zurueck: null
		});
		const choice = useForm({
			fahrzeug: 0,
			zurueck: null
		});
		const missHref = (0, vue_exports.computed)(() => {
			const miss = lookup.value;
			return contactHref({
				subject: `Fahrzeug nicht gefunden: HSN ${miss?.hsn ?? keys.hsn} · TSN ${miss?.tsn ?? keys.tsn}`,
				from: page.url
			});
		});
		const emptyHref = (0, vue_exports.computed)(() => contactHref({
			subject: "Mein Fahrzeug ist nicht dabei",
			from: page.url
		}));
		const chosenForm = (0, vue_exports.ref)(fromUrl("form"));
		const chosenType = (0, vue_exports.ref)(fromUrl("typ"));
		const chosenName = (0, vue_exports.ref)(null);
		const formOf = (v) => typeof v.form === "string" && v.form.trim() !== "" ? v.form : NO_FORM;
		const typeOf = (v) => typeof v.typeDesignation === "string" && v.typeDesignation.trim() !== "" ? v.typeDesignation : NO_TYPE;
		const sorted = (values) => [...new Set(values)].sort((a, b) => a.localeCompare(b, "de", { numeric: true }));
		(0, vue_exports.watch)(() => [props.selectedMake, props.selectedModel], () => {
			chosenForm.value = fromUrl("form");
			chosenType.value = fromUrl("typ");
			chosenName.value = null;
			query.value = fromUrl("suche") ?? "";
		});
		const forms = (0, vue_exports.computed)(() => sorted(props.variants.map(formOf)));
		const formChosen = (0, vue_exports.computed)(() => forms.value.length > 1 && chosenForm.value !== null && forms.value.includes(chosenForm.value));
		const inForm = (0, vue_exports.computed)(() => formChosen.value ? props.variants.filter((v) => formOf(v) === chosenForm.value) : props.variants);
		const types = (0, vue_exports.computed)(() => sorted(inForm.value.map(typeOf)));
		const typeChosen = (0, vue_exports.computed)(() => types.value.length > 1 && chosenType.value !== null && types.value.includes(chosenType.value));
		const inType = (0, vue_exports.computed)(() => typeChosen.value ? inForm.value.filter((v) => typeOf(v) === chosenType.value) : inForm.value);
		const names = (0, vue_exports.computed)(() => [...new Set(inType.value.map((v) => v.variant))]);
		const inName = (0, vue_exports.computed)(() => chosenName.value === null ? inType.value : inType.value.filter((v) => v.variant === chosenName.value));
		const searching = (0, vue_exports.computed)(() => isSearch(query.value));
		const matched = (0, vue_exports.computed)(() => new Set(searchCars(props.variants, query.value, props.selectedMake ?? "", props.selectedModel ?? "")));
		const hits = (cars) => searching.value ? cars.filter((v) => matched.value.has(v)) : cars;
		const level = (0, vue_exports.computed)(() => {
			if (props.selectedMake === null) return "make";
			if (props.selectedModel === null) return "model";
			if (forms.value.length > 1 && !formChosen.value) return "form";
			if (types.value.length > 1 && !typeChosen.value) return "type";
			if (inType.value.length > 1 && names.value.length > 1 && chosenName.value === null) return "name";
			return "variant";
		});
		const stepLabel = (0, vue_exports.computed)(() => {
			return {
				make: "Marke wählen",
				model: "Modell wählen",
				form: "Fahrzeugform wählen",
				type: "Typ wählen",
				name: "Fahrzeugname wählen",
				variant: "Variante wählen"
			}[level.value];
		});
		const backLabel = (0, vue_exports.computed)(() => {
			const inside = level.value === "variant" || level.value === "name" || level.value === "type";
			if (level.value === "variant" && chosenName.value !== null) return (typeChosen.value ? chosenType.value : null) ?? (formChosen.value ? chosenForm.value : null) ?? props.selectedModel ?? "Zurück";
			if ((level.value === "variant" || level.value === "name") && typeChosen.value) return (formChosen.value ? chosenForm.value : null) ?? props.selectedModel ?? "Zurück";
			if (inside && formChosen.value) return props.selectedModel ?? "Zurück";
			return level.value === "model" ? "Zurück" : props.selectedMake ?? "Zurück";
		});
		function power(v) {
			const kw = typeof v.powerKw === "number" ? v.powerKw : null;
			if (kw !== null && v.powerPs !== null) return `${kw}\u00A0kW (${v.powerPs}\u00A0PS)`;
			return kw !== null ? `${kw}\u00A0kW` : v.powerPs !== null ? `${v.powerPs}\u00A0PS` : null;
		}
		const lineOf = (v) => [
			v.hsn ? `HSN ${v.hsn}` : null,
			v.tsn ? `TSN ${v.tsn}` : null,
			v.vsn ? `VSN ${v.vsn}` : null,
			power(v)
		].filter(Boolean).join(" · ");
		function twinsOf(cars) {
			const seen = /* @__PURE__ */ new Map();
			for (const v of cars) {
				const look = `${v.variant}|${lineOf(v)}|${v.buildWindow}`;
				seen.set(look, (seen.get(look) ?? 0) + 1);
			}
			return seen;
		}
		function carRow(v, twins) {
			return {
				key: `car:${v.id}`,
				label: v.variant,
				sub: v.approval ?? (lineOf(v) || null),
				note: v.approval && v.buildKnown === false ? "" : v.buildWindow,
				blocked: v.needsReview,
				number: (twins.get(`${v.variant}|${lineOf(v)}|${v.buildWindow}`) ?? 0) > 1 && typeof v.number === "number" ? v.number : null
			};
		}
		const plain = (key, label, note) => ({
			key,
			label,
			sub: null,
			note,
			blocked: false,
			number: null
		});
		const carOf = (key) => key.startsWith("car:") ? key.slice(4) : void 0;
		const rows = (0, vue_exports.computed)(() => {
			if (level.value === "make") return props.makes.filter((m) => nameMatches(m.make, query.value)).map((m) => plain(`make:${m.make}`, m.make, anzahl(m.models, "Modell", "Modelle")));
			if (level.value === "model") return props.models.filter((m) => nameMatches(m.model, query.value)).map((m) => plain(`model:${m.model}`, m.model, anzahl(m.variants, "Fahrzeug", "Fahrzeuge")));
			if (level.value === "form") return forms.value.map((f) => ({
				f,
				cars: hits(props.variants.filter((v) => formOf(v) === f))
			})).filter(({ cars }) => cars.length > 0).map(({ f, cars }) => plain(`form:${f}`, f, anzahl(cars.length, "Fahrzeug", "Fahrzeuge")));
			if (level.value === "type") return types.value.map((t) => ({
				t,
				cars: hits(inForm.value.filter((v) => typeOf(v) === t))
			})).filter(({ cars }) => cars.length > 0).map(({ t, cars }) => plain(`type:${t}`, t, anzahl(cars.length, "Fahrzeug", "Fahrzeuge")));
			if (level.value === "name") return names.value.map((n) => ({
				n,
				cars: hits(inType.value.filter((v) => v.variant === n))
			})).filter(({ cars }) => cars.length > 0).map(({ n, cars }) => ({
				...plain(`name:${n}`, n, cars.length === 1 ? cars[0].buildWindow : anzahl(cars.length, "Variante", "Varianten")),
				blocked: cars.length === 1 && cars[0].needsReview
			}));
			const cars = hits(inName.value);
			const twins = twinsOf(cars);
			return cars.map((v) => carRow(v, twins));
		});
		const remote = useVehicleSearch();
		const asksServer = (0, vue_exports.computed)(() => (level.value === "make" || level.value === "model") && searching.value);
		function askServer() {
			remote.run(asksServer.value ? query.value.trim() : null, props.selectedMake);
		}
		(0, vue_exports.watch)([
			query,
			asksServer,
			() => props.selectedMake
		], askServer);
		(0, vue_exports.onMounted)(askServer);
		const placeOf = (p) => [
			`${p.make} ${p.model}`,
			formOf({ form: p.form ?? null }),
			typeOf({ typeDesignation: p.type ?? p.typeDesignation ?? null })
		].join(" · ");
		const groups = (0, vue_exports.computed)(() => remote.answer.value?.groups ?? []);
		const found = (0, vue_exports.computed)(() => remote.answer.value?.cars ?? []);
		const foundBlocks = (0, vue_exports.computed)(() => {
			if (!asksServer.value) return [];
			if (found.value.length > 0) {
				const at = /* @__PURE__ */ new Map();
				for (const car of found.value) at.set(placeOf(car), [...at.get(placeOf(car)) ?? [], car]);
				return [...at].map(([title, cars]) => {
					const twins = twinsOf(cars);
					return {
						key: `at:${title}`,
						title,
						rows: cars.map((car) => carRow(car, twins))
					};
				});
			}
			return [{
				key: "groups",
				title: null,
				rows: groups.value.map((g, i) => ({
					key: `group:${i}`,
					label: `${g.make} ${g.model}`,
					sub: `${formOf({ form: g.form })} · ${typeOf({ typeDesignation: g.type })}`,
					note: anzahl(g.count, "Fahrzeug", "Fahrzeuge"),
					blocked: false,
					number: null
				}))
			}];
		});
		const foundLine = (0, vue_exports.computed)(() => {
			const answer = remote.answer.value;
			if (!asksServer.value || answer === null || answer.total === 0) return null;
			if (answer.cars.length > 0) return `${anzahl(answer.total, "Fahrzeug", "Fahrzeuge")} gefunden.`;
			return `${anzahl(answer.total, "Fahrzeug", "Fahrzeuge")} gefunden – wähl, wo deins steht, oder such genauer, zum Beispiel „316i E36“.`;
		});
		const nothingFound = (0, vue_exports.computed)(() => query.value.trim() !== "" && rows.value.length === 0 && (!asksServer.value || !remote.loading.value && !remote.failed.value && (remote.answer.value?.total ?? 0) === 0));
		const searchHint = (0, vue_exports.computed)(() => {
			if (props.selectedMake === null) return "Suchen, z. B. 3er E36 oder 0005 683";
			return props.selectedModel === null ? `In ${props.selectedMake} suchen, z. B. E36` : `In ${props.selectedModel} suchen`;
		});
		const drilling = (0, vue_exports.ref)(false);
		function onScanned(read) {
			keys.hsn = read.hsn;
			keys.tsn = read.tsn;
			submitKeys();
		}
		function submitKeys() {
			keys.zurueck = props.returnTo;
			keys.post("/fahrzeug/schluesselnummern", { preserveScroll: true });
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: ["vsel", {
				"vsel--compact": __props.compact,
				"vsel--tabs": tabs.value
			}] }, _attrs))} data-v-08a69158>`);
			if (tabs.value) {
				_push(`<div class="tabs__list vsel__tabs" role="tablist" aria-label="Fahrzeug wählen" data-v-08a69158><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(ROUTES, (r) => {
					_push(`<button${(0, server_renderer_exports.ssrRenderAttr)("id", tabId(r.key))} class="tabs__trigger" type="button" role="tab"${(0, server_renderer_exports.ssrRenderAttr)("aria-selected", route.value === r.key)}${(0, server_renderer_exports.ssrRenderAttr)("aria-controls", panelId(r.key))}${(0, server_renderer_exports.ssrRenderAttr)("tabindex", route.value === r.key ? 0 : -1)}${(0, server_renderer_exports.ssrRenderAttr)("data-state", route.value === r.key ? "active" : "inactive")}${(0, server_renderer_exports.ssrRenderAttr)("aria-label", r.long === r.short ? void 0 : r.long)} data-v-08a69158><span class="vsel__tab-long" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(r.long)}</span>`);
					if (r.long !== r.short) _push(`<span class="vsel__tab-short" aria-hidden="true" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(r.short)}</span>`);
					else _push(`<!---->`);
					_push(`</button>`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			_push(`<section${(0, server_renderer_exports.ssrRenderAttr)("id", tabs.value ? panelId("nummern") : void 0)} class="vsel__col vsel__col--keys"${(0, server_renderer_exports.ssrRenderAttr)("role", tabs.value ? "tabpanel" : void 0)}${(0, server_renderer_exports.ssrRenderAttr)("aria-labelledby", tabs.value ? tabId("nummern") : "vsel-keys-title")}${(0, server_renderer_exports.ssrRenderAttr)("data-state", tabs.value ? route.value === "nummern" ? "active" : "inactive" : void 0)} data-v-08a69158>`);
			(0, server_renderer_exports.ssrRenderVNode)(_push, (0, vue_exports.createVNode)((0, vue_exports.resolveDynamicComponent)(`h${__props.headingLevel}`), {
				id: "vsel-keys-title",
				class: ["t-h3 vsel__title", { "visually-hidden": tabs.value }]
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.mit-schluesselnummern"))}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("fahrzeug.mit-schluesselnummern")), 1)];
				}),
				_: 1
			}), _parent);
			if (keysClosed.value) _push(`<p class="vsel__closed" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(keysClosed.value)}</p>`);
			else _push(`<form data-v-08a69158><div class="vsel__keys" data-v-08a69158><div data-v-08a69158><label class="field-label"${(0, server_renderer_exports.ssrRenderAttr)("for", `hsn-${__props.basePath}`)} data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.hsn"))}</label><input${(0, server_renderer_exports.ssrRenderAttr)("id", `hsn-${__props.basePath}`)} class="${(0, server_renderer_exports.ssrRenderClass)([{ "field--error": (0, vue_exports.unref)(keys).errors.hsn }, "field field--key"])}"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(keys).hsn)} inputmode="numeric" autocomplete="off" enterkeyhint="next" placeholder="0005"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(keys).errors.hsn ? "true" : void 0)} data-v-08a69158></div><div data-v-08a69158><label class="field-label"${(0, server_renderer_exports.ssrRenderAttr)("for", `tsn-${__props.basePath}`)} data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.tsn"))}</label><input${(0, server_renderer_exports.ssrRenderAttr)("id", `tsn-${__props.basePath}`)} class="${(0, server_renderer_exports.ssrRenderClass)([{ "field--error": (0, vue_exports.unref)(keys).errors.tsn }, "field field--key"])}"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(keys).tsn)} maxlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="582"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(keys).errors.tsn ? "true" : void 0)} data-v-08a69158></div></div><span class="field-error" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(keys).errors.hsn ?? (0, vue_exports.unref)(keys).errors.tsn ?? "")}</span><p class="field-help" data-v-08a69158> Beide stehen in deiner Zulassungsbescheinigung Teil I – die HSN in Feld 2.1, die TSN in Feld 2.2. <button class="vsel__helplink" type="button" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(helpOpen.value ? "Abbildung ausblenden" : "Abbildung zeigen")}</button></p><button class="btn btn--primary btn--block vsel__go" type="submit"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(keys).processing) ? " disabled" : ""} data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(keys).processing ? "Wird geprüft …" : "Fahrzeug wählen")}</button></form>`);
			if (!keysClosed.value && !tabs.value) _push((0, server_renderer_exports.ssrRenderComponent)(DocumentScan_default, {
				class: "vsel__scan",
				onConfirm: onScanned
			}, null, _parent));
			else _push(`<!---->`);
			if (lookup.value?.status === "ambiguous" && lookup.value.distinction) {
				_push(`<div class="vsel__chooser" data-v-08a69158><p class="t-h3 vsel__chooser-title" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.zu-dieser-schluesselnummer-gibt-es"))}</p>`);
				if (lookup.value.distinction.indistinguishable) _push(`<p class="quiet vsel__chooser-note" data-v-08a69158> Die Varianten unterscheiden sich in keinem Feld, das wir anzeigen können. Die VSN aus deiner Zulassungsbescheinigung hilft weiter. </p>`);
				else _push(`<!---->`);
				_push(`<!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(lookup.value.distinction.rows, (row) => {
					_push(`<button class="vsel__candidate" type="button" data-v-08a69158><span class="vsel__candidate-text" data-v-08a69158><span class="vsel__candidate-name" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(row.label)}</span><span class="data vsel__candidate-values" data-v-08a69158><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(lookup.value.distinction.attributes, (attribute) => {
						_push(`<span class="vsel__candidate-value" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(lookup.value.distinction.labels[attribute])}: ${(0, server_renderer_exports.ssrInterpolate)(row.values[attribute])}</span>`);
					});
					_push(`<!--]-->`);
					if (row.vsn) _push(`<span class="vsel__candidate-value" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.vsn-vsn", { vsn: row.vsn }))}</span>`);
					else _push(`<!---->`);
					_push(`</span>`);
					if (row.number) _push(`<span class="data vsel__number" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.datensatz-nr-nummer", { nummer: row.number }))}</span>`);
					else _push(`<!---->`);
					_push(`</span><span class="btn btn--secondary btn--sm vsel__candidate-cta" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.das-ist-meins"))}</span></button>`);
				});
				_push(`<!--]--></div>`);
			} else if (lookup.value?.status === "not_found") {
				_push(`<div class="vsel__miss" data-v-08a69158><p class="vsel__miss-title" data-v-08a69158>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default$1, {
					name: "warning",
					size: 20
				}, null, _parent));
				_push(` ${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.zu-dieser-kombination-haben-wir"))}</p><div class="vsel__miss-actions" data-v-08a69158><button class="btn btn--secondary btn--sm" type="button" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.schluesselnummern-pruefen"))}</button>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: restartHref.value,
					class: "btn btn--secondary btn--sm"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("fahrzeug.stattdessen-marke-waehlen") + " ")}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(" " + (0, vue_exports.unref)(tx)("fahrzeug.stattdessen-marke-waehlen") + " "), 1)];
					}),
					_: 1
				}, _parent));
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: missHref.value,
					class: "btn btn--quiet btn--sm"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.bei-uns-nachfragen"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("fahrzeug.bei-uns-nachfragen")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`</div><p class="field-help vsel__miss-note" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.deine-hsn-und-tsn-stehen"))}</p></div>`);
			} else _push(`<!---->`);
			if (helpOpen.value) {
				_push(`<div class="vsel__doc" data-v-08a69158><div class="vsel__toggle" role="group" aria-label="Fahrzeugschein" data-v-08a69158><button class="${(0, server_renderer_exports.ssrRenderClass)([{ "pill--on": doc.value === "neu" }, "pill"])}" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-pressed", doc.value === "neu")} data-v-08a69158> Neue Zulassungsbescheinigung </button><button class="${(0, server_renderer_exports.ssrRenderClass)([{ "pill--on": doc.value === "alt" }, "pill"])}" type="button"${(0, server_renderer_exports.ssrRenderAttr)("aria-pressed", doc.value === "alt")} data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.alter-fahrzeugschein"))}</button></div>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(DocFacsimile_default, {
					variant: doc.value,
					width: 520
				}, null, _parent));
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</section>`);
			if (!tabs.value) _push(`<div class="vsel__divider" aria-hidden="true" data-v-08a69158><span data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.oder"))}</span></div>`);
			else _push(`<!---->`);
			if (tabs.value) {
				_push(`<section${(0, server_renderer_exports.ssrRenderAttr)("id", panelId("scan"))} class="vsel__col vsel__col--scan" role="tabpanel"${(0, server_renderer_exports.ssrRenderAttr)("aria-labelledby", tabId("scan"))}${(0, server_renderer_exports.ssrRenderAttr)("data-state", route.value === "scan" ? "active" : "inactive")} data-v-08a69158>`);
				if (keysClosed.value) _push(`<p class="vsel__closed" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(keysClosed.value)}</p>`);
				else _push((0, server_renderer_exports.ssrRenderComponent)(DocumentScan_default, { onConfirm: onScanned }, null, _parent));
				_push(`</section>`);
			} else _push(`<!---->`);
			_push(`<section${(0, server_renderer_exports.ssrRenderAttr)("id", tabs.value ? panelId("fahrzeug") : void 0)} class="vsel__col vsel__col--drill"${(0, server_renderer_exports.ssrRenderAttr)("role", tabs.value ? "tabpanel" : void 0)}${(0, server_renderer_exports.ssrRenderAttr)("aria-labelledby", tabs.value ? tabId("fahrzeug") : "vsel-drill-title")}${(0, server_renderer_exports.ssrRenderAttr)("data-state", tabs.value ? route.value === "fahrzeug" ? "active" : "inactive" : void 0)} data-v-08a69158><div class="vsel__head" data-v-08a69158>`);
			if (level.value !== "make") {
				_push(`<button class="vsel__back" type="button" data-v-08a69158>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default$1, {
					name: "chevron-right",
					size: 20
				}, null, _parent));
				_push(` ${(0, server_renderer_exports.ssrInterpolate)(backLabel.value)}</button>`);
			} else _push(`<!---->`);
			(0, server_renderer_exports.ssrRenderVNode)(_push, (0, vue_exports.createVNode)((0, vue_exports.resolveDynamicComponent)(`h${__props.headingLevel}`), {
				id: "vsel-drill-title",
				class: "t-h3 vsel__title"
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(stepLabel.value)}`);
					else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(stepLabel.value), 1)];
				}),
				_: 1
			}), _parent);
			_push(`</div><label class="visually-hidden"${(0, server_renderer_exports.ssrRenderAttr)("for", `vsel-q-${__props.basePath}`)} data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.fahrzeug-suchen-marke-modell"))}</label><div class="vsel__search" data-v-08a69158>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default$1, {
				name: "search",
				size: 20
			}, null, _parent));
			_push(`<input${(0, server_renderer_exports.ssrRenderAttr)("id", `vsel-q-${__props.basePath}`)}${(0, server_renderer_exports.ssrRenderAttr)("value", query.value)} class="field vsel__input" type="search"${(0, server_renderer_exports.ssrRenderAttr)("placeholder", searchHint.value)} autocomplete="off" spellcheck="false" enterkeyhint="search" data-v-08a69158></div><div class="row-list vsel__rows"${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", asksServer.value && (0, vue_exports.unref)(remote).loading.value ? "true" : void 0)} data-v-08a69158><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(rows.value, (row) => {
				_push(`<button class="row-item" type="button"${(0, server_renderer_exports.ssrRenderAttr)("data-vehicle", carOf(row.key))}${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(choice).processing || drilling.value) ? " disabled" : ""} data-v-08a69158><span class="vsel__main" data-v-08a69158><span class="vsel__label" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(row.label)} `);
				if (row.blocked) _push(`<span class="tag tag--unknown vsel__flag" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("fahrzeug.daten-unvollstaendig") + " ")}</span>`);
				else _push(`<!---->`);
				_push(`</span>`);
				if (row.sub) _push(`<span class="data vsel__sub" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(row.sub)}</span>`);
				else _push(`<!---->`);
				if (row.number) _push(`<span class="data vsel__number" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.datensatz-nr-nummer", { nummer: row.number }))}</span>`);
				else _push(`<!---->`);
				_push(`</span>`);
				if (row.note) _push(`<span class="data vsel__note" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(row.note)}</span>`);
				else _push(`<!---->`);
				_push(`</button>`);
			});
			_push(`<!--]-->`);
			if (asksServer.value) {
				_push(`<div class="vsel__found" aria-live="polite" data-v-08a69158>`);
				if ((0, vue_exports.unref)(remote).failed.value) _push(`<p class="quiet vsel__found-line" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.die-suche-laesst-sich-gerade"))}</p>`);
				else if (foundLine.value) _push(`<p class="t-small quiet vsel__found-line" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(foundLine.value)}</p>`);
				else if ((0, vue_exports.unref)(remote).loading.value) _push(`<p class="t-small quiet vsel__found-line" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.suche-laeuft"))}</p>`);
				else _push(`<!---->`);
				_push(`<!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(foundBlocks.value, (block) => {
					_push(`<!--[-->`);
					if (block.title) _push(`<p class="label vsel__found-head" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(block.title)}</p>`);
					else _push(`<!---->`);
					_push(`<!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(block.rows, (row) => {
						_push(`<button class="row-item" type="button"${(0, server_renderer_exports.ssrRenderAttr)("data-vehicle", carOf(row.key))}${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(choice).processing || drilling.value) ? " disabled" : ""} data-v-08a69158><span class="vsel__main" data-v-08a69158><span class="vsel__label" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(row.label)} `);
						if (row.blocked) _push(`<span class="tag tag--unknown vsel__flag" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("fahrzeug.daten-unvollstaendig") + " ")}</span>`);
						else _push(`<!---->`);
						_push(`</span>`);
						if (row.sub) _push(`<span class="data vsel__sub" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(row.sub)}</span>`);
						else _push(`<!---->`);
						if (row.number) _push(`<span class="data vsel__number" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.datensatz-nr-nummer", { nummer: row.number }))}</span>`);
						else _push(`<!---->`);
						_push(`</span>`);
						if (row.note) _push(`<span class="data vsel__note" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)(row.note)}</span>`);
						else _push(`<!---->`);
						_push(`</button>`);
					});
					_push(`<!--]--><!--]-->`);
				});
				_push(`<!--]--></div>`);
			} else _push(`<!---->`);
			if (nothingFound.value) _push(`<p class="quiet vsel__empty" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.kein-treffer-pruefe-die-schreibweise"))}</p>`);
			else if (rows.value.length === 0 && query.value.trim() === "") {
				_push(`<p class="quiet vsel__empty" data-v-08a69158>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.hier-ist-noch-kein-fahrzeug"))} `);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), { href: emptyHref.value }, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fahrzeug.schreib-uns-welches-auto-du"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("fahrzeug.schreib-uns-welches-auto-du")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`. </p>`);
			} else _push(`<!---->`);
			_push(`</div></section></div>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Vehicle/VehicleSelector.vue
var _sfc_setup = VehicleSelector_vue_vue_type_script_setup_true_lang_default.setup;
VehicleSelector_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Vehicle/VehicleSelector.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var VehicleSelector_default = /*#__PURE__*/ _plugin_vue_export_helper_default(VehicleSelector_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-08a69158"]]);
//#endregion
export { VehicleSelector_default as t };
