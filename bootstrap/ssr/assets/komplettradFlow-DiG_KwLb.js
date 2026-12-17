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
function pairView(pair) {
	return {
		key: pair.key,
		slug: pair.slug,
		number: pair.number,
		front: pair.front,
		rear: pair.rear,
		sameSize: pair.sameSize === true,
		minSentence: pair.minSentence,
		noSet: pair.noSet ?? null,
		answer: pair.answer ?? null,
		hasSet: (pair.noSet ?? null) === null && (pair.from ?? null) !== null,
		from: pair.from ?? null
	};
}
/** One tyre of a row of the tyre step as its tile shows it (D-532): `count` of it on its axle — two, or four alike. */
function stepCard(tyre, row, photos) {
	return {
		key: `${row.axle}:${tyre.id}`,
		mode: row.axle === "alle" ? "same" : "mixed",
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
			facts: tyre.facts,
			eu: euFrom(tyre.label, `${tyre.brandName} ${tyre.name} · ${oneSize(tyre.sizeLabel)}`)
		}],
		setCents: tyre.tyresCents,
		set: tyre.tyres,
		each: `${tyre.tyrePrice} je Reifen`,
		unit: `für ${tyre.count} Reifen`,
		perWheel: tyre.perWheel,
		forFourCents: tyre.wheelsCents,
		forFour: tyre.wheels,
		prices: tyre.prices.map((p) => ({
			colourId: p.colourId,
			forFourCents: p.wheelsCents,
			forFour: p.wheels
		})),
		photos: photos[String(tyre.id)] ?? [],
		answer: tyre.answer ?? null,
		isDemo: tyre.isDemo,
		match: tyre.match
	};
}
/**
* Whether a rear tyre goes with the front one chosen (D-532), and if not, the difference in a few words: the season, or — where
* the document asks one on every tyre — the maker or the profile. The server's key decides; the words only name it.
*/
function goesWith(front, rear) {
	if (front === null || front.match !== null && front.match === rear.match) return {
		ok: true,
		reason: null
	};
	const fold = (value) => value.trim().toLocaleLowerCase("de-DE");
	if (fold(front.season) !== fold(rear.season)) return {
		ok: false,
		reason: "Andere Saison als vorne"
	};
	return {
		ok: false,
		reason: fold(front.brandName) !== fold(rear.brandName) ? "Anderer Hersteller als vorne" : fold(front.name) !== fold(rear.name) ? "Anderes Profil als vorne" : "Passt nicht zum Reifen vorne"
	};
}
/**
* The set chosen as one card for the next steps and the basket: four alike, or each axle's two together (D-532) — the server's
* figures added in whole cents, each axle's on a line of its own (D-527). Null until every row has its tyre.
*/
function chosenSet(rows, pair, photos) {
	if (rows.length === 0 || rows.some((row) => row.chosen === null)) return null;
	if (rows.length === 1) return stepCard(rows[0].chosen, rows[0], photos);
	const front = rows.find((row) => row.axle === "vorne")?.chosen ?? null;
	const rear = rows.find((row) => row.axle === "hinten")?.chosen ?? null;
	if (front === null || rear === null || !goesWith(front, rear).ok) return null;
	const names = setNames({
		brandName: front.brandName,
		name: front.name,
		rearBrandName: rear.brandName,
		rearName: rear.name
	});
	const one = front.id === rear.id;
	const axleTyre = (tyre) => ({
		name: `${tyre.brandName} ${tyre.name}`.trim(),
		each: tyre.tyrePrice,
		pair: tyre.tyres
	});
	const sides = one && front.sizeLabel === rear.sizeLabel ? [{
		axle: "vorne und hinten",
		line: null,
		size: front.sizeLabel,
		facts: front.facts,
		eu: euFrom(front.label, `${front.brandName} ${front.name} · ${oneSize(front.sizeLabel)}`)
	}] : [{
		axle: "vorne",
		line: names.front,
		size: front.sizeLabel,
		facts: front.facts,
		eu: euFrom(front.label, `${front.brandName} ${front.name} · ${oneSize(front.sizeLabel)}`),
		tyre: axleTyre(front)
	}, {
		axle: "hinten",
		line: names.rear,
		size: rear.sizeLabel,
		facts: rear.facts,
		eu: euFrom(rear.label, `${rear.brandName} ${rear.name} · ${oneSize(rear.sizeLabel)}`),
		tyre: axleTyre(rear)
	}];
	const setCents = front.tyresCents + rear.tyresCents;
	const forFourCents = front.wheelsCents + rear.wheelsCents;
	return {
		key: `${pair?.key ?? ""}:${front.id}-${rear.id}`,
		mode: "mixed",
		frontTyreId: front.id,
		rearTyreId: rear.id,
		brands: names.brands,
		name: names.line,
		season: front.season,
		seasonLabel: front.seasonLabel,
		sides,
		setCents,
		set: formatMoney(setCents),
		each: front.tyrePrice === rear.tyrePrice ? `${front.tyrePrice} je Reifen` : `vorne ${front.tyrePrice}, hinten ${rear.tyrePrice} je Reifen`,
		unit: "für 2 vorne und 2 hinten",
		perWheel: null,
		forFourCents,
		forFour: formatMoney(forFourCents),
		prices: front.prices.flatMap((p) => {
			const other = rear.prices.find((q) => q.colourId === p.colourId);
			return other === void 0 ? [] : [{
				colourId: p.colourId,
				forFourCents: p.wheelsCents + other.wheelsCents,
				forFour: formatMoney(p.wheelsCents + other.wheelsCents)
			}];
		}),
		photos: photos[String(front.id)] ?? [],
		answer: pair?.answer ?? null,
		isDemo: front.isDemo || rear.isDemo
	};
}
var NO_TYRES = "Passende Reifen für diese Größe können wir dir gerade nicht anbieten. Die Felge allein kannst du bestellen.";
/** What the server offers for one version, as one kind of card. */
function offerOf(config, photos) {
	const offer = config.komplettrad;
	const mixed = config.mischbereifung ?? null;
	const listed = (offer?.combinations?.length ?? 0) > 0;
	const pairs = (listed ? offer?.combinations ?? [] : mixed?.pairs ?? []).map((pair) => pairView(pair));
	const same = (offer?.tyres ?? []).map((tyre) => tyreCard(tyre, photos));
	const none = same.length === 0 && pairs.every((pair) => !pair.hasSet);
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
	const same = offer.same.reduce((low, card) => low === null || card.forFourCents < low.forFourCents ? card : low, null);
	const pair = offer.pairs.reduce((low, item) => item.from !== null && (low === null || item.from.forFourCents < low.forFourCents) ? item.from : low, null);
	const four = [same === null ? null : {
		forFourCents: same.forFourCents,
		forFour: same.forFour
	}, pair].filter((item) => item !== null);
	return {
		ready: offer.refusal === null,
		refusal: offer.refusal,
		refusalCode: offer.refusalCode,
		from: same?.perWheel ?? pair?.forFour ?? null,
		fromUnit: same !== null ? "pro Rad" : "für 2 + 2",
		fromForFour: four.reduce((low, item) => low === null || item.forFourCents < low.forFourCents ? item : low, null)?.forFour ?? null,
		priceOpen: offer.priceOpen
	};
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
export { goesWith as a, priceWith as c, freeStandardColour as i, setSummary as l, extrasHint as n, initialExtras as o, flowSum as r, offerOf as s, chosenSet as t, stepCard as u };
