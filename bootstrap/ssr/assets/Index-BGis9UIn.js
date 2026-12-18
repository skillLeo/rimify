import { C as useShared, l as contactHref, m as priceTerms } from "./useShopFeedback-BhAW00fy.js";
import { a as link_default, c as useRemember, d as vue_exports, i as head_default, o as useForm, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import "./toast-Ckkabove.js";
import { t as ConditionGroups_default } from "./ConditionGroups-BwdOTId-.js";
import { t as AppLayout_default } from "./AppLayout-DEKlrHCD.js";
import { t as Icon_default$1 } from "./Icon-CYoqlV9Q.js";
import { a as entryLine, i as entryBySize, n as ENTRY_REQUIRED, o as papersLine, t as ABNAHME_REQUIRED } from "./papers-C9-XXhTz.js";
import { l as setSummary } from "./komplettradFlow-DiG_KwLb.js";
import { n as BuyModeChoice_default, t as FitmentDetail_default } from "./FitmentDetail-DA6foU4t.js";
import { i as tyreUnconfirmed, n as KomplettradRefusal_default } from "./basketAdd-C_trgO7r.js";
import { t as ValueText_default } from "./ValueText-YEd3Pu5w.js";
import { t as BuildForm_default } from "./BuildForm-ChsYt0-L.js";
import { t as VerdictBadge_default } from "./VerdictBadge-DN_QDpGr.js";
import { t as VehicleSelector_default } from "./VehicleSelector-BGwqHfPy.js";
import { t as check_seite_default } from "./check-seite-_25BiiF5.js";
//#region resources/js/Components/Product/FitmentPanel.vue?vue&type=script&setup=true&lang.ts
var FitmentPanel_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "FitmentPanel",
	__ssrInlineRender: true,
	props: {
		verdict: {},
		vehicle: {},
		configId: { default: null },
		issueLabel: { default: "RIMIFY-Check drucken oder teilen" },
		chosen: { default: null },
		askHref: { default: null },
		linksOnly: {
			type: Boolean,
			default: false
		}
	},
	setup(__props) {
		/**
		* The RIMIFY-CHECK panel, at panel density.
		*
		* It ALWAYS names the vehicle. `Passend` on its own is meaningless — the entire claim of this
		* product is that the answer is about one specific car, and a panel that omits the car has thrown
		* that away.
		*
		* Four states, and `UNKNOWN` is not dressed as a refusal: "we hold no document" and "the document
		* does not cover this" are different facts, and only one of them is about the customer's car.
		*/
		const props = __props;
		const chosenSize = (0, vue_exports.computed)(() => props.chosen?.chosen ?? null);
		const setView = (0, vue_exports.computed)(() => props.chosen?.perAxle === true && props.chosen.chosen === null ? props.chosen : null);
		const chosenSizes = (0, vue_exports.computed)(() => chosenSize.value !== null ? [chosenSize.value] : setView.value ? setView.value.sizes.map((s) => s.size) : null);
		const issuing = (0, vue_exports.ref)(false);
		const notesOnly = (0, vue_exports.computed)(() => props.vehicle !== null && props.verdict?.status === "CONDITIONAL" && props.verdict.notesOnly === true);
		const tone = (0, vue_exports.computed)(() => {
			if (props.vehicle === null || props.verdict === null) return {
				cls: "rcheck-panel--unknown",
				icon: "info"
			};
			if (notesOnly.value) return {
				cls: "rcheck-panel--ok",
				icon: "check-circle"
			};
			switch (props.verdict.status) {
				case "PERMITTED": return {
					cls: "rcheck-panel--ok",
					icon: "check-circle"
				};
				case "CONDITIONAL":
					if (props.verdict.hint === "green") return {
						cls: "rcheck-panel--ok",
						icon: "check-circle"
					};
					return props.verdict.hint === "red" ? {
						cls: "rcheck-panel--danger",
						icon: "warning"
					} : {
						cls: "rcheck-panel--warn",
						icon: "warning"
					};
				case "NOT_PERMITTED": return {
					cls: "rcheck-panel--danger",
					icon: "close"
				};
				default: return {
					cls: "rcheck-panel--unknown",
					icon: "info"
				};
			}
		});
		const tyreOpen = (0, vue_exports.computed)(() => tyreUnconfirmed(props.verdict));
		const tyreNotGranted = (0, vue_exports.computed)(() => props.verdict?.tyre?.status === "UNKNOWN" || props.verdict?.tyre?.status === "NOT_PERMITTED");
		const owed = (0, vue_exports.computed)(() => tyreOpen.value ? props.verdict?.tyre?.owed ?? [] : []);
		const sayable = (0, vue_exports.computed)(() => {
			const verdict = props.verdict;
			return verdict !== null && (verdict.status === "PERMITTED" || verdict.status === "CONDITIONAL" || tyreOpen.value);
		});
		const entryLine$1 = (0, vue_exports.computed)(() => {
			const verdict = props.verdict;
			if (verdict === null || !sayable.value) return null;
			if (chosenSize.value !== null || setView.value !== null) return entryLine(props.chosen?.entry ?? verdict.requiresEntry, verdict.papersExempt === true);
			return entryBySize(verdict.conditionGroups?.sizes, verdict.papersExempt === true) ?? entryLine(verdict.requiresEntry, verdict.papersExempt === true);
		});
		const papersExemptLine = (0, vue_exports.computed)(() => sayable.value ? papersLine(props.verdict?.papersExempt === true) : null);
		const noteRepeats = (0, vue_exports.computed)(() => /eintragung|abnahme/i.test(props.verdict?.entryNoteDe ?? ""));
		const verdictEntry = (0, vue_exports.computed)(() => {
			const note = props.verdict?.entryNoteDe ?? null;
			if (entryLine$1.value === "Eintragung in die Fahrzeugpapiere erforderlich." && note !== null && noteRepeats.value) return note;
			return entryLine$1.value ?? (sayable.value && note !== null && noteRepeats.value ? note : null);
		});
		const entryNote = (0, vue_exports.computed)(() => sayable.value && props.verdict?.entryNoteDe && !noteRepeats.value ? props.verdict.entryNoteDe : null);
		const said = (0, vue_exports.computed)(() => entryLine$1.value === null ? [] : [
			entryLine$1.value,
			verdictEntry.value ?? "",
			ENTRY_REQUIRED,
			ABNAHME_REQUIRED
		]);
		const conditions = (0, vue_exports.computed)(() => (props.verdict?.conditions ?? []).filter((condition) => !said.value.includes(condition)));
		const detail = (0, vue_exports.computed)(() => props.verdict?.detail ?? null);
		const overview = (0, vue_exports.computed)(() => {
			const view = detail.value;
			if (view === null) return [];
			const lines = [];
			const chosen = chosenSizes.value;
			const applies = (i) => chosen === null || !i.sizes?.length || i.sizes.some((size) => chosen.includes(size));
			const items = (title) => view.sections.find((s) => s.title === title)?.items.filter((i) => !said.value.includes(i.text) && applies(i)).length ?? 0;
			const work = items("Arbeiten am Fahrzeug");
			const first = view.fasteners[0];
			const bySize = chosen === null && (view.sections.find((s) => s.title === "Arbeiten am Fahrzeug")?.items.some((i) => i.sizes?.length) ?? false);
			const abnahmeBySize = chosen === null && (view.sections.find((s) => s.title === "Abnahme")?.items.some((i) => i.sizes?.length) ?? false);
			if (items("Abnahme") > 0) lines.push(abnahmeBySize ? "Abnahme beim Prüfer, je nach Reifengröße" : "Abnahme beim Prüfer");
			if (work > 0) lines.push(`${bySize ? "bis zu " : ""}${work} ${work === 1 ? "Arbeit" : "Arbeiten"} am Fahrzeug${bySize ? ", je nach Reifengröße" : ""}`);
			if (first !== void 0) {
				const more = view.fasteners.length - 1;
				lines.push(more > 0 ? `${first.thread}${first.torque ? ` (${first.torque})` : ""} oder ${more === 1 ? "ein anderer Schraubensatz" : `einer von ${more} anderen Schraubensätzen`} – welcher, hängt von deinem Fahrzeug ab` : `${first.thread}${first.torque ? `, ${first.torque}` : ""}`);
			}
			return lines;
		});
		const sizes = (0, vue_exports.computed)(() => [.../* @__PURE__ */ new Set([...props.verdict?.tyreSizesFront ?? props.verdict?.tyreSizes ?? [], ...props.verdict?.tyreSizesRear ?? []])]);
		const documentLine = (0, vue_exports.computed)(() => {
			const document = props.verdict?.document;
			if (!document) return null;
			const parts = [document.issuer, document.number].filter((part) => typeof part === "string" && part.trim() !== "");
			const line = parts.length > 0 ? parts.join(" · ") : null;
			const others = document.others ?? [];
			return others.length === 0 ? line : [line, ...others].filter((part) => part !== null).join(" und ");
		});
		const headline = (0, vue_exports.computed)(() => {
			if (props.vehicle === null) return "Noch kein Fahrzeug gewählt.";
			if (props.verdict === null) return `Prüfung für ${props.vehicle.label}`;
			if (notesOnly.value) return `Freigegeben für ${props.vehicle.label}`;
			switch (props.verdict.status) {
				case "PERMITTED": return `Freigegeben für ${props.vehicle.label}`;
				case "CONDITIONAL": return `Mit Auflagen freigegeben für ${props.vehicle.label}`;
				case "NOT_PERMITTED": return `Nicht freigegeben für ${props.vehicle.label}`;
				default:
					if ((props.verdict.missing ?? []).length > 0) return `Noch offen für ${props.vehicle.label}`;
					return tyreOpen.value ? `${wheelApproved.value} · ${tyresWord.value} noch nicht bestätigt` : `Noch nicht bestätigt für ${props.vehicle.label}`;
			}
		});
		const elsewhere = (0, vue_exports.computed)(() => {
			const verdict = props.verdict;
			if (props.vehicle === null || verdict === null || tyreOpen.value || (verdict.missing ?? []).length > 0) return null;
			return verdict.status === "NOT_PERMITTED" || verdict.status === "UNKNOWN" ? `/felgen?fahrzeug=${props.vehicle.id}` : null;
		});
		const wheelApproved = (0, vue_exports.computed)(() => props.verdict?.wheelStatus === "CONDITIONAL" ? "Felge freigegeben mit Auflagen" : "Felge freigegeben");
		const tyresWord = (0, vue_exports.computed)(() => owed.value.length > 0 ? "Reifen" : "Reifengröße");
		const rimSells = (0, vue_exports.computed)(() => tyreOpen.value && props.verdict?.rimSellable === true);
		const openLead = (0, vue_exports.computed)(() => {
			if (!tyreOpen.value || !props.vehicle) return null;
			const approved = `Die Felge selbst ist für ${props.vehicle.label}${props.verdict?.wheelStatus === "CONDITIONAL" ? " mit Auflagen" : ""} freigegeben`;
			return rimSells.value ? `${approved} – nur mit einer der zulässigen Reifengrößen. Die Reifen dazu können wir noch nicht bestätigen. Die Felge allein kannst du schon bestellen.` : `${approved}. ${owed.value.length > 0 ? "Die Reifen" : "Die Reifengröße"} dazu können wir noch nicht bestätigen.`;
		});
		return (_ctx, _push, _parent, _attrs) => {
			if (__props.linksOnly && __props.verdict) {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
					class: "fit-links",
					"data-fit-links": ""
				}, _attrs))} data-v-1f9a4c7d>`);
				if ((__props.verdict.document?.files?.length ?? 0) > 1) {
					_push(`<details class="fit__files" data-document-files data-v-1f9a4c7d><summary class="link fit__files-toggle" data-v-1f9a4c7d>Gutachten öffnen (${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.document?.files?.length)} PDFs)</summary><ul class="fit__files-list" data-v-1f9a4c7d><!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.verdict.document?.files ?? [], (file) => {
						_push(`<li data-v-1f9a4c7d><a class="link fit__files-link"${(0, server_renderer_exports.ssrRenderAttr)("href", file.url)} target="_blank" rel="noopener" data-v-1f9a4c7d><span data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(file.label)}</span>${(0, server_renderer_exports.ssrInterpolate)(" ")}`);
						if (file.date || file.page) _push(`<span class="fit__files-meta" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)([file.date, file.page ? `Seite ${file.page}` : null].filter(Boolean).join(" · "))}</span>`);
						else _push(`<!---->`);
						_push(`</a></li>`);
					});
					_push(`<!--]--></ul></details>`);
				} else if (__props.verdict.document?.pdf) {
					_push(`<p class="fit__pdf" data-v-1f9a4c7d><a class="link"${(0, server_renderer_exports.ssrRenderAttr)("href", __props.verdict.document.pdf.url)} target="_blank" rel="noopener" data-v-1f9a4c7d> Gutachten öffnen (`);
					if (__props.verdict.document.example) _push(`<!--[-->Beispiel, <!--]-->`);
					else _push(`<!---->`);
					_push(`PDF`);
					if (__props.verdict.document.pdf.page) _push(`<!--[-->, Seite ${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.document.pdf.page)}<!--]-->`);
					else _push(`<!---->`);
					_push(`) </a></p>`);
				} else _push(`<!---->`);
				if (__props.vehicle && __props.configId) _push(`<p class="fit__pdf" data-v-1f9a4c7d><button class="link fit__issue" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(issuing.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", issuing.value ? "true" : void 0)} data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(__props.issueLabel)}</button></p>`);
				else _push(`<!---->`);
				_push(`</div>`);
			} else {
				_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: ["rcheck-panel", tone.value.cls] }, _attrs))} data-v-1f9a4c7d><p class="rcheck-panel__head" data-v-1f9a4c7d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default$1, {
					name: tone.value.icon,
					size: 20
				}, null, _parent));
				_push(` RIMIFY-Check </p><p class="rcheck-panel__vehicle" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(headline.value)}</p>`);
				if (openLead.value) _push(`<p class="fit__open" data-open="tyre" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(openLead.value)}</p>`);
				else _push(`<!---->`);
				if (notesOnly.value) _push(`<p class="fit__notes" data-v-1f9a4c7d>Mit Hinweisen aus dem Gutachten – nichts davon musst du tun.</p>`);
				else _push(`<!---->`);
				if (__props.verdict && (verdictEntry.value || entryNote.value || papersExemptLine.value)) {
					_push(`<!--[-->`);
					if (verdictEntry.value) _push(`<p class="fit__entry fit__entry--verdict" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(verdictEntry.value)}</p>`);
					else _push(`<!---->`);
					if (entryNote.value) _push(`<p class="quiet fit__note" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(entryNote.value)}</p>`);
					else _push(`<!---->`);
					if (papersExemptLine.value) _push(`<p class="fit__entry fit__papers" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(papersExemptLine.value)}</p>`);
					else _push(`<!---->`);
					_push(`<!--]-->`);
				} else _push(`<!---->`);
				if (__props.verdict) {
					_push(`<!--[-->`);
					if (__props.vehicle) _push((0, server_renderer_exports.ssrRenderComponent)(BuildForm_default, {
						key: `build-${__props.vehicle.id}`,
						"vehicle-id": __props.vehicle.id,
						build: __props.vehicle.build ?? null,
						missing: __props.verdict.missing ?? []
					}, null, _parent));
					else _push(`<!---->`);
					if (__props.verdict.wheelLabel && __props.verdict.tyre) _push(`<dl class="fit__halves" data-v-1f9a4c7d><div class="fit__half" data-v-1f9a4c7d><dt data-v-1f9a4c7d>Felge</dt><dd data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.wheelLabel)}</dd></div><div class="fit__half"${(0, server_renderer_exports.ssrRenderAttr)("data-tyre", __props.verdict.tyre.status)} data-v-1f9a4c7d><dt data-v-1f9a4c7d>Reifen</dt><dd data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.tyre.label)}</dd></div></dl>`);
					else _push(`<!---->`);
					if (__props.verdict.tyre?.summary && tyreNotGranted.value) {
						_push(`<!--[--><p class="fit__tyre-summary" data-v-1f9a4c7d>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: __props.verdict.tyre.summary }, null, _parent));
						_push(`</p>`);
						if (__props.verdict.tyre.basis) _push(`<p class="fit__tyre-basis" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.tyre.basis)}</p>`);
						else _push(`<!---->`);
						if (__props.verdict.tyre.lines.length) {
							_push(`<details class="fit__sum"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(__props.verdict.tyre.open || void 0) ? " open" : ""} data-v-1f9a4c7d><summary class="fit__sum-toggle" data-v-1f9a4c7d>So haben wir gerechnet</summary><ul class="fit__tyre-lines" data-v-1f9a4c7d><!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(__props.verdict.tyre.lines, (line) => {
								_push(`<li data-v-1f9a4c7d>`);
								_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: line }, null, _parent));
								_push(`</li>`);
							});
							_push(`<!--]--></ul></details>`);
						} else _push(`<!---->`);
						_push(`<!--]-->`);
					} else if (!__props.verdict.tyre?.summary && __props.verdict.tyre?.lines.length) {
						_push(`<ul class="fit__tyre-lines" data-v-1f9a4c7d><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(__props.verdict.tyre.lines, (line) => {
							_push(`<li data-v-1f9a4c7d>`);
							_push((0, server_renderer_exports.ssrRenderComponent)(ValueText_default, { text: line }, null, _parent));
							_push(`</li>`);
						});
						_push(`<!--]--></ul>`);
					} else _push(`<!---->`);
					if (tyreOpen.value && !owed.value.length) {
						_push(`<p class="fit__open-next" data-open="next" data-v-1f9a4c7d> Wenn du deine Wunschreifen nennst, prüfen wir sie vorab von Hand. `);
						if (__props.askHref) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
							class: "link fit__open-ask",
							href: __props.askHref
						}, {
							default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Wunschreifen nennen`);
								else return [(0, vue_exports.createTextVNode)("Wunschreifen nennen")];
							}),
							_: 1
						}, _parent));
						else _push(`<!---->`);
						_push(`</p>`);
					} else _push(`<!---->`);
					if (tyreOpen.value && owed.value.length && __props.askHref) {
						_push(`<p class="fit__open-next" data-open="next" data-v-1f9a4c7d>`);
						_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
							class: "link fit__open-ask",
							href: __props.askHref
						}, {
							default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
								if (_push) _push(`Schreib uns`);
								else return [(0, vue_exports.createTextVNode)("Schreib uns")];
							}),
							_: 1
						}, _parent));
						_push(`</p>`);
					} else _push(`<!---->`);
					if (detail.value && overview.value.length) {
						_push(`<div class="fit__overview" data-v-1f9a4c7d><p class="label fit__overview-h" data-v-1f9a4c7d>Das verlangt das Gutachten`);
						if (chosenSize.value) _push(`<!--[--> mit <span class="data" translate="no" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(chosenSize.value)}</span><!--]-->`);
						else if (setView.value) _push(`<!--[--> für diese Kombination<!--]-->`);
						else _push(`<!---->`);
						_push(`</p><p class="small fit__overview-line" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(overview.value.join(" · "))} · <a class="fit__to-detail" href="#auflagen" data-v-1f9a4c7d>alle Auflagen im Wortlaut</a></p></div>`);
					} else _push(`<!---->`);
					if (setView.value) _push((0, server_renderer_exports.ssrRenderComponent)(ConditionGroups_default, {
						class: "fit__groups",
						groups: setView.value,
						omit: said.value,
						"data-set-answer": ""
					}, null, _parent));
					else if (!detail.value && __props.chosen) _push((0, server_renderer_exports.ssrRenderComponent)(ConditionGroups_default, {
						class: "fit__groups",
						groups: __props.chosen,
						omit: said.value
					}, null, _parent));
					else if (!detail.value && __props.verdict.conditionGroups && conditions.value.length) _push((0, server_renderer_exports.ssrRenderComponent)(ConditionGroups_default, {
						class: "fit__groups",
						groups: __props.verdict.conditionGroups,
						omit: said.value
					}, null, _parent));
					else if (!detail.value && conditions.value.length) {
						_push(`<ul class="fit__conditions" data-v-1f9a4c7d><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(conditions.value, (condition) => {
							_push(`<li data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(condition)}</li>`);
						});
						_push(`<!--]--></ul>`);
					} else _push(`<!---->`);
					if (sizes.value.length) {
						_push(`<div class="fit__tyres" data-v-1f9a4c7d><span class="label" data-v-1f9a4c7d>Zulässige Reifengrößen</span>`);
						if (__props.verdict.sizesPerAxle) {
							_push(`<!--[-->`);
							if (__props.verdict.tyreSizesFront?.length) _push(`<p class="data" data-sizes-axle="front" data-v-1f9a4c7d>Vorne: ${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.tyreSizesFront.join(" · "))}</p>`);
							else _push(`<!---->`);
							if (__props.verdict.tyreSizesRear?.length) _push(`<p class="data" data-sizes-axle="rear" data-v-1f9a4c7d>Hinten: ${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.tyreSizesRear.join(" · "))}</p>`);
							else _push(`<!---->`);
							_push(`<!--]-->`);
						} else _push(`<p class="data" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(sizes.value.join(" · "))}</p>`);
						_push(`</div>`);
					} else _push(`<!---->`);
					if (__props.verdict.reason && !(__props.verdict.missing ?? []).length && !(__props.verdict.tyre?.lines ?? []).includes(__props.verdict.reason) && __props.verdict.reason !== __props.verdict.tyre?.summary) _push(`<p class="fit__reason" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.reason)}</p>`);
					else _push(`<!---->`);
					if (documentLine.value) {
						_push(`<p class="fit__doc" data-v-1f9a4c7d>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default$1, {
							name: "document",
							size: 20
						}, null, _parent));
						_push(`<span class="data" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(documentLine.value)}</span></p>`);
					} else _push(`<!---->`);
					if (__props.verdict.document?.example) _push(`<p class="fit__example" data-v-1f9a4c7d><span class="tag tag--unknown" data-v-1f9a4c7d>Beispieldaten</span> Dieses Gutachten ist bei uns nur als Beispiel hinterlegt – eine Freigabe daraus ist hier kein Nachweis für dein Fahrzeug. </p>`);
					else _push(`<!---->`);
					_push(`<!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(__props.verdict.document?.notes ?? [], (note) => {
						_push(`<p class="fit__note" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(note)}</p>`);
					});
					_push(`<!--]-->`);
					if ((__props.verdict.document?.files?.length ?? 0) > 1) {
						_push(`<details class="fit__files" data-document-files data-v-1f9a4c7d><summary class="link fit__files-toggle" data-v-1f9a4c7d>Gutachten öffnen (${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.document?.files?.length)} PDFs)</summary><ul class="fit__files-list" data-v-1f9a4c7d><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(__props.verdict.document?.files ?? [], (file) => {
							_push(`<li data-v-1f9a4c7d><a class="link fit__files-link"${(0, server_renderer_exports.ssrRenderAttr)("href", file.url)} target="_blank" rel="noopener" data-v-1f9a4c7d><span data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(file.label)}`);
							if (__props.verdict.document?.example && file.main) _push(`<!--[--> (Beispiel)<!--]-->`);
							else _push(`<!---->`);
							_push(`</span>${(0, server_renderer_exports.ssrInterpolate)(" ")}`);
							if (file.date || file.page) _push(`<span class="fit__files-meta" data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)([file.date, file.page ? `Seite ${file.page}` : null].filter(Boolean).join(" · "))}</span>`);
							else _push(`<!---->`);
							_push(`</a></li>`);
						});
						_push(`<!--]--></ul></details>`);
					} else if (__props.verdict.document?.pdf) {
						_push(`<p class="fit__pdf" data-v-1f9a4c7d><a class="link"${(0, server_renderer_exports.ssrRenderAttr)("href", __props.verdict.document.pdf.url)} target="_blank" rel="noopener" data-v-1f9a4c7d> Gutachten öffnen (`);
						if (__props.verdict.document.example) _push(`<!--[-->Beispiel, <!--]-->`);
						else _push(`<!---->`);
						_push(`PDF`);
						if (__props.verdict.document.pdf.page) _push(`<!--[-->, Seite ${(0, server_renderer_exports.ssrInterpolate)(__props.verdict.document.pdf.page)}<!--]-->`);
						else _push(`<!---->`);
						_push(`) </a></p>`);
					} else _push(`<!---->`);
					if (elsewhere.value && __props.vehicle) {
						_push(`<p class="fit__pdf fit__elsewhere" data-v-1f9a4c7d>`);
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
					if (__props.vehicle && __props.configId) _push(`<p class="fit__pdf" data-v-1f9a4c7d><button class="link fit__issue" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(issuing.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", issuing.value ? "true" : void 0)} data-v-1f9a4c7d>${(0, server_renderer_exports.ssrInterpolate)(__props.issueLabel)}</button></p>`);
					else _push(`<!---->`);
					_push(`<!--]-->`);
				} else if (__props.vehicle === null) _push(`<p class="quiet fit__note" data-v-1f9a4c7d> Ohne Fahrzeug können wir keine Freigabe bestätigen. </p>`);
				else _push(`<!---->`);
				(0, server_renderer_exports.ssrRenderSlot)(_ctx.$slots, "default", {}, null, _push, _parent);
				_push(`</div>`);
			}
		};
	}
});
//#endregion
//#region resources/js/Components/Product/FitmentPanel.vue
var _sfc_setup$1 = FitmentPanel_vue_vue_type_script_setup_true_lang_default.setup;
FitmentPanel_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Product/FitmentPanel.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var FitmentPanel_default = /*#__PURE__*/ _plugin_vue_export_helper_default(FitmentPanel_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1f9a4c7d"]]);
//#endregion
//#region resources/js/Pages/Check/Index.vue?vue&type=script&setup=true&lang.ts
var Index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		wheelBrands: {},
		wheelModels: {},
		wheelFinishes: {},
		wheelSizes: {},
		chosen: {},
		notFound: {},
		changing: { type: Boolean },
		answer: {},
		makes: {},
		models: {},
		variants: {},
		selectedMake: {},
		selectedModel: {}
	},
	setup(__props) {
		/**
		* RIMIFY-Check (the client's #28): one question — „Passt diese Felge auf mein Auto?“ — and one answer for one pair.
		*
		* The car on the left, the wheel on the right (Hersteller, Felge, Ausführung und Größe), and below them the answer:
		* the verdict, every Auflage, the document and the page it stands on — the product page's own RIMIFY-Check panel,
		* fed the product page's own row for that size and that car (FelgenController::answerFor), so the two pages can never
		* disagree. Then „Jetzt kaufen“ for exactly that combination, with the Komplettrad beside it.
		*
		* Everything chosen lives in the address (`fahrzeug`, `hersteller`, `felge`, `groesse`): the page is the answer
		* whoever opens the link — the one a customer sends to a friend. Choosing the car here brings the visitor back here.
		*
		* One page for every width.
		*/
		const tx = useShopText(check_seite_default);
		const props = __props;
		const shared = useShared();
		const page = usePage();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle);
		const terms = (0, vue_exports.computed)(() => priceTerms(shared.value.smallBusiness === true));
		const choosingVehicle = (0, vue_exports.computed)(() => vehicle.value === null || props.changing === true || props.selectedMake !== null);
		const wheelQuery = (0, vue_exports.computed)(() => ({
			hersteller: props.chosen.brand,
			felge: props.chosen.wheel,
			ausfuehrung: props.chosen.finish ?? null,
			groesse: props.chosen.size
		}));
		(0, vue_exports.computed)(() => ({
			marke: props.selectedMake,
			modell: props.selectedModel,
			aendern: props.changing ? 1 : null
		}));
		const selectorQuery = (0, vue_exports.computed)(() => clean({
			...wheelQuery.value,
			aendern: props.changing ? 1 : null
		}));
		function clean(query) {
			return Object.fromEntries(Object.entries(query).filter((entry) => entry[1] !== null && entry[1] !== void 0 && entry[1] !== ""));
		}
		const returnTo = (0, vue_exports.computed)(() => {
			const query = new URLSearchParams(Object.entries(clean(wheelQuery.value)).map(([k, v]) => [k, String(v)])).toString();
			return query === "" ? "/rimify-check" : `/rimify-check?${query}`;
		});
		const pending = (0, vue_exports.ref)(false);
		const offline = (0, vue_exports.ref)(false);
		(0, vue_exports.ref)(0);
		const announce = (0, vue_exports.ref)("");
		(0, vue_exports.onBeforeUnmount)(() => {});
		const carHeading = (0, vue_exports.useTemplateRef)("carHeading");
		const changeButton = (0, vue_exports.useTemplateRef)("changeButton");
		(0, vue_exports.watch)(choosingVehicle, (open) => {
			(0, vue_exports.nextTick)(() => (open ? carHeading.value : changeButton.value)?.focus());
		});
		const config = (0, vue_exports.computed)(() => props.answer?.config ?? null);
		const sellable = (0, vue_exports.computed)(() => config.value?.onlyInSet !== true && (config.value?.verdict?.sellable === true || config.value?.verdict?.rimSellable === true));
		const kept = useRemember((0, vue_exports.reactive)({ mode: "felgen" }), "check-kauf");
		const mode = (0, vue_exports.toRef)(kept, "mode");
		const isSet = (0, vue_exports.computed)(() => mode.value === "komplettrad");
		const tyresWait = (0, vue_exports.computed)(() => (config.value?.verdict?.tyre?.owed ?? []).length > 0);
		const setOffer = (0, vue_exports.computed)(() => setSummary(config.value));
		const setFrom = (0, vue_exports.computed)(() => setOffer.value.from);
		const setFromUnit = (0, vue_exports.computed)(() => setOffer.value.fromUnit);
		const komplettradHref = (0, vue_exports.computed)(() => config.value ? `/komplettraeder?groesse=${config.value.id}` : "/felgen");
		const rimAmount = (0, vue_exports.computed)(() => 4);
		const rimPrice = (0, vue_exports.computed)(() => config.value?.amounts?.find((a) => a.quantity === rimAmount.value) ?? null);
		const shownPrice = (0, vue_exports.computed)(() => {
			if (isSet.value) return setFrom.value === null ? null : `ab ${setFrom.value}`;
			return rimPrice.value?.text ?? config.value?.price ?? null;
		});
		const shownNote = (0, vue_exports.computed)(() => {
			if (isSet.value) return setFrom.value === null ? "" : `${setFromUnit.value}, ${setOffer.value.priceOpen ? "Komplettrad" : "Komplettrad mit Montage"}, ${terms.value.note}`;
			return rimAmount.value === 1 ? `für 1 Felge, ${terms.value.note}` : `für ${rimAmount.value} Felgen, pro Felge ${config.value?.price ?? ""}, ${terms.value.note}`;
		});
		const basket = useForm({
			kind: "WHEEL",
			wheelConfigId: 0,
			tyreVariantId: null,
			quantity: 4,
			vehicleId: null
		});
		const leaving = (0, vue_exports.ref)(false);
		const canBuy = (0, vue_exports.computed)(() => {
			const current = config.value;
			if (current === null || !sellable.value || !current.inStock || pending.value) return false;
			return !isSet.value;
		});
		const buyLabel = (0, vue_exports.computed)(() => {
			if (basket.processing || leaving.value) return "Wird hinzugefügt …";
			if (pending.value) return "Antwort wird geladen …";
			if (config.value !== null && !config.value.inStock) return "Nicht verfügbar";
			if (isSet.value) return "Komplettrad gerade nicht möglich";
			return "Jetzt kaufen";
		});
		const buyOffline = (0, vue_exports.ref)(false);
		const addError = (0, vue_exports.computed)(() => basket.errors.tyreVariantId ?? basket.errors.wheelConfigId ?? basket.errors.quantity ?? (buyOffline.value ? "Keine Verbindung – es wurde nichts in den Warenkorb gelegt. Versuch es gleich noch einmal." : null));
		(0, vue_exports.watch)([() => props.answer?.config.id, mode], () => {
			basket.clearErrors();
			buyOffline.value = false;
		});
		const productHref = (0, vue_exports.computed)(() => {
			const answer = props.answer;
			return answer === null ? "/felgen" : `/felgen/${answer.product.slug}?ausfuehrung=${answer.product.finishId}&groesse=${answer.config.id}`;
		});
		const noSale = (0, vue_exports.computed)(() => {
			const verdict = config.value?.verdict ?? null;
			if (config.value?.onlyInSet === true) return config.value.setKey ? "Für dein Fahrzeug ist diese Ausführung nur zusammen mit einer anderen für die zweite Achse freigegeben, nicht als vier gleiche Felgen. Den Satz findest du auf der Produktseite." : "Für dein Fahrzeug ist diese Ausführung nur für eine Achse freigegeben, nicht als vier gleiche Felgen.";
			if (tyreUnconfirmed(verdict)) return `${verdict?.wheelStatus === "CONDITIONAL" ? "Die Felge ist für dein Auto mit Auflagen freigegeben." : "Die Felge ist für dein Auto freigegeben."} Für die Reifen dazu fehlen in unseren Daten noch Angaben – bis sie hinterlegt sind, bieten wir die Felge dafür nicht an.`;
			switch (verdict?.status) {
				case "NOT_PERMITTED": return "In dieser Größe ist die Felge für dein Auto nicht freigegeben, deshalb bieten wir sie dafür nicht an.";
				default: return "Eine Freigabe dieser Felge für dein Auto können wir nicht belegen, deshalb bieten wir sie dafür nicht an.";
			}
		});
		const askHref = (0, vue_exports.computed)(() => contactHref({
			subject: props.answer ? `RIMIFY-Check: ${props.answer.product.brandName} ${props.answer.product.modelName}` : "RIMIFY-Check",
			from: page.url
		}));
		const STATES = [
			{
				status: "PERMITTED",
				text: "Das Gutachten deckt dein Fahrzeug in dieser Größe ab. Wir nennen dir die Gutachten-Nummer und sagen, ob eine Eintragung nötig ist."
			},
			{
				status: "CONDITIONAL",
				text: "Zulässig unter den Auflagen des Gutachtens, etwa nur mit bestimmten Radschrauben. Jede Auflage steht ausformuliert dabei."
			},
			{
				status: "NOT_PERMITTED",
				text: "Das Gutachten deckt diese Größe für dein Fahrzeug nicht ab. Steht der Grund im Gutachten, nennen wir ihn."
			},
			{
				status: "UNKNOWN",
				text: "Für diese Kombination liegt uns kein Gutachten vor, oder dein Fahrzeug ist darin bei uns noch nicht erfasst. Das heißt nicht, dass die Felge unzulässig ist – nur, dass wir noch nicht belegen können, dass sie zulässig ist."
			}
		];
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(tx)("check-seite.rimify-check") }, null, _parent));
			_push(`<section class="section-dense" data-v-60e1b61d><div class="container chk" data-v-60e1b61d><h1 class="t-h1" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.darf-diese-felge-an-mein"))}</h1><p class="t-lead chk__lead" data-v-60e1b61d> Wähle dein Auto und die Felge. Du bekommst eine Antwort für genau diese Kombination – mit dem Gutachten, seinen Auflagen und der Seite, auf der das steht. </p><div class="${(0, server_renderer_exports.ssrRenderClass)([{ "chk__pick--choosing": choosingVehicle.value }, "chk__pick"])}" data-v-60e1b61d><section class="chk__step" aria-labelledby="chk-car-h" data-v-60e1b61d><h2 id="chk-car-h" class="chk__step-h" tabindex="-1" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.dein-auto"))}</h2>`);
			if (!choosingVehicle.value && vehicle.value) _push(`<div class="chk__car" data-v-60e1b61d><div class="chk__car-text" data-v-60e1b61d><p class="chk__vehicle" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.label)}</p><p class="data" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.approval ?? `${vehicle.value.keyNumbers} · ${vehicle.value.buildWindow}`)}</p></div><button class="btn btn--quiet" type="button" data-v-60e1b61d> Ändern<span class="visually-hidden" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("check-seite.fahrzeug"))}</span></button></div>`);
			else {
				_push(`<!--[-->`);
				_push((0, server_renderer_exports.ssrRenderComponent)(VehicleSelector_default, {
					makes: __props.makes,
					models: __props.models,
					variants: __props.variants,
					"selected-make": __props.selectedMake,
					"selected-model": __props.selectedModel,
					"base-path": "/rimify-check",
					"base-query": selectorQuery.value,
					"return-to": returnTo.value,
					compact: ""
				}, null, _parent));
				if (vehicle.value) _push(`<p class="chk__cancel" data-v-60e1b61d><button class="link" type="button" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.abbrechen-fahrzeug-behalten", { fahrzeug: vehicle.value.short }))}</button></p>`);
				else _push(`<!---->`);
				_push(`<!--]-->`);
			}
			_push(`</section><section class="chk__step" aria-labelledby="chk-wheel-h" data-v-60e1b61d><h2 id="chk-wheel-h" class="chk__step-h" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.deine-felge"))}</h2>`);
			if (__props.wheelBrands.length === 0) {
				_push(`<p class="chk__none" data-v-60e1b61d> Noch ist keine Felge im Sortiment. Sobald die ersten freigegeben sind, prüfst du sie hier. `);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), { href: (0, vue_exports.unref)(contactHref)({
					subject: "Ich suche eine Felge",
					from: "/rimify-check"
				}) }, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.schreib-uns-welche-du-suchst"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("check-seite.schreib-uns-welche-du-suchst")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`. </p>`);
			} else {
				_push(`<div class="chk__fields" data-v-60e1b61d><div class="form-field" data-v-60e1b61d><label class="form-field__label" for="chk-brand" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.hersteller"))}</label><select id="chk-brand" class="input"${(0, server_renderer_exports.ssrRenderAttr)("value", __props.chosen.brand ?? "")} data-v-60e1b61d><option value="" disabled${(0, server_renderer_exports.ssrIncludeBooleanAttr)(!__props.chosen.brand) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.hersteller-waehlen"))}</option><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(__props.wheelBrands, (brand) => {
					_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", brand.slug)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(brand.slug === __props.chosen.brand) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(brand.name)}</option>`);
				});
				_push(`<!--]--></select></div><div class="form-field" data-v-60e1b61d><label class="form-field__label" for="chk-wheel" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.felge"))}</label><select id="chk-wheel" class="input"${(0, server_renderer_exports.ssrRenderAttr)("value", __props.chosen.wheel ?? "")}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(__props.wheelModels.length === 0) ? " disabled" : ""} data-v-60e1b61d><option value="" disabled${(0, server_renderer_exports.ssrIncludeBooleanAttr)(!__props.chosen.wheel) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(__props.chosen.brand ? "Felge wählen" : "Zuerst den Hersteller")}</option><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(__props.wheelModels, (model) => {
					_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", model.slug)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(model.slug === __props.chosen.wheel) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(model.name)}</option>`);
				});
				_push(`<!--]--></select></div><div class="form-field" data-v-60e1b61d><label class="form-field__label" for="chk-finish" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.ausfuehrung"))}</label><select id="chk-finish" class="input"${(0, server_renderer_exports.ssrRenderAttr)("value", __props.chosen.finish ?? "")}${(0, server_renderer_exports.ssrIncludeBooleanAttr)((__props.wheelFinishes ?? []).length === 0) ? " disabled" : ""} data-v-60e1b61d><option value="" disabled${(0, server_renderer_exports.ssrIncludeBooleanAttr)(!__props.chosen.finish) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(__props.chosen.wheel ? "Ausführung wählen" : "Zuerst die Felge")}</option><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(__props.wheelFinishes ?? [], (finish) => {
					_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", finish.id)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(finish.id === __props.chosen.finish) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(finish.name)}</option>`);
				});
				_push(`<!--]--></select></div><div class="form-field" data-v-60e1b61d><label class="form-field__label" for="chk-size" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.groesse"))}</label><select id="chk-size" class="input"${(0, server_renderer_exports.ssrRenderAttr)("value", __props.chosen.size ?? "")}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(__props.wheelSizes.length === 0) ? " disabled" : ""} data-v-60e1b61d><option value="" disabled${(0, server_renderer_exports.ssrIncludeBooleanAttr)(!__props.chosen.size) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(__props.chosen.wheel ? "Größe wählen" : "Zuerst die Felge")}</option><!--[-->`);
				(0, server_renderer_exports.ssrRenderList)(__props.wheelSizes, (size) => {
					_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", size.id)}${(0, server_renderer_exports.ssrIncludeBooleanAttr)(size.id === __props.chosen.size) ? " selected" : ""} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(size.label)}</option>`);
				});
				_push(`<!--]--></select></div></div>`);
			}
			if (offline.value) {
				_push(`<p class="notice notice--bad chk__lost" role="alert" data-v-60e1b61d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "warning",
					size: 20
				}, null, _parent));
				_push(`<span data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.keine-verbindung-deine-auswahl"))}</span></p>`);
			} else _push(`<!---->`);
			if (__props.notFound) {
				_push(`<p class="notice chk__lost" role="status" data-v-60e1b61d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "info",
					size: 20
				}, null, _parent));
				_push(`<span data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(__props.notFound === "wheel" ? "Die Felge aus dem Link gibt es bei uns nicht mehr. Wähle einen Hersteller und eine andere Felge." : "Diese Felge gibt es in der Größe aus dem Link nicht mehr. Wähle oben eine andere Größe.")}</span></p>`);
			} else _push(`<!---->`);
			_push(`</section></div><p class="visually-hidden" role="status" aria-live="polite" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(announce.value)}</p>`);
			if (__props.answer && config.value && vehicle.value) {
				_push(`<section id="antwort" class="${(0, server_renderer_exports.ssrRenderClass)([{ "chk__answer--pending": pending.value }, "chk__answer"])}" aria-labelledby="chk-answer-h"${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", pending.value ? "true" : void 0)} data-v-60e1b61d><h2 id="chk-answer-h" class="visually-hidden" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.die-antwort"))}</h2><p class="chk__pair" data-v-60e1b61d><span translate="no" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(__props.answer.product.brandName)} ${(0, server_renderer_exports.ssrInterpolate)(__props.answer.product.modelName)}</span> · <span translate="no" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(__props.answer.product.finishName)}</span> · <span class="tabular chk__size" translate="no" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(config.value.sizeLabel)}</span><span class="chk__for" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("check-seite.fuer-fahrzeug", { fahrzeug: vehicle.value.label }))}</span></p><div class="chk__answer-grid" data-v-60e1b61d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(FitmentPanel_default, {
					verdict: config.value.verdict ?? null,
					vehicle: vehicle.value,
					"config-id": config.value.onlyInSet ? null : config.value.id,
					"issue-label": "RIMIFY-Check drucken"
				}, null, _parent));
				_push(`<div class="chk__buy" data-v-60e1b61d>`);
				if (sellable.value) {
					_push(`<!--[-->`);
					_push((0, server_renderer_exports.ssrRenderComponent)(BuyModeChoice_default, {
						modelValue: mode.value,
						"onUpdate:modelValue": ($event) => mode.value = $event,
						name: "chk-mode",
						"rim-price": config.value.price,
						"set-from": setFrom.value,
						"set-from-unit": setFromUnit.value
					}, null, _parent));
					if (isSet.value && setOffer.value.refusal) _push((0, server_renderer_exports.ssrRenderComponent)(KomplettradRefusal_default, {
						sentence: setOffer.value.refusal,
						code: setOffer.value.refusalCode
					}, null, _parent));
					else _push(`<!---->`);
					if (shownPrice.value) _push(`<div class="chk__price" data-v-60e1b61d><p class="price" translate="no" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(shownPrice.value)}</p><p class="price-note" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(shownNote.value)}</p></div>`);
					else _push(`<!---->`);
					if (isSet.value && setOffer.value.ready && !tyresWait.value && config.value.inStock) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: komplettradHref.value,
						class: "btn btn--primary btn--block btn--lg chk__next"
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push(`${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("check-seite.weiter-zum-komplettrad"))} `);
								_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
									name: "arrow-right",
									size: 20
								}, null, _parent, _scopeId));
							} else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(" " + (0, vue_exports.unref)(tx)("check-seite.weiter-zum-komplettrad")) + " ", 1), (0, vue_exports.createVNode)(Icon_default, {
								name: "arrow-right",
								size: 20
							})];
						}),
						_: 1
					}, _parent));
					else _push(`<button class="btn btn--primary btn--block btn--lg chk__go" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(!canBuy.value && !(0, vue_exports.unref)(basket).processing && !leaving.value) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", (0, vue_exports.unref)(basket).processing || leaving.value ? "true" : void 0)} data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(buyLabel.value)}</button>`);
					if (addError.value) {
						_push(`<p class="notice notice--bad chk__error" role="alert" data-v-60e1b61d>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
							name: "warning",
							size: 20
						}, null, _parent));
						_push(`<span data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(addError.value)}</span></p>`);
					} else _push(`<!---->`);
					_push(`<!--]-->`);
				} else {
					_push(`<div class="notice chk__nosale" data-v-60e1b61d>`);
					_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
						name: "info",
						size: 20
					}, null, _parent));
					_push(`<div data-v-60e1b61d><p class="chk__nosale-text" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(noSale.value)}</p><p class="chk__nosale-go" data-v-60e1b61d>`);
					if (config.value.setKey) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: `${productHref.value}&satz=${config.value.setKey}&modus=komplettrad`,
						class: "btn btn--primary btn--sm",
						"data-go-set": ""
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.zum-satz"))}`);
							else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("check-seite.zum-satz")), 1)];
						}),
						_: 1
					}, _parent));
					else _push(`<!---->`);
					_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: "/felgen",
						class: "btn btn--secondary btn--sm"
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.passende-felgen-fuer-fahrzeug", { fahrzeug: vehicle.value.short }))}`);
							else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("check-seite.passende-felgen-fuer-fahrzeug", { fahrzeug: vehicle.value.short })), 1)];
						}),
						_: 1
					}, _parent));
					_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
						href: askHref.value,
						class: "link"
					}, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.bei-uns-nachfragen"))}`);
							else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("check-seite.bei-uns-nachfragen")), 1)];
						}),
						_: 1
					}, _parent));
					_push(`</p></div></div>`);
				}
				_push(`<p class="chk__more" data-v-60e1b61d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					href: productHref.value,
					class: "link"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.alles-zur-felge-auf-der"))}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("check-seite.alles-zur-felge-auf-der")), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<button class="link chk__copy" type="button" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.link-zu-dieser-antwort-kopieren"))}</button></p></div></div>`);
				if (config.value.verdict?.detail) _push((0, server_renderer_exports.ssrRenderComponent)(FitmentDetail_default, {
					detail: config.value.verdict.detail,
					"vehicle-label": vehicle.value.label,
					omit: [(0, vue_exports.unref)(ENTRY_REQUIRED), (0, vue_exports.unref)(ABNAHME_REQUIRED)]
				}, null, _parent));
				else _push(`<!---->`);
				_push(`</section>`);
			} else if (__props.chosen.size && !vehicle.value) {
				_push(`<p class="notice chk__ask" data-v-60e1b61d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "info",
					size: 20
				}, null, _parent));
				_push(`<span data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.waehle-oben-dein-auto"))}</span></p>`);
			} else _push(`<!---->`);
			_push(`</div></section><section class="section band" data-v-60e1b61d><div class="container" data-v-60e1b61d><h2 class="t-h2" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("check-seite.vier-moegliche-ergebnisse"))}</h2><dl class="chk__states" data-v-60e1b61d><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(STATES, (state) => {
				_push(`<div class="chk__state" data-v-60e1b61d><dt data-v-60e1b61d>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(VerdictBadge_default, { status: state.status }, null, _parent));
				_push(`</dt><dd class="t-body" data-v-60e1b61d>${(0, server_renderer_exports.ssrInterpolate)(state.text)}</dd></div>`);
			});
			_push(`<!--]--></dl></div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Check/Index.vue
var _sfc_setup = Index_vue_vue_type_script_setup_true_lang_default.setup;
Index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Check/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-60e1b61d"]]);
//#endregion
export { Index_default as default };
