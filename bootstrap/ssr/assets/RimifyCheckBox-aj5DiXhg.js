import { a as link_default, d as vue_exports } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as ConditionGroups_default } from "./ConditionGroups-BwdOTId-.js";
import { t as Icon_default } from "./Icon-CYoqlV9Q.js";
import { a as entryLine, n as ENTRY_REQUIRED, t as ABNAHME_REQUIRED } from "./papers-C9-XXhTz.js";
import { i as tyreUnconfirmed } from "./basketAdd-C_trgO7r.js";
import { t as ValueText_default } from "./ValueText-YEd3Pu5w.js";
import { t as BuildForm_default } from "./BuildForm-ChsYt0-L.js";
import { i as fitsWhole, n as LINE_ROOM, r as countedDe } from "./auflagen-GU7i_IxY.js";
//#region resources/js/Components/Fitment/RimifyCheckBox.vue?vue&type=script&setup=true&lang.ts
var TYRE_LINE = "Für einige Reifengrößen gelten Auflagen – siehe unten.";
var LINK = "siehe unten";
var RimifyCheckBox_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "RimifyCheckBox",
	__ssrInlineRender: true,
	props: {
		verdict: {},
		vehicle: {},
		texts: {},
		configId: { default: null },
		askHref: { default: null },
		linksOnly: {
			type: Boolean,
			default: false
		},
		combination: { default: null }
	},
	setup(__props) {
		/**
		* The RIMIFY-Check box (the client's lists: Storefront 2.1 items 10 and 12; D-528) — one component for the product page and, from
		* Release B, the Komplettrad's tyre step. Under the purchase, the page's full width: the admin's title naming the car and its
		* sentence (Inhalte › Texte), coloured by the answer — green for „Freigegeben“, the codes' colours for „Mit Auflagen“ (D-439), grey
		* for „Noch nicht bestätigt“, red for „Nicht freigegeben“ —, the rim's own Auflagen (the vehicle-general codes only, never a tyre
		* combination's: A1, D-523), the paper, its PDF and „RIMIFY-Check drucken oder teilen“. No rows per half, no tyre minimum, no list
		* of sizes: the section below says what the Gutachten asks with which tyres.
		*
		* In the tyre step (`combination`, D-532) it speaks of the tyre sizes chosen — a combination per axle, or one size on all four: its
		* Auflagen in full under each axle's name, or „Keine Auflagen.“ (the client's lists: Storefront 2.1 items 3 and 5), only that
		* combination's (A1, D-523), the Eintragung where a code asks for it, the colour the admin gave its codes and the paper. No tyre
		* minimum, no papers to type in (D-524), nothing to print: the answer for the wheel stands on the product page.
		*
		* What CLAUDE.md asks of an open answer stays: the reason where we refuse or do not know (R-17), the tyres' open half with the
		* fields it waits for (R-03), the question where the answer waits for the car's build, the way to other wheels (R-09).
		*/
		const props = __props;
		const notesOnly = (0, vue_exports.computed)(() => props.vehicle !== null && props.verdict?.status === "CONDITIONAL" && props.verdict.notesOnly === true);
		const tyreOpen = (0, vue_exports.computed)(() => tyreUnconfirmed(props.verdict));
		const tyreNotGranted = (0, vue_exports.computed)(() => props.verdict?.tyre?.status === "UNKNOWN" || props.verdict?.tyre?.status === "NOT_PERMITTED");
		const owed = (0, vue_exports.computed)(() => tyreOpen.value ? props.verdict?.tyre?.owed ?? [] : []);
		const missing = (0, vue_exports.computed)(() => props.verdict?.missing ?? []);
		const answer = (0, vue_exports.computed)(() => {
			if (notesOnly.value) return "freigegeben";
			switch (props.verdict?.status) {
				case "PERMITTED": return "freigegeben";
				case "CONDITIONAL": return "auflagen";
				case "NOT_PERMITTED": return "nicht";
				default: return "offen";
			}
		});
		const tone = (0, vue_exports.computed)(() => {
			if (props.vehicle === null || props.verdict === null) return {
				cls: "rcheck-panel--unknown",
				icon: "info"
			};
			switch (answer.value) {
				case "freigegeben": return {
					cls: "rcheck-panel--ok",
					icon: "check-circle"
				};
				case "auflagen": {
					const hint = props.verdict.wheelHint ?? props.verdict.hint ?? "yellow";
					return hint === "green" ? {
						cls: "rcheck-panel--ok",
						icon: "check-circle"
					} : hint === "red" ? {
						cls: "rcheck-panel--danger",
						icon: "warning"
					} : {
						cls: "rcheck-panel--warn",
						icon: "warning"
					};
				}
				case "nicht": return {
					cls: "rcheck-panel--danger",
					icon: "close"
				};
				default: return {
					cls: "rcheck-panel--unknown",
					icon: "info"
				};
			}
		});
		const fill = (text) => (text ?? "").replaceAll("{fahrzeug}", props.vehicle?.label ?? "").trim();
		const special = (0, vue_exports.computed)(() => props.verdict?.status === "UNKNOWN" && (missing.value.length > 0 || tyreOpen.value));
		const title = (0, vue_exports.computed)(() => {
			if (props.vehicle === null) return "Noch kein Fahrzeug gewählt.";
			if (props.verdict === null) return `Prüfung für ${props.vehicle.label}`;
			if (missing.value.length > 0 && props.verdict.status === "UNKNOWN") return `Noch offen für ${props.vehicle.label}`;
			if (tyreOpen.value) return `${props.verdict.wheelStatus === "CONDITIONAL" ? "Felge freigegeben mit Auflagen" : "Felge freigegeben"} · ${owed.value.length > 0 ? "Reifen" : "Reifengröße"} noch nicht bestätigt`;
			return fill(props.texts[`${answer.value}.titel`]) || `Prüfung für ${props.vehicle.label}`;
		});
		const sentence = (0, vue_exports.computed)(() => props.vehicle === null || props.verdict === null || special.value ? "" : fill(props.texts[`${answer.value}.satz`]));
		const openLead = (0, vue_exports.computed)(() => {
			if (!tyreOpen.value || props.vehicle === null) return null;
			const approved = `Die Felge selbst ist für ${props.vehicle.label}${props.verdict?.wheelStatus === "CONDITIONAL" ? " mit Auflagen" : ""} freigegeben`;
			return props.verdict?.rimSellable === true ? `${approved} – nur mit einer der zulässigen Reifengrößen. Die Reifen dazu können wir noch nicht bestätigen. Die Felge allein kannst du schon bestellen.` : `${approved}. ${owed.value.length > 0 ? "Die Reifen" : "Die Reifengröße"} dazu können wir noch nicht bestätigen.`;
		});
		const sayable = (0, vue_exports.computed)(() => props.verdict !== null && (props.verdict.status === "PERMITTED" || props.verdict.status === "CONDITIONAL" || tyreOpen.value));
		const entry = (0, vue_exports.computed)(() => {
			if (!sayable.value || props.verdict === null) return null;
			const line = entryLine(props.verdict.wheelEntry ?? props.verdict.requiresEntry, props.verdict.papersExempt === true);
			const note = props.verdict.entryNoteDe ?? null;
			return line !== null && note !== null && /eintragung|abnahme/i.test(note) ? note : line;
		});
		const conditions = (0, vue_exports.computed)(() => {
			const verdict = props.verdict;
			if (verdict === null || !(verdict.status === "CONDITIONAL" || tyreOpen.value)) return [];
			const said = [
				entry.value ?? "",
				ENTRY_REQUIRED,
				ABNAHME_REQUIRED
			];
			return (verdict.conditionGroups?.combination ?? []).filter((condition) => !said.includes(condition));
		});
		const tyreLine = (0, vue_exports.computed)(() => {
			const text = fill(props.texts["reifen.hinweis"]) || TYRE_LINE;
			const at = text.indexOf(LINK);
			return at === -1 ? {
				before: text,
				link: "",
				after: ""
			} : {
				before: text.slice(0, at),
				link: LINK,
				after: text.slice(at + 11)
			};
		});
		const tyreBound = (0, vue_exports.computed)(() => {
			const groups = props.verdict?.conditionGroups;
			return groups !== void 0 && groups !== null && props.verdict?.detail != null && (groups.sizes.some((size) => size.conditions.length > 0) || (groups.pairs ?? []).length > 0);
		});
		const reason = (0, vue_exports.computed)(() => {
			const verdict = props.verdict;
			if (verdict === null || !verdict.reason || missing.value.length > 0 || sayable.value) return null;
			return (verdict.tyre?.lines ?? []).includes(verdict.reason) || verdict.reason === verdict.tyre?.summary ? null : verdict.reason;
		});
		const documentLine = (0, vue_exports.computed)(() => {
			const document = props.verdict?.document;
			if (!document) return null;
			const line = [document.issuer, document.number].filter((part) => typeof part === "string" && part.trim() !== "").join(" · ") || null;
			const others = document.others ?? [];
			return others.length === 0 ? line : [line, ...others].filter((part) => part !== null).join(" und ");
		});
		const elsewhere = (0, vue_exports.computed)(() => {
			const verdict = props.verdict;
			if (props.vehicle === null || verdict === null || tyreOpen.value || missing.value.length > 0) return null;
			return verdict.status === "NOT_PERMITTED" || verdict.status === "UNKNOWN" ? `/felgen?fahrzeug=${props.vehicle.id}` : null;
		});
		const files = (0, vue_exports.computed)(() => props.verdict?.document?.files ?? []);
		const standing = (0, vue_exports.computed)(() => {
			const answer = props.combination?.answer;
			return answer?.standing ?? (answer && (answer.combination.length > 0 || answer.sizes.some((size) => size.conditions.length > 0)) ? "auflagen" : "keine");
		});
		const comboKey = (0, vue_exports.computed)(() => standing.value === "auflagen" ? "auflagen" : "freigegeben");
		const comboTone = (0, vue_exports.computed)(() => {
			if (standing.value !== "auflagen") return {
				cls: "rcheck-panel--ok",
				icon: "check-circle"
			};
			const hint = props.combination?.answer.hint;
			return hint === "red" ? {
				cls: "rcheck-panel--danger",
				icon: "warning"
			} : hint === "green" ? {
				cls: "rcheck-panel--ok",
				icon: "check-circle"
			} : {
				cls: "rcheck-panel--warn",
				icon: "warning"
			};
		});
		const comboTitle = (0, vue_exports.computed)(() => {
			const label = props.vehicle?.label ?? "";
			return fill(props.texts[`${comboKey.value}.titel`]) || (comboKey.value === "auflagen" ? `Mit Auflagen freigegeben für ${label}` : `Freigegeben für ${label}`);
		});
		const comboSentence = (0, vue_exports.computed)(() => fill(props.texts[`${comboKey.value}.satz`]));
		const comboEntry = (0, vue_exports.computed)(() => props.combination?.answer.entry === true ? entryLine(true, props.verdict?.papersExempt === true) : null);
		const comboSentences = (0, vue_exports.computed)(() => props.combination ? [...props.combination.answer.combination, ...props.combination.answer.sizes.flatMap((size) => size.conditions)] : []);
		const comboFolded = (0, vue_exports.computed)(() => !fitsWhole(comboSentences.value, LINE_ROOM));
		const issuing = (0, vue_exports.ref)(false);
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.combination && __props.vehicle) {
				_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
					class: ["rcheck-panel rcb", comboTone.value.cls],
					"aria-labelledby": "rcb-combo-title",
					"data-rimify-check": "",
					"data-combination": "",
					"data-answer": comboKey.value
				}, _attrs))} data-v-eb27a784><p class="rcheck-panel__head" data-v-eb27a784>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: comboTone.value.icon,
					size: 20
				}, null, _parent));
				_push(` RIMIFY-Check</p><h3 id="rcb-combo-title" class="rcheck-panel__vehicle rcb__title" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(comboTitle.value)}</h3>`);
				if (comboSentence.value) _push(`<p class="rcb__sentence" data-check-sentence data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(comboSentence.value)}</p>`);
				else _push(`<!---->`);
				_push(`<p class="rcb__sizes" data-v-eb27a784>mit <span class="data" translate="no" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(__props.combination.sizes)}</span></p>`);
				if (comboEntry.value) _push(`<p class="rcb__entry" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(comboEntry.value)}</p>`);
				else _push(`<!---->`);
				if (standing.value === "keine") _push(`<p class="rcb__none" data-none data-v-eb27a784>Keine Auflagen.</p>`);
				else if (standing.value === "hinweise") _push(`<p class="rcb__quiet" data-v-eb27a784>Mit Hinweisen aus dem Gutachten – nichts davon musst du tun.</p>`);
				else _push(`<!---->`);
				if (standing.value !== "keine") {
					_push(`<!--[-->`);
					if (comboFolded.value) {
						_push(`<details class="rcb__fold" data-v-eb27a784><summary class="rcb__sum-toggle" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(countedDe)(comboSentences.value.length))} anzeigen</summary>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(ConditionGroups_default, {
							groups: __props.combination.answer,
							omit: comboEntry.value ? [comboEntry.value] : []
						}, null, _parent));
						_push(`</details>`);
					} else _push((0, server_renderer_exports.ssrRenderComponent)(ConditionGroups_default, {
						groups: __props.combination.answer,
						omit: comboEntry.value ? [comboEntry.value] : []
					}, null, _parent));
					_push(`<!--]-->`);
				} else _push(`<!---->`);
				if (__props.verdict?.document?.pdf) {
					_push(`<p class="rcb__link" data-v-eb27a784><a class="link"${(0, server_renderer_exports.ssrRenderAttr)("href", __props.verdict.document.pdf.url)} target="_blank" rel="noopener" data-v-eb27a784> Gutachten öffnen (`);
					if (__props.verdict.document.example) _push(`<!--[-->Beispiel, <!--]-->`);
					else _push(`<!---->`);
					_push(`PDF`);
					if (__props.verdict.document.pdf.page) _push(`<!--[-->, Seite ${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.document.pdf.page)}<!--]-->`);
					else _push(`<!---->`);
					_push(`) </a></p>`);
				} else _push(`<!---->`);
				_push(`</section>`);
			} else if (__props.linksOnly && __props.verdict) {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
					class: "rcb-links",
					"data-check-links": ""
				}, _attrs))} data-v-eb27a784>`);
				if (files.value.length > 1) {
					_push(`<details class="rcb__files" data-document-files data-v-eb27a784><summary class="link rcb__files-toggle" data-v-eb27a784>Gutachten öffnen (${(0, server_renderer_exports.ssrInterpolate)(files.value.length)} PDFs)</summary><ul class="rcb__files-list" data-v-eb27a784><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(files.value, (file) => {
						_push(`<li data-v-eb27a784><a class="link rcb__files-link"${(0, server_renderer_exports.ssrRenderAttr)("href", file.url)} target="_blank" rel="noopener" data-v-eb27a784><span data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(file.label)}</span>${(0, server_renderer_exports.ssrInterpolate)(" ")}`);
						if (file.date || file.page) _push(`<span class="rcb__files-meta" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)([file.date, file.page ? `Seite ${file.page}` : null].filter(Boolean).join(" · "))}</span>`);
						else _push(`<!---->`);
						_push(`</a></li>`);
					});
					_push(`<!--]--></ul></details>`);
				} else if (__props.verdict.document?.pdf) {
					_push(`<p class="rcb__link" data-v-eb27a784><a class="link"${(0, server_renderer_exports.ssrRenderAttr)("href", __props.verdict.document.pdf.url)} target="_blank" rel="noopener" data-v-eb27a784> Gutachten öffnen (`);
					if (__props.verdict.document.example) _push(`<!--[-->Beispiel, <!--]-->`);
					else _push(`<!---->`);
					_push(`PDF`);
					if (__props.verdict.document.pdf.page) _push(`<!--[-->, Seite ${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.document.pdf.page)}<!--]-->`);
					else _push(`<!---->`);
					_push(`) </a></p>`);
				} else _push(`<!---->`);
				if (__props.vehicle && __props.configId) _push(`<p class="rcb__link" data-v-eb27a784><button class="link rcb__issue" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(issuing.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", issuing.value ? "true" : void 0)} data-v-eb27a784>RIMIFY-Check drucken oder teilen</button></p>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else {
				_push(`<section${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
					class: ["rcheck-panel rcb", tone.value.cls],
					"aria-labelledby": "rcb-title",
					"data-rimify-check": "",
					"data-answer": __props.vehicle && __props.verdict ? answer.value : null
				}, _attrs))} data-v-eb27a784><p class="rcheck-panel__head" data-v-eb27a784>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: tone.value.icon,
					size: 20
				}, null, _parent));
				_push(` RIMIFY-Check</p><h2 id="rcb-title" class="rcheck-panel__vehicle rcb__title" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(title.value)}</h2>`);
				if (sentence.value) _push(`<p class="rcb__sentence" data-check-sentence data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(sentence.value)}</p>`);
				else _push(`<!---->`);
				(0, server_renderer_exports.ssrRenderSlot)(_ctx.$slots, "default", {}, null, _push, _parent);
				if (__props.verdict) {
					_push(`<!--[-->`);
					if (openLead.value) _push(`<p class="rcb__open" data-open="tyre" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(openLead.value)}</p>`);
					else _push(`<!---->`);
					if (notesOnly.value) _push(`<p class="rcb__quiet" data-v-eb27a784>Mit Hinweisen aus dem Gutachten – nichts davon musst du tun.</p>`);
					else _push(`<!---->`);
					if (entry.value) _push(`<p class="rcb__entry" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(entry.value)}</p>`);
					else _push(`<!---->`);
					if (__props.vehicle && missing.value.length) _push((0, server_renderer_exports.ssrRenderComponent)(BuildForm_default, {
						key: `build-${__props.vehicle.id}`,
						"vehicle-id": __props.vehicle.id,
						build: __props.vehicle.build ?? null,
						missing: missing.value
					}, null, _parent));
					else _push(`<!---->`);
					if (__props.verdict.tyre?.summary && tyreNotGranted.value) {
						_push(`<!--[--><p class="rcb__tyre" data-v-eb27a784>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: __props.verdict.tyre.summary }, null, _parent));
						_push(`</p>`);
						if (__props.verdict.tyre.basis) _push(`<p class="rcb__quiet" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.tyre.basis)}</p>`);
						else _push(`<!---->`);
						if (__props.verdict.tyre.lines.length) {
							_push(`<details class="rcb__sum"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(__props.verdict.tyre.open || void 0) ? " open" : ""} data-v-eb27a784><summary class="rcb__sum-toggle" data-v-eb27a784>So haben wir gerechnet</summary><ul class="rcb__lines" data-v-eb27a784><!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(__props.verdict.tyre.lines, (line) => {
								_push(`<li data-v-eb27a784>`);
								_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: line }, null, _parent));
								_push(`</li>`);
							});
							_push(`<!--]--></ul></details>`);
						} else _push(`<!---->`);
						_push(`<!--]-->`);
					} else if (!__props.verdict.tyre?.summary && __props.verdict.tyre?.lines.length && tyreOpen.value) {
						_push(`<ul class="rcb__lines" data-v-eb27a784><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(__props.verdict.tyre.lines, (line) => {
							_push(`<li data-v-eb27a784>`);
							_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: line }, null, _parent));
							_push(`</li>`);
						});
						_push(`<!--]--></ul>`);
					} else _push(`<!---->`);
					if (tyreOpen.value && __props.askHref) {
						_push(`<p class="rcb__quiet" data-open="next" data-v-eb27a784>`);
						if (!owed.value.length) _push(`<!--[-->Wenn du deine Wunschreifen nennst, prüfen wir sie vorab von Hand. <!--]-->`);
						else _push(`<!---->`);
						_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
							class: "link",
							href: __props.askHref
						}, {
							default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(owed.value.length ? "Schreib uns" : "Wunschreifen nennen")}`);
								else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(owed.value.length ? "Schreib uns" : "Wunschreifen nennen"), 1)];
							}),
							_: 1
						}, _parent));
						_push(`</p>`);
					} else _push(`<!---->`);
					if (conditions.value.length) {
						_push(`<ul class="rcb__conditions" data-check-auflagen data-v-eb27a784><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(conditions.value, (condition) => {
							_push(`<li data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(condition)}</li>`);
						});
						_push(`<!--]--></ul>`);
					} else _push(`<!---->`);
					if (tyreBound.value) {
						_push(`<p class="rcb__quiet" data-tyre-bound data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(tyreLine.value.before)}`);
						if (tyreLine.value.link) _push(`<a class="link" href="#auflagen" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(tyreLine.value.link)}</a>`);
						else _push(`<!---->`);
						_push(`${(0, server_renderer_exports.ssrInterpolate)(tyreLine.value.after)}</p>`);
					} else _push(`<!---->`);
					if (reason.value) _push(`<p class="rcb__reason" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(reason.value)}</p>`);
					else _push(`<!---->`);
					if (documentLine.value) {
						_push(`<p class="rcb__doc" data-v-eb27a784>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
							name: "document",
							size: 20
						}, null, _parent));
						_push(`<span class="data" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(documentLine.value)}</span></p>`);
					} else _push(`<!---->`);
					if (__props.verdict.document?.example) _push(`<p class="rcb__quiet" data-v-eb27a784><span class="tag tag--unknown" data-v-eb27a784>Beispieldaten</span> Dieses Gutachten ist bei uns nur als Beispiel hinterlegt – eine Freigabe daraus ist hier kein Nachweis für dein Fahrzeug. </p>`);
					else _push(`<!---->`);
					_push(`<!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.verdict.document?.notes ?? [], (note) => {
						_push(`<p class="rcb__quiet" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(note)}</p>`);
					});
					_push(`<!--]--><div class="rcb__actions" data-v-eb27a784>`);
					if (files.value.length > 1) {
						_push(`<details class="rcb__files" data-document-files data-v-eb27a784><summary class="link rcb__files-toggle" data-v-eb27a784>Gutachten öffnen (${(0, server_renderer_exports.ssrInterpolate)(files.value.length)} PDFs)</summary><ul class="rcb__files-list" data-v-eb27a784><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(files.value, (file) => {
							_push(`<li data-v-eb27a784><a class="link rcb__files-link"${(0, server_renderer_exports.ssrRenderAttr)("href", file.url)} target="_blank" rel="noopener" data-v-eb27a784><span data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)(file.label)}`);
							if (__props.verdict.document?.example && file.main) _push(`<!--[--> (Beispiel)<!--]-->`);
							else _push(`<!---->`);
							_push(`</span>${(0, server_renderer_exports.ssrInterpolate)(" ")}`);
							if (file.date || file.page) _push(`<span class="rcb__files-meta" data-v-eb27a784>${(0, server_renderer_exports.ssrInterpolate)([file.date, file.page ? `Seite ${file.page}` : null].filter(Boolean).join(" · "))}</span>`);
							else _push(`<!---->`);
							_push(`</a></li>`);
						});
						_push(`<!--]--></ul></details>`);
					} else if (__props.verdict.document?.pdf) {
						_push(`<p class="rcb__link" data-v-eb27a784><a class="link"${(0, server_renderer_exports.ssrRenderAttr)("href", __props.verdict.document.pdf.url)} target="_blank" rel="noopener" data-v-eb27a784> Gutachten öffnen (`);
						if (__props.verdict.document.example) _push(`<!--[-->Beispiel, <!--]-->`);
						else _push(`<!---->`);
						_push(`PDF`);
						if (__props.verdict.document.pdf.page) _push(`<!--[-->, Seite ${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.document.pdf.page)}<!--]-->`);
						else _push(`<!---->`);
						_push(`) </a></p>`);
					} else _push(`<!---->`);
					if (elsewhere.value && __props.vehicle) {
						_push(`<p class="rcb__link" data-v-eb27a784>`);
						_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
							class: "link",
							href: elsewhere.value
						}, {
							default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Felgen für ${(0, server_renderer_exports.ssrInterpolate)(__props.vehicle.short)} anzeigen`);
								else return [(0, vue_exports.createTextVNode)("Felgen für " + (0, vue_exports.toDisplayString)(__props.vehicle.short) + " anzeigen", 1)];
							}),
							_: 1
						}, _parent));
						_push(`</p>`);
					} else _push(`<!---->`);
					if (__props.vehicle && __props.configId) _push(`<p class="rcb__link" data-v-eb27a784><button class="link rcb__issue" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(issuing.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", issuing.value ? "true" : void 0)} data-v-eb27a784>RIMIFY-Check drucken oder teilen</button></p>`);
					else _push(`<!---->`);
					_push(`</div><!--]-->`);
				} else _push(`<!---->`);
				_push(`</section>`);
			}
		};
	}
});
//#endregion
//#region resources/js/Components/Fitment/RimifyCheckBox.vue
var _sfc_setup = RimifyCheckBox_vue_vue_type_script_setup_true_lang_default.setup;
RimifyCheckBox_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Fitment/RimifyCheckBox.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var RimifyCheckBox_default = /*#__PURE__*/ _plugin_vue_export_helper_default(RimifyCheckBox_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-eb27a784"]]);
//#endregion
export { RimifyCheckBox_default as t };
