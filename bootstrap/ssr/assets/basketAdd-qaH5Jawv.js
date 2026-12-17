import { b as useVehicleChangeHref, c as contactHref } from "./useShopFeedback-S6_yQ2EH.js";
import { a as link_default, d as vue_exports, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as formatMoney } from "./num-Br8qlecZ.js";
//#region resources/js/Components/Product/setNames.ts
var same = (a, b) => (a ?? "").trim().toLocaleLowerCase("de-DE") === (b ?? "").trim().toLocaleLowerCase("de-DE");
function setNames(set) {
	const rearBrand = set.rearBrandName ?? set.brandName;
	const rearLine = set.rearName ?? set.name;
	if (same(set.brandName, rearBrand) && same(set.name, rearLine)) return {
		brands: [set.brandName],
		line: set.name,
		front: null,
		rear: null
	};
	if (same(set.brandName, rearBrand)) return {
		brands: [set.brandName],
		line: null,
		front: set.name,
		rear: rearLine
	};
	return {
		brands: [set.brandName, rearBrand],
		line: null,
		front: `${set.brandName} ${set.name}`,
		rear: `${rearBrand} ${rearLine}`
	};
}
//#endregion
//#region resources/js/Pages/Komplettrad/komplettradFlow.ts
var TYRE_CLASSES = [
	"A",
	"B",
	"C",
	"D",
	"E"
];
var NOISE_CLASSES = [
	"A",
	"B",
	"C"
];
function oneSize(size) {
	return size.replace(/ /g, "\xA0");
}
function euFrom(label, title) {
	if (!label || !label.fuel || !label.wetGrip || !TYRE_CLASSES.includes(label.fuel) || !TYRE_CLASSES.includes(label.wetGrip) || label.noiseDb === null || !label.noiseClass || !NOISE_CLASSES.includes(label.noiseClass)) return null;
	return {
		fuel: label.fuel,
		wet: label.wetGrip,
		noiseDb: label.noiseDb,
		noiseClass: label.noiseClass,
		snowGrip: label.snowGrip,
		iceGrip: label.iceGrip,
		eprelId: label.eprelId,
		title
	};
}
function tyreCard(tyre, photos) {
	return {
		key: `t${tyre.id}`,
		mode: "same",
		frontTyreId: tyre.id,
		rearTyreId: null,
		brands: [tyre.brandName],
		name: tyre.name,
		season: tyre.season,
		seasonLabel: tyre.seasonLabel,
		sides: [{
			axle: null,
			line: null,
			size: tyre.sizeLabel,
			facts: tyre.facts ?? "",
			eu: euFrom(tyre.label, `${tyre.brandName} ${tyre.name} · ${oneSize(tyre.sizeLabel)}`)
		}],
		setCents: tyre.tyreSetCents ?? 0,
		set: tyre.tyreSet ?? "",
		each: `${tyre.tyrePrice} je Reifen`,
		unit: "für 4 Reifen",
		perWheel: tyre.perWheel,
		forFourCents: tyre.forFourCents,
		forFour: tyre.forFour,
		prices: tyre.prices ?? [],
		photos: photos[String(tyre.id)] ?? [],
		answer: tyre.answer ?? null,
		isDemo: tyre.isDemo
	};
}
function setCard(set, pair, photos) {
	const names = setNames(set);
	const one = set.frontTyreId === set.rearTyreId;
	const rearBrand = set.rearBrandName ?? set.brandName;
	const rearName = set.rearName ?? set.name;
	const sameSize = set.frontLabel === set.rearLabel;
	const axleTyre = (name, each, pair) => each === void 0 || pair === void 0 ? null : {
		name,
		each,
		pair
	};
	const sides = sameSize && one ? [{
		axle: "vorne und hinten",
		line: null,
		size: set.frontLabel,
		facts: set.frontFacts ?? "",
		eu: euFrom(set.frontEu, `${set.brandName} ${set.name} · ${oneSize(set.frontLabel)}`)
	}] : [{
		axle: "vorne",
		line: names.front,
		size: set.frontLabel,
		facts: set.frontFacts ?? "",
		eu: euFrom(set.frontEu, `${set.brandName} ${set.name} · ${oneSize(set.frontLabel)}`),
		tyre: axleTyre(`${set.brandName} ${set.name}`.trim(), set.frontTyrePrice, set.frontTyreSet)
	}, {
		axle: "hinten",
		line: names.rear,
		size: set.rearLabel,
		facts: set.rearFacts ?? "",
		eu: euFrom(one ? set.frontEu : set.rearEu, `${rearBrand} ${rearName} · ${oneSize(set.rearLabel)}`),
		tyre: axleTyre(`${rearBrand} ${rearName}`.trim(), set.rearTyrePrice, set.rearTyreSet)
	}];
	return {
		key: `${pair.key}:${set.key}`,
		mode: "mixed",
		frontTyreId: set.frontTyreId,
		rearTyreId: set.rearTyreId,
		brands: names.brands,
		name: names.line,
		season: set.season ?? "",
		seasonLabel: set.seasonLabel,
		sides,
		setCents: set.tyreSetCents ?? 0,
		set: set.tyreSet ?? "",
		each: set.frontTyrePrice === set.rearTyrePrice ? `${set.frontTyrePrice} je Reifen` : `vorne ${set.frontTyrePrice}, hinten ${set.rearTyrePrice} je Reifen`,
		unit: "für 2 vorne und 2 hinten",
		perWheel: null,
		forFourCents: set.forFourCents,
		forFour: set.forFour,
		prices: (set.prices ?? []).map((p) => ({
			colourId: p.colourId,
			forFourCents: p.forFourCents,
			forFour: p.forFour
		})),
		photos: photos[String(set.frontTyreId)] ?? [],
		answer: pair.answer ?? null,
		isDemo: set.isDemo
	};
}
function pairView(pair, photos) {
	return {
		key: pair.key,
		number: pair.number,
		front: pair.front,
		rear: pair.rear,
		sameSize: pair.sameSize === true,
		minSentence: pair.minSentence,
		noSet: pair.noSet ?? null,
		answer: pair.answer ?? null,
		cards: pair.sets.map((set) => setCard(set, pair, photos))
	};
}
var NO_TYRES = "Passende Reifen für diese Größe können wir dir gerade nicht anbieten. Die Felge allein kannst du bestellen.";
/** What the server offers for one version, as one kind of card. */
function offerOf(config, photos) {
	const offer = config.komplettrad;
	const mixed = config.mischbereifung ?? null;
	const listed = (offer?.combinations?.length ?? 0) > 0;
	const pairs = (listed ? offer?.combinations ?? [] : mixed?.pairs ?? []).map((pair) => pairView(pair, photos));
	const same = (offer?.tyres ?? []).map((tyre) => tyreCard(tyre, photos));
	const none = same.length === 0 && pairs.every((pair) => pair.cards.length === 0);
	return {
		refusal: none ? pairs.length > 0 ? pairs[0]?.noSet ?? NO_TYRES : offer?.refusal ?? mixed?.refusal ?? NO_TYRES : null,
		refusalCode: none ? pairs.length > 0 ? "NO_TYRE_AVAILABLE" : offer?.refusalCode ?? null : null,
		minSentence: offer?.minSentence ?? null,
		same,
		pairs,
		listed,
		mixedRefusal: mixed?.refusal ?? null,
		rules: mixed?.rules ?? null,
		rulesPage: (mixed?.rulesPage === void 0 ? mixed?.sourcePage : mixed.rulesPage) ?? null,
		sourcePage: offer?.sourcePage ?? mixed?.sourcePage ?? null,
		priceOpen: offer?.priceOpen === true || mixed?.priceOpen === true,
		quantity: offer?.quantity ?? 4,
		perAxle: offer?.perAxle ?? mixed?.perAxle ?? 2
	};
}
/**
* What the product page and the RIMIFY-Check say of a version's Komplettrad before its steps: whether there is one, why not, and from
* what price — the server's lowest figure, per wheel, or the lowest 2 + 2 where only pairs stand.
*/
function setSummary(config) {
	if (config === null) return {
		ready: false,
		refusal: null,
		refusalCode: null,
		from: null,
		fromUnit: "pro Rad",
		fromForFour: null,
		priceOpen: false
	};
	const offer = offerOf(config, {});
	const lowest = (cards) => cards.reduce((low, card) => low === null || card.forFourCents < low.forFourCents ? card : low, null);
	const same = lowest(offer.same);
	const pair = lowest(offer.pairs.flatMap((item) => item.cards));
	return {
		ready: offer.refusal === null,
		refusal: offer.refusal,
		refusalCode: offer.refusalCode,
		from: same?.perWheel ?? pair?.forFour ?? null,
		fromUnit: same !== null ? "pro Rad" : "für 2 + 2",
		fromForFour: lowest([same, pair].filter((card) => card !== null))?.forFour ?? null,
		priceOpen: offer.priceOpen
	};
}
function filterCards(cards, filter, bands) {
	const band = bands.find((b) => b.value === filter.band) ?? null;
	return cards.filter((card) => (filter.seasons.length === 0 || filter.seasons.includes(card.season)) && (filter.brands.length === 0 || card.brands.some((brand) => filter.brands.includes(brand))) && (band === null || (band.from === null || card.setCents > band.from) && (band.to === null || card.setCents <= band.to)));
}
function sortCards(cards, sort) {
	return [...cards].sort((a, b) => {
		if (sort === "marke") return (a.brands[0] ?? "").localeCompare(b.brands[0] ?? "", "de") || (a.name ?? "").localeCompare(b.name ?? "", "de") || a.setCents - b.setCents;
		return sort === "preis-ab" ? b.setCents - a.setCents : a.setCents - b.setCents;
	});
}
function roundedDown(cents) {
	return cents - cents % 5e3;
}
/**
* Up to three price ranges for the tyres on the page, cut at their thirds and rounded. None where a choice would say nothing: three
* tyres or fewer, or ranges of one price. Never a range nothing falls in.
*/
function priceBands(cards) {
	const prices = [...cards.map((card) => card.setCents)].sort((a, b) => a - b);
	if (prices.length < 4) return [];
	const low = roundedDown(prices[Math.floor(prices.length / 3)] ?? 0);
	const high = roundedDown(prices[Math.floor(prices.length * 2 / 3)] ?? 0);
	const within = (from, to) => prices.some((p) => (from === null || p > from) && (to === null || p <= to));
	const bands = [];
	if (low > 0 && within(null, low)) bands.push({
		value: `bis-${low}`,
		label: `bis ${formatMoney(low, true)}`,
		from: null,
		to: low
	});
	if (high > low && within(low, high)) bands.push({
		value: `${low}-${high}`,
		label: `${formatMoney(low, true)} bis ${formatMoney(high, true)}`,
		from: low,
		to: high
	});
	const top = high > low ? high : low;
	if (top > 0 && within(top, null)) bands.push({
		value: `ueber-${top}`,
		label: `über ${formatMoney(top, true)}`,
		from: top,
		to: null
	});
	return bands.length > 1 ? bands : [];
}
/** The extras start empty: nothing chosen for the customer (§ 312a Abs. 3 BGB, D-355), and the sensors asked, never assumed. */
function initialExtras() {
	return {
		colourId: null,
		rdks: null
	};
}
/** The colour the server puts in where none is chosen: the standard one, if it costs nothing (Basket::freeStandardColour, D-355). */
function freeStandardColour(colours) {
	const standard = colours.find((colour) => colour.isDefault) ?? colours[0] ?? null;
	return standard?.surchargeCents === 0 ? standard : null;
}
/**
* What „Weiter: Warenkorb“ still waits for, in a sentence, or null: the answer on the sensors (the client's change of 05.11.2026), and
* the weights' colour where none comes free, which the basket would refuse only after the customer got there.
*/
function extrasHint(tpms, rdks, colours = [], colourId = null) {
	const sensors = tpms !== null && tpms !== void 0 && rdks === null;
	const colour = colours.length > 0 && colourId === null && freeStandardColour(colours) === null;
	if (sensors && colour) return "Wähl zuerst eine Farbe für die Wuchtgewichte und sag uns, ob du RDKS-Sensoren brauchst.";
	if (colour) return "Wähl zuerst eine Farbe für die Wuchtgewichte.";
	return sensors ? "Sag uns zuerst, ob du RDKS-Sensoren brauchst." : null;
}
function priceWith(card, colourId) {
	return card.prices.find((p) => p.colourId === colourId) ?? {
		forFourCents: card.forFourCents,
		forFour: card.forFour
	};
}
/**
* The Komplettrad as its lines: rims, tyres, mounting, the weights' colour, the sensors where asked for. The server's figures, each its
* own; the sum is the set's own figure with the colour chosen, plus the sensors.
*/
function flowSum(config, card, mounting, colour, tpms, rdks, wheelsInBasket = 0) {
	const tyres = card.sides.map((side) => side.axle === null ? `4 × ${side.size}` : side.axle === "vorne und hinten" ? `2 + 2 × ${side.size}` : `${side.axle === "vorne" ? "Vorne" : "Hinten"} 2 × ${side.size}`).join(" · ");
	const rims = config.rearId !== void 0 && (config.setRims?.length ?? 0) === 2 ? config.setRims.map((rim) => ({
		label: `2 Felgen ${rim.axle}`,
		detail: `${rim.size} · 2 × ${rim.each}`,
		price: rim.total
	})) : [{
		label: "4 Felgen",
		detail: config.fullLabel,
		price: config.priceForFour ?? ""
	}];
	const tyreLines = card.sides.length === 2 && card.sides.every((side) => side.tyre != null) ? card.sides.map((side) => ({
		label: `2 Reifen ${side.axle}`,
		detail: `${side.tyre.name} · ${side.size} · 2 × ${side.tyre.each}`,
		price: side.tyre.pair
	})) : [{
		label: `4 Reifen ${[card.brands.join(" · "), card.name].filter(Boolean).join(" ")}`,
		detail: tyres,
		price: card.set
	}];
	const lines = [
		...rims,
		...tyreLines,
		{
			label: "Montage und Auswuchten",
			detail: mounting === null ? "Der Preis dafür steht noch nicht fest." : `4 Räder, je ${mounting.each}`,
			price: mounting?.total ?? "–"
		}
	];
	if (colour !== null) lines.push({
		label: `Wuchtgewichte ${colour.name}`,
		detail: colour.surchargeCents === 0 ? "für 4 Räder" : `für 4 Räder, je ${colour.surcharge}`,
		price: colour.surchargeCents === 0 ? "ohne Aufpreis" : colour.surchargeForFour ?? colour.surcharge
	});
	const sensors = rdks === "ja" && tpms?.available === true;
	if (sensors) lines.push({
		label: "RDKS-Sensoren",
		detail: `${tpms.line ?? ""}, ${wheelsInBasket > 0 ? "für alle Räder im Warenkorb" : "gleich mit eingesetzt"}`,
		price: tpms.yesTotal ?? ""
	});
	if (rdks === "nein") {
		lines.push({
			label: "RDKS-Sensoren",
			detail: "Ohne Sensoren",
			price: "–"
		});
		lines.push({
			label: "Ventile (inklusive)",
			detail: "für 4 Räder",
			price: formatMoney(0)
		});
	}
	return {
		lines,
		totalCents: priceWith(card, colour?.id ?? null).forFourCents + (sensors ? tpms.yesTotalCents ?? 0 : 0),
		open: mounting === null
	};
}
//#endregion
//#region resources/js/Components/Product/FitmentDetail.vue?vue&type=script&setup=true&lang.ts
var FitmentDetail_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "FitmentDetail",
	__ssrInlineRender: true,
	props: {
		detail: {},
		vehicleLabel: {},
		omit: { default: () => [] }
	},
	setup(__props) {
		/**
		* What the Gutachten asks of the chosen car, in full (Block D, item 15), in the order the Borbet brief §5 sets:
		* Abnahme, Arbeiten am Fahrzeug with the millimetres its document prints for this Fahrzeugtyp, Befestigung with
		* the bolt sets and their torque, Reifen with each size's axle, band and printed minimum — and beside them the
		* notes. Every sentence is the answer's documents' own.
		*
		* Full width below the purchase, on the page's own split: what the customer has to do on the left, what they
		* should know on the right. A Nachtrag gives one car forty sentences; the check panel keeps the overview and the
		* buy button where they are, and links here.
		*/
		const props = __props;
		const TODO = [
			"Abnahme",
			"Arbeiten am Fahrzeug",
			"Befestigung",
			"Reifen"
		];
		const todo = (0, vue_exports.computed)(() => TODO.map((title) => ({
			title,
			groups: grouped(props.detail.sections.find((s) => s.title === title)?.items ?? [])
		})).filter((section) => section.groups.length > 0 || section.title === "Befestigung" && props.detail.fasteners.length > 0 || section.title === "Reifen" && props.detail.tyres.length > 0));
		const notes = (0, vue_exports.computed)(() => grouped(props.detail.sections.find((s) => s.title === "Hinweise")?.items ?? []));
		function forSizes(sizes) {
			if (!sizes?.length) return null;
			return `Nur bei ${sizes.length === 1 ? sizes[0] : `${sizes.slice(0, -1).join(", ")} und ${sizes[sizes.length - 1]}`}`;
		}
		function grouped(listed) {
			const items = listed.filter((i) => !props.omit.includes(i.text));
			const all = items.filter((i) => !i.sizes?.length && !i.own);
			const own = items.filter((i) => !i.sizes?.length && i.own);
			const bySizes = /* @__PURE__ */ new Map();
			for (const item of items.filter((i) => i.sizes?.length)) {
				const label = forSizes(item.sizes) ?? "";
				bySizes.set(label, [...bySizes.get(label) ?? [], item]);
			}
			return [
				...all.length ? [{
					key: "all",
					label: bySizes.size > 0 ? "Für jede zulässige Reifengröße" : null,
					items: all
				}] : [],
				...own.length ? [{
					key: "own",
					label: null,
					items: own
				}] : [],
				...[...bySizes.entries()].map(([label, list]) => ({
					key: label,
					label,
					items: list
				}))
			];
		}
		const hasOwn = (0, vue_exports.computed)(() => props.detail.sections.some((s) => s.items.some((i) => i.own)));
		const namesNachtrag = (0, vue_exports.computed)(() => props.detail.fasteners.some((f) => /Nachtrag/.test(f.limit ?? "")));
		const original = (0, vue_exports.computed)(() => props.detail.original ?? []);
		const originalGroups = (0, vue_exports.computed)(() => {
			const all = original.value.filter((i) => !i.sizes?.length);
			const bySizes = /* @__PURE__ */ new Map();
			for (const item of original.value.filter((i) => i.sizes?.length)) {
				const label = forSizes(item.sizes) ?? "";
				bySizes.set(label, [...bySizes.get(label) ?? [], item]);
			}
			return [...all.length ? [{
				key: "all",
				label: bySizes.size > 0 ? "Für jede zulässige Reifengröße" : null,
				items: all
			}] : [], ...[...bySizes.entries()].map(([label, items]) => ({
				key: label,
				label,
				items
			}))];
		});
		const originalBySize = (0, vue_exports.computed)(() => originalGroups.value.some((group) => group.label !== null));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				id: "auflagen",
				class: "fdt",
				"aria-labelledby": "fdt-h"
			}, _attrs))} data-v-1a581694><h2 id="fdt-h" class="h2 fdt__h" tabindex="-1" data-v-1a581694>Was das Gutachten für ${(0, server_renderer_exports.ssrInterpolate)(__props.vehicleLabel)} verlangt</h2><p class="small muted fdt__lede" data-v-1a581694> Der Wortlaut des Gutachtens, wie er bei uns hinterlegt ist.`);
			if (hasOwn.value) _push(`<!--[--> Was mit „Unser Hinweis“ beginnt, kommt von uns.<!--]-->`);
			else _push(`<!---->`);
			_push(`</p><div class="fdt__cols" data-v-1a581694><div class="fdt__main" data-v-1a581694><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(todo.value, (section) => {
				_push(`<div class="fdt__sec" data-v-1a581694><h3 class="h4 fdt__sec-h" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(section.title)}</h3><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(section.groups, (group) => {
					_push(`<!--[-->`);
					if (group.label) _push(`<p class="fdt__for" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(group.label)}</p>`);
					else _push(`<!---->`);
					_push(`<ul class="fdt__list" data-v-1a581694><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(group.items, (item) => {
						_push(`<li data-v-1a581694>`);
						if (item.own) _push(`<span class="fdt__own" data-v-1a581694>Unser Hinweis: </span>`);
						else _push(`<!---->`);
						_push(`${(0, server_renderer_exports.ssrInterpolate)(item.text)} `);
						if (item.measures.length) {
							_push(`<ul class="fdt__measures" data-v-1a581694><!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(item.measures, (measure) => {
								_push(`<li data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(measure)}</li>`);
							});
							_push(`<!--]--></ul>`);
						} else _push(`<!---->`);
						_push(`</li>`);
					});
					_push(`<!--]--></ul><!--]-->`);
				});
				_push(`<!--]-->`);
				if (section.title === "Befestigung" && __props.detail.fasteners.length) {
					_push(`<table class="fdt__table" data-v-1a581694><thead data-v-1a581694><tr data-v-1a581694><th scope="col" data-v-1a581694>Schraube</th><th scope="col" data-v-1a581694>Anzugsmoment</th><th scope="col" data-v-1a581694>Artikel</th><th scope="col" data-v-1a581694>Gilt</th></tr></thead><tbody data-v-1a581694><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.detail.fasteners, (bolt) => {
						_push(`<tr data-v-1a581694><td data-label="Schraube" class="fdt__key" data-v-1a581694>`);
						if (bolt.number) _push(`<!--[-->Nr. ${(0, server_renderer_exports.ssrInterpolate)(bolt.number)} · <!--]-->`);
						else _push(`<!---->`);
						_push(`${(0, server_renderer_exports.ssrInterpolate)(bolt.label)}</td><td data-label="Anzugsmoment" class="fdt__num" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(bolt.torque ?? "–")}</td><td data-label="Artikel" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(bolt.article ?? "–")}</td><td data-label="Gilt" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(bolt.limit ?? "für diesen Typ")}</td></tr>`);
					});
					_push(`<!--]--></tbody></table>`);
				} else _push(`<!---->`);
				if (section.title === "Befestigung" && namesNachtrag.value) _push(`<p class="small muted fdt__aside" data-v-1a581694> „Nachtrag“ meint hier den Stand der EG-Typgenehmigung deines Fahrzeugs, nicht den des Gutachtens. Er steht in Feld K der Zulassungsbescheinigung Teil I: die Ziffern nach dem letzten Sternchen, bei …*04 also „04“. </p>`);
				else _push(`<!---->`);
				if (section.title === "Reifen" && __props.detail.tyres.length) {
					_push(`<table class="fdt__table" data-v-1a581694><thead data-v-1a581694><tr data-v-1a581694><th scope="col" data-v-1a581694>Größe</th><th scope="col" data-v-1a581694>Achse</th><th scope="col" data-v-1a581694>Motorleistung</th><th scope="col" data-v-1a581694>Mindestens laut Gutachten</th></tr></thead><tbody data-v-1a581694><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.detail.tyres, (size) => {
						_push(`<tr data-v-1a581694><td data-label="Größe" class="fdt__key fdt__num" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(size.label)}</td><td data-label="Achse" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(size.axle)}</td><td data-label="Motorleistung" class="fdt__num" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(size.band ?? "–")}</td><td data-label="Mindestens laut Gutachten" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(size.minimum ?? "–")}</td></tr>`);
					});
					_push(`<!--]--></tbody></table>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			});
			_push(`<!--]--></div>`);
			if (notes.value.length || __props.detail.notices.length) {
				_push(`<div class="fdt__side" data-v-1a581694>`);
				if (notes.value.length) {
					_push(`<div class="fdt__sec" data-v-1a581694><h3 class="h4 fdt__sec-h" data-v-1a581694>Hinweise</h3><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(notes.value, (group) => {
						_push(`<!--[-->`);
						if (group.label) _push(`<p class="fdt__for" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(group.label)}</p>`);
						else _push(`<!---->`);
						_push(`<ul class="fdt__list fdt__list--note" data-v-1a581694><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(group.items, (item) => {
							_push(`<li data-v-1a581694>`);
							if (item.own) _push(`<span class="fdt__own" data-v-1a581694>Unser Hinweis: </span>`);
							else _push(`<!---->`);
							_push(`${(0, server_renderer_exports.ssrInterpolate)(item.text)}</li>`);
						});
						_push(`<!--]--></ul><!--]-->`);
					});
					_push(`<!--]--></div>`);
				} else _push(`<!---->`);
				if (__props.detail.notices.length) {
					_push(`<div class="fdt__sec" data-v-1a581694><h3 class="h4 fdt__sec-h" data-v-1a581694>Hinweise des Gutachtens</h3><ul class="fdt__list fdt__list--note" data-v-1a581694><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.detail.notices, (notice) => {
						_push(`<li data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(notice)}</li>`);
					});
					_push(`<!--]--></ul></div>`);
				} else _push(`<!---->`);
				_push(`</div>`);
			} else _push(`<!---->`);
			_push(`</div>`);
			if (original.value.length) {
				_push(`<details class="fdt__original" data-original data-v-1a581694><summary class="fdt__original-toggle" data-v-1a581694>Originaltext anzeigen</summary><p class="small muted fdt__original-lede" data-v-1a581694> Der bei uns hinterlegte Wortlaut des Gutachtens, ohne unsere Gliederung.`);
				if (originalBySize.value) _push(`<!--[--> Gilt ein Satz nur für bestimmte Reifengrößen, stehen diese Größen direkt darüber.<!--]-->`);
				else _push(`<!---->`);
				_push(`</p><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(originalGroups.value, (group) => {
					_push(`<!--[-->`);
					if (group.label) _push(`<p class="fdt__for" data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(group.label)}</p>`);
					else _push(`<!---->`);
					_push(`<ul class="fdt__list fdt__list--note" data-v-1a581694><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(group.items, (item) => {
						_push(`<li data-v-1a581694>${(0, server_renderer_exports.ssrInterpolate)(item.text)}`);
						if (item.page) _push(`<span class="fdt__page" data-v-1a581694> (Seite ${(0, server_renderer_exports.ssrInterpolate)(item.page)})</span>`);
						else _push(`<!---->`);
						_push(`</li>`);
					});
					_push(`<!--]--></ul><!--]-->`);
				});
				_push(`<!--]--></details>`);
			} else _push(`<!---->`);
			_push(`</section>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Product/FitmentDetail.vue
var _sfc_setup$1 = FitmentDetail_vue_vue_type_script_setup_true_lang_default.setup;
FitmentDetail_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Product/FitmentDetail.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var FitmentDetail_default = /*#__PURE__*/ _plugin_vue_export_helper_default(FitmentDetail_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1a581694"]]);
//#endregion
//#region resources/js/Components/Product/KomplettradRefusal.vue?vue&type=script&setup=true&lang.ts
var KomplettradRefusal_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "KomplettradRefusal",
	__ssrInlineRender: true,
	props: {
		sentence: {},
		code: {}
	},
	setup(__props) {
		/**
		* Why there is no Komplettrad for this size: one sentence and a way forward, never an empty panel and never a dead end. The refusal code
		* is never rendered — it only picks which routes make sense: the selector when the car is missing, the contact form when a person has
		* to look at it — where the tyres wait for the car's figures too (D-286): the shop asks the customer for none since D-524.
		*/
		const props = __props;
		const page = usePage();
		const carHref = useVehicleChangeHref();
		const forward = (0, vue_exports.computed)(() => ({
			vehicle: props.code === "NO_VEHICLE" || props.code === "VERDICT_RESTORED",
			contact: props.code !== "NO_VEHICLE"
		}));
		const askHref = (0, vue_exports.computed)(() => contactHref({
			subject: "Frage zum Komplettrad",
			from: page.url
		}));
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "notice kr-refusal" }, _attrs))} data-v-58d0b162>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "info",
				size: 20
			}, null, _parent));
			_push(`<div data-v-58d0b162><p class="kr-refusal__text" data-v-58d0b162>${(0, server_renderer_exports.ssrInterpolate)(__props.sentence)}</p>`);
			if (forward.value.vehicle || forward.value.contact) {
				_push(`<p class="kr-refusal__routes" data-v-58d0b162>`);
				if (forward.value.vehicle) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: (0, vue_exports.unref)(carHref),
					class: "btn btn--secondary btn--sm"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Fahrzeug wählen`);
						else return [(0, vue_exports.createTextVNode)("Fahrzeug wählen")];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				if (forward.value.contact) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: askHref.value,
					class: "link kr-refusal__mail"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Schreib uns`);
						else return [(0, vue_exports.createTextVNode)("Schreib uns")];
					}),
					_: 1
				}, _parent));
				else _push(`<!---->`);
				_push(`</p>`);
			} else _push(`<!---->`);
			_push(`</div></div>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Product/KomplettradRefusal.vue
var _sfc_setup = KomplettradRefusal_vue_vue_type_script_setup_true_lang_default.setup;
KomplettradRefusal_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Product/KomplettradRefusal.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var KomplettradRefusal_default = /*#__PURE__*/ _plugin_vue_export_helper_default(KomplettradRefusal_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-58d0b162"]]);
//#endregion
//#region resources/js/lib/basketAdd.ts
/** What every way into the basket says where the connection is gone: nothing was added, and a second press tries again. */
var OFFLINE_ADD = "Keine Verbindung – es wurde nichts in den Warenkorb gelegt. Versuch es gleich noch einmal.";
//#endregion
export { filterCards as a, initialExtras as c, setSummary as d, sortCards as f, extrasHint as i, offerOf as l, KomplettradRefusal_default as n, flowSum as o, FitmentDetail_default as r, freeStandardColour as s, OFFLINE_ADD as t, priceBands as u };
