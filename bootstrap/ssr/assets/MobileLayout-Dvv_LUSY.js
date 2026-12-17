import { i as DialogOverlay_default, n as DialogTitle_default, o as DialogContent_default, r as DialogPortal_default, v as DialogRoot_default } from "./Dialog-BQoFZkwA.js";
import { a as isNavigationVisit, c as kopf_default, n as ListRow_default, o as provideMobileShell, r as BottomSheet_default, s as useMobileShell, t as Toast_default } from "./Toast-BSmTx4Gz.js";
import { C as useShared, D as readRecent, O as remember, S as useVehicleChooseHref, T as provideShell, _ as CookieConsent_default, b as useRemoveVehicle, c as SiteFooter_default, d as PageDescription_default, f as CanonicalLink_default, k as useSearch, n as useShortcuts, p as AddedPanel_default, r as CompareTray_default, s as SiteHeader_default, t as useShopFeedback, u as PreviewRibbon_default, x as useVehicleChangeHref, y as provideConsent } from "./useShopFeedback-B6YnJmjk.js";
import { d as vue_exports, l as router } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { n as stripSheetState, r as useSheetHistory } from "./useSheetHistory-Ci1wpbRn.js";
import { t as Skeleton_default } from "./Skeleton-B5vP2bYY.js";
//#region resources/js/Components/Mobile/SearchSheet.vue?vue&type=script&setup=true&lang.ts
var SearchSheet_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "SearchSheet",
	__ssrInlineRender: true,
	setup(__props) {
		/**
		* Search as a full-screen sheet: the field at the top with the keyboard's focus, "Abbrechen"
		* beside it, and under it the recent searches, then the grouped results as the visitor types —
		* everything reachable with one thumb. The sheet is as tall as the visual viewport, so the last
		* result is never under the keyboard. Back closes it.
		*/
		const tx = useShopText(kopf_default);
		const shared = useShared();
		const shell = useMobileShell();
		const search = useSearch();
		const changeHref = useVehicleChangeHref();
		const chooseHref = useVehicleChooseHref();
		const open = (0, vue_exports.computed)({
			get: () => shell.searchOpen.value,
			set: (value) => {
				shell.searchOpen.value = value;
			}
		});
		const query = (0, vue_exports.ref)("");
		const input = (0, vue_exports.ref)(null);
		const recent = (0, vue_exports.ref)([]);
		let closedByHistory = false;
		const history = useSheetHistory("search", () => {
			closedByHistory = true;
			open.value = false;
		});
		(0, vue_exports.watch)(open, async (isOpen) => {
			if (isOpen) {
				query.value = "";
				search.clear();
				recent.value = readRecent();
				history.open();
				await (0, vue_exports.nextTick)();
				input.value?.focus();
				return;
			}
			if (closedByHistory) {
				closedByHistory = false;
				return;
			}
			history.close();
		});
		(0, vue_exports.watch)(query, (value) => search.run(value));
		const ICONS = {
			felgen: "wheel",
			marken: "grid",
			groessen: "ruler",
			seiten: "document"
		};
		const groups = (0, vue_exports.computed)(() => (search.result.value?.groups ?? []).map((group) => ({
			...group,
			icon: ICONS[group.key] ?? "search"
		})));
		const quick = (0, vue_exports.computed)(() => {
			const vehicle = shared.value.vehicle;
			const list = [];
			if (vehicle) {
				list.push({
					label: `Passende Felgen für ${vehicle.short}`,
					sub: vehicle.label,
					href: "/felgen",
					icon: "wheel"
				});
				list.push({
					label: "Fahrzeug ändern",
					sub: null,
					href: changeHref.value,
					icon: "car"
				});
			} else list.push({
				label: "Fahrzeug wählen",
				sub: "Marke und Modell oder HSN/TSN",
				href: chooseHref.value,
				icon: "car"
			});
			list.push({
				label: "RIMIFY-Check",
				sub: "Passt eine Felge an mein Auto?",
				href: "/rimify-check",
				icon: "check-circle"
			});
			list.push({
				label: "Warenkorb",
				sub: shared.value.cartCount > 0 ? `${shared.value.cartCount} Artikel` : null,
				href: "/warenkorb",
				icon: "cart"
			});
			return list;
		});
		const nothingFound = (0, vue_exports.computed)(() => query.value.trim() !== "" && search.result.value !== null && search.result.value.total === 0);
		/** Close first, then go, so the sheet's history entry is gone before Inertia pushes its own. */
		async function go(href) {
			if (href === void 0) return;
			if (query.value.trim() !== "") remember(query.value.trim());
			closedByHistory = true;
			open.value = false;
			await history.close();
			router.visit(href);
		}
		function submit() {
			const first = groups.value[0]?.items[0];
			if (first) go(first.href);
		}
		function useSuggestion() {
			if (search.result.value?.suggestion) query.value = search.result.value.suggestion;
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(DialogRoot_default), (0, vue_exports.mergeProps)({
				open: open.value,
				"onUpdate:open": ($event) => open.value = $event
			}, _attrs), {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(DialogPortal_default), null, {
						default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
							if (_push) {
								_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(DialogOverlay_default), { class: "overlay" }, null, _parent, _scopeId));
								_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(DialogContent_default), {
									class: "msearch",
									"aria-describedby": ""
								}, {
									default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
										if (_push) {
											_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(DialogTitle_default), { class: "visually-hidden" }, {
												default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
													if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.suche"))}`);
													else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.suche")), 1)];
												}),
												_: 1
											}, _parent, _scopeId));
											_push(`<form class="msearch__bar" role="search"${_scopeId}><div class="input-group msearch__field"${_scopeId}><span class="input-group__icon"${_scopeId}>`);
											_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
												name: "search",
												size: 20
											}, null, _parent, _scopeId));
											_push(`</span><input${(0, server_renderer_exports.ssrRenderAttr)("value", query.value)} class="input" type="search" name="q" aria-label="Suche"${(0, server_renderer_exports.ssrRenderAttr)("placeholder", (0, vue_exports.unref)(tx)("kopf.felge-marke-oder-groesse"))} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="search" enterkeyhint="search"${_scopeId}></div><button class="btn btn--ghost msearch__cancel" type="button"${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.abbrechen"))}</button></form><div class="msearch__list"${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", (0, vue_exports.unref)(search).loading.value ? "true" : void 0)}${_scopeId}>`);
											if (query.value.trim() === "") {
												_push(`<!--[-->`);
												if (recent.value.length) {
													_push(`<!--[--><p class="menu__label"${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.zuletzt-gesucht"))}</p><!--[-->`);
													(0, server_renderer_exports.ssrRenderList)(recent.value, (term) => {
														_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
															key: term,
															icon: "clock",
															title: term,
															onActivate: ($event) => query.value = term
														}, null, _parent, _scopeId));
													});
													_push(`<!--]--><!--]-->`);
												} else _push(`<!---->`);
												_push(`<p class="menu__label"${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.direkt-zu"))}</p><!--[-->`);
												(0, server_renderer_exports.ssrRenderList)(quick.value, (item) => {
													_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
														key: item.href,
														icon: item.icon,
														title: item.label,
														sub: item.sub ?? void 0,
														href: item.href,
														manual: "",
														onActivate: go
													}, null, _parent, _scopeId));
												});
												_push(`<!--]--><!--]-->`);
											} else {
												_push(`<!--[-->`);
												if ((0, vue_exports.unref)(search).loading.value && groups.value.length === 0) {
													_push(`<!--[-->`);
													(0, server_renderer_exports.ssrRenderList)(4, (n) => {
														_push(`<div class="msearch__skeleton" aria-hidden="true"${_scopeId}>`);
														_push((0, server_renderer_exports.ssrRenderComponent)(Skeleton_default, {
															width: "24px",
															height: "24px"
														}, null, _parent, _scopeId));
														_push((0, server_renderer_exports.ssrRenderComponent)(Skeleton_default, {
															width: "62%",
															height: "var(--lh-body)"
														}, null, _parent, _scopeId));
														_push(`</div>`);
													});
													_push(`<!--]-->`);
												} else _push(`<!---->`);
												_push(`<!--[-->`);
												(0, server_renderer_exports.ssrRenderList)(groups.value, (group) => {
													_push(`<!--[--><p class="menu__label"${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(group.label)}</p><!--[-->`);
													(0, server_renderer_exports.ssrRenderList)(group.items, (item) => {
														_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
															key: item.href,
															icon: group.icon,
															title: item.label,
															sub: item.sub ?? void 0,
															href: item.href,
															manual: "",
															onActivate: go
														}, null, _parent, _scopeId));
													});
													_push(`<!--]--><!--]-->`);
												});
												_push(`<!--]-->`);
												if (nothingFound.value) {
													_push(`<div class="msearch__empty"${_scopeId}><p${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.nichts-gefunden-fuer-suchbegriff", { suchbegriff: query.value.trim() }))}</p>`);
													if ((0, vue_exports.unref)(search).result.value?.suggestion) _push(`<button class="link" type="button"${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.meintest-du-vorschlag", { vorschlag: (0, vue_exports.unref)(search).result.value.suggestion }))}</button>`);
													else _push(`<p class="small muted"${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.versuch-es-mit-einer-marke"))}</p>`);
													_push(`</div>`);
												} else _push(`<!---->`);
												if ((0, vue_exports.unref)(search).failed.value) _push(`<p class="msearch__empty"${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.die-suche-ist-gerade-nicht"))}</p>`);
												else _push(`<!---->`);
												_push(`<!--]-->`);
											}
											_push(`</div>`);
										} else return [
											(0, vue_exports.createVNode)((0, vue_exports.unref)(DialogTitle_default), { class: "visually-hidden" }, {
												default: (0, vue_exports.withCtx)(() => [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.suche")), 1)]),
												_: 1
											}),
											(0, vue_exports.createVNode)("form", {
												class: "msearch__bar",
												role: "search",
												onSubmit: (0, vue_exports.withModifiers)(submit, ["prevent"])
											}, [(0, vue_exports.createVNode)("div", { class: "input-group msearch__field" }, [(0, vue_exports.createVNode)("span", { class: "input-group__icon" }, [(0, vue_exports.createVNode)(Icon_default, {
												name: "search",
												size: 20
											})]), (0, vue_exports.withDirectives)((0, vue_exports.createVNode)("input", {
												ref_key: "input",
												ref: input,
												"onUpdate:modelValue": ($event) => query.value = $event,
												class: "input",
												type: "search",
												name: "q",
												"aria-label": "Suche",
												placeholder: (0, vue_exports.unref)(tx)("kopf.felge-marke-oder-groesse"),
												autocomplete: "off",
												autocapitalize: "off",
												autocorrect: "off",
												spellcheck: "false",
												inputmode: "search",
												enterkeyhint: "search"
											}, null, 8, ["onUpdate:modelValue", "placeholder"]), [[vue_exports.vModelText, query.value]])]), (0, vue_exports.createVNode)("button", {
												class: "btn btn--ghost msearch__cancel",
												type: "button",
												onClick: ($event) => open.value = false
											}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.abbrechen")), 9, ["onClick"])], 32),
											(0, vue_exports.createVNode)("div", {
												class: "msearch__list",
												"aria-busy": (0, vue_exports.unref)(search).loading.value ? "true" : void 0
											}, [query.value.trim() === "" ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [
												recent.value.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.zuletzt-gesucht")), 1), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(recent.value, (term) => {
													return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
														key: term,
														icon: "clock",
														title: term,
														onActivate: ($event) => query.value = term
													}, null, 8, ["title", "onActivate"]);
												}), 128))], 64)) : (0, vue_exports.createCommentVNode)("", true),
												(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.direkt-zu")), 1),
												((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(quick.value, (item) => {
													return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
														key: item.href,
														icon: item.icon,
														title: item.label,
														sub: item.sub ?? void 0,
														href: item.href,
														manual: "",
														onActivate: go
													}, null, 8, [
														"icon",
														"title",
														"sub",
														"href"
													]);
												}), 128))
											], 64)) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 1 }, [
												(0, vue_exports.unref)(search).loading.value && groups.value.length === 0 ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, (0, vue_exports.renderList)(4, (n) => {
													return (0, vue_exports.createVNode)("div", {
														key: n,
														class: "msearch__skeleton",
														"aria-hidden": "true"
													}, [(0, vue_exports.createVNode)(Skeleton_default, {
														width: "24px",
														height: "24px"
													}), (0, vue_exports.createVNode)(Skeleton_default, {
														width: "62%",
														height: "var(--lh-body)"
													})]);
												}), 64)) : (0, vue_exports.createCommentVNode)("", true),
												((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(groups.value, (group) => {
													return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: group.key }, [(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)(group.label), 1), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(group.items, (item) => {
														return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
															key: item.href,
															icon: group.icon,
															title: item.label,
															sub: item.sub ?? void 0,
															href: item.href,
															manual: "",
															onActivate: go
														}, null, 8, [
															"icon",
															"title",
															"sub",
															"href"
														]);
													}), 128))], 64);
												}), 128)),
												nothingFound.value ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("div", {
													key: 1,
													class: "msearch__empty"
												}, [(0, vue_exports.createVNode)("p", null, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.nichts-gefunden-fuer-suchbegriff", { suchbegriff: query.value.trim() })), 1), (0, vue_exports.unref)(search).result.value?.suggestion ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("button", {
													key: 0,
													class: "link",
													type: "button",
													onClick: useSuggestion
												}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.meintest-du-vorschlag", { vorschlag: (0, vue_exports.unref)(search).result.value.suggestion })), 1)) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
													key: 1,
													class: "small muted"
												}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.versuch-es-mit-einer-marke")), 1))])) : (0, vue_exports.createCommentVNode)("", true),
												(0, vue_exports.unref)(search).failed.value ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
													key: 2,
													class: "msearch__empty"
												}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.die-suche-ist-gerade-nicht")), 1)) : (0, vue_exports.createCommentVNode)("", true)
											], 64))], 8, ["aria-busy"])
										];
									}),
									_: 1
								}, _parent, _scopeId));
							} else return [(0, vue_exports.createVNode)((0, vue_exports.unref)(DialogOverlay_default), { class: "overlay" }), (0, vue_exports.createVNode)((0, vue_exports.unref)(DialogContent_default), {
								class: "msearch",
								"aria-describedby": ""
							}, {
								default: (0, vue_exports.withCtx)(() => [
									(0, vue_exports.createVNode)((0, vue_exports.unref)(DialogTitle_default), { class: "visually-hidden" }, {
										default: (0, vue_exports.withCtx)(() => [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.suche")), 1)]),
										_: 1
									}),
									(0, vue_exports.createVNode)("form", {
										class: "msearch__bar",
										role: "search",
										onSubmit: (0, vue_exports.withModifiers)(submit, ["prevent"])
									}, [(0, vue_exports.createVNode)("div", { class: "input-group msearch__field" }, [(0, vue_exports.createVNode)("span", { class: "input-group__icon" }, [(0, vue_exports.createVNode)(Icon_default, {
										name: "search",
										size: 20
									})]), (0, vue_exports.withDirectives)((0, vue_exports.createVNode)("input", {
										ref_key: "input",
										ref: input,
										"onUpdate:modelValue": ($event) => query.value = $event,
										class: "input",
										type: "search",
										name: "q",
										"aria-label": "Suche",
										placeholder: (0, vue_exports.unref)(tx)("kopf.felge-marke-oder-groesse"),
										autocomplete: "off",
										autocapitalize: "off",
										autocorrect: "off",
										spellcheck: "false",
										inputmode: "search",
										enterkeyhint: "search"
									}, null, 8, ["onUpdate:modelValue", "placeholder"]), [[vue_exports.vModelText, query.value]])]), (0, vue_exports.createVNode)("button", {
										class: "btn btn--ghost msearch__cancel",
										type: "button",
										onClick: ($event) => open.value = false
									}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.abbrechen")), 9, ["onClick"])], 32),
									(0, vue_exports.createVNode)("div", {
										class: "msearch__list",
										"aria-busy": (0, vue_exports.unref)(search).loading.value ? "true" : void 0
									}, [query.value.trim() === "" ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [
										recent.value.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.zuletzt-gesucht")), 1), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(recent.value, (term) => {
											return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
												key: term,
												icon: "clock",
												title: term,
												onActivate: ($event) => query.value = term
											}, null, 8, ["title", "onActivate"]);
										}), 128))], 64)) : (0, vue_exports.createCommentVNode)("", true),
										(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.direkt-zu")), 1),
										((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(quick.value, (item) => {
											return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
												key: item.href,
												icon: item.icon,
												title: item.label,
												sub: item.sub ?? void 0,
												href: item.href,
												manual: "",
												onActivate: go
											}, null, 8, [
												"icon",
												"title",
												"sub",
												"href"
											]);
										}), 128))
									], 64)) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 1 }, [
										(0, vue_exports.unref)(search).loading.value && groups.value.length === 0 ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, (0, vue_exports.renderList)(4, (n) => {
											return (0, vue_exports.createVNode)("div", {
												key: n,
												class: "msearch__skeleton",
												"aria-hidden": "true"
											}, [(0, vue_exports.createVNode)(Skeleton_default, {
												width: "24px",
												height: "24px"
											}), (0, vue_exports.createVNode)(Skeleton_default, {
												width: "62%",
												height: "var(--lh-body)"
											})]);
										}), 64)) : (0, vue_exports.createCommentVNode)("", true),
										((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(groups.value, (group) => {
											return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: group.key }, [(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)(group.label), 1), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(group.items, (item) => {
												return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
													key: item.href,
													icon: group.icon,
													title: item.label,
													sub: item.sub ?? void 0,
													href: item.href,
													manual: "",
													onActivate: go
												}, null, 8, [
													"icon",
													"title",
													"sub",
													"href"
												]);
											}), 128))], 64);
										}), 128)),
										nothingFound.value ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("div", {
											key: 1,
											class: "msearch__empty"
										}, [(0, vue_exports.createVNode)("p", null, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.nichts-gefunden-fuer-suchbegriff", { suchbegriff: query.value.trim() })), 1), (0, vue_exports.unref)(search).result.value?.suggestion ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("button", {
											key: 0,
											class: "link",
											type: "button",
											onClick: useSuggestion
										}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.meintest-du-vorschlag", { vorschlag: (0, vue_exports.unref)(search).result.value.suggestion })), 1)) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
											key: 1,
											class: "small muted"
										}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.versuch-es-mit-einer-marke")), 1))])) : (0, vue_exports.createCommentVNode)("", true),
										(0, vue_exports.unref)(search).failed.value ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
											key: 2,
											class: "msearch__empty"
										}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.die-suche-ist-gerade-nicht")), 1)) : (0, vue_exports.createCommentVNode)("", true)
									], 64))], 8, ["aria-busy"])
								]),
								_: 1
							})];
						}),
						_: 1
					}, _parent, _scopeId));
					else return [(0, vue_exports.createVNode)((0, vue_exports.unref)(DialogPortal_default), null, {
						default: (0, vue_exports.withCtx)(() => [(0, vue_exports.createVNode)((0, vue_exports.unref)(DialogOverlay_default), { class: "overlay" }), (0, vue_exports.createVNode)((0, vue_exports.unref)(DialogContent_default), {
							class: "msearch",
							"aria-describedby": ""
						}, {
							default: (0, vue_exports.withCtx)(() => [
								(0, vue_exports.createVNode)((0, vue_exports.unref)(DialogTitle_default), { class: "visually-hidden" }, {
									default: (0, vue_exports.withCtx)(() => [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.suche")), 1)]),
									_: 1
								}),
								(0, vue_exports.createVNode)("form", {
									class: "msearch__bar",
									role: "search",
									onSubmit: (0, vue_exports.withModifiers)(submit, ["prevent"])
								}, [(0, vue_exports.createVNode)("div", { class: "input-group msearch__field" }, [(0, vue_exports.createVNode)("span", { class: "input-group__icon" }, [(0, vue_exports.createVNode)(Icon_default, {
									name: "search",
									size: 20
								})]), (0, vue_exports.withDirectives)((0, vue_exports.createVNode)("input", {
									ref_key: "input",
									ref: input,
									"onUpdate:modelValue": ($event) => query.value = $event,
									class: "input",
									type: "search",
									name: "q",
									"aria-label": "Suche",
									placeholder: (0, vue_exports.unref)(tx)("kopf.felge-marke-oder-groesse"),
									autocomplete: "off",
									autocapitalize: "off",
									autocorrect: "off",
									spellcheck: "false",
									inputmode: "search",
									enterkeyhint: "search"
								}, null, 8, ["onUpdate:modelValue", "placeholder"]), [[vue_exports.vModelText, query.value]])]), (0, vue_exports.createVNode)("button", {
									class: "btn btn--ghost msearch__cancel",
									type: "button",
									onClick: ($event) => open.value = false
								}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.abbrechen")), 9, ["onClick"])], 32),
								(0, vue_exports.createVNode)("div", {
									class: "msearch__list",
									"aria-busy": (0, vue_exports.unref)(search).loading.value ? "true" : void 0
								}, [query.value.trim() === "" ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [
									recent.value.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.zuletzt-gesucht")), 1), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(recent.value, (term) => {
										return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
											key: term,
											icon: "clock",
											title: term,
											onActivate: ($event) => query.value = term
										}, null, 8, ["title", "onActivate"]);
									}), 128))], 64)) : (0, vue_exports.createCommentVNode)("", true),
									(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.direkt-zu")), 1),
									((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(quick.value, (item) => {
										return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
											key: item.href,
											icon: item.icon,
											title: item.label,
											sub: item.sub ?? void 0,
											href: item.href,
											manual: "",
											onActivate: go
										}, null, 8, [
											"icon",
											"title",
											"sub",
											"href"
										]);
									}), 128))
								], 64)) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 1 }, [
									(0, vue_exports.unref)(search).loading.value && groups.value.length === 0 ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, (0, vue_exports.renderList)(4, (n) => {
										return (0, vue_exports.createVNode)("div", {
											key: n,
											class: "msearch__skeleton",
											"aria-hidden": "true"
										}, [(0, vue_exports.createVNode)(Skeleton_default, {
											width: "24px",
											height: "24px"
										}), (0, vue_exports.createVNode)(Skeleton_default, {
											width: "62%",
											height: "var(--lh-body)"
										})]);
									}), 64)) : (0, vue_exports.createCommentVNode)("", true),
									((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(groups.value, (group) => {
										return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: group.key }, [(0, vue_exports.createVNode)("p", { class: "menu__label" }, (0, vue_exports.toDisplayString)(group.label), 1), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(group.items, (item) => {
											return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(ListRow_default, {
												key: item.href,
												icon: group.icon,
												title: item.label,
												sub: item.sub ?? void 0,
												href: item.href,
												manual: "",
												onActivate: go
											}, null, 8, [
												"icon",
												"title",
												"sub",
												"href"
											]);
										}), 128))], 64);
									}), 128)),
									nothingFound.value ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("div", {
										key: 1,
										class: "msearch__empty"
									}, [(0, vue_exports.createVNode)("p", null, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.nichts-gefunden-fuer-suchbegriff", { suchbegriff: query.value.trim() })), 1), (0, vue_exports.unref)(search).result.value?.suggestion ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("button", {
										key: 0,
										class: "link",
										type: "button",
										onClick: useSuggestion
									}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.meintest-du-vorschlag", { vorschlag: (0, vue_exports.unref)(search).result.value.suggestion })), 1)) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
										key: 1,
										class: "small muted"
									}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.versuch-es-mit-einer-marke")), 1))])) : (0, vue_exports.createCommentVNode)("", true),
									(0, vue_exports.unref)(search).failed.value ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
										key: 2,
										class: "msearch__empty"
									}, (0, vue_exports.toDisplayString)((0, vue_exports.unref)(tx)("kopf.die-suche-ist-gerade-nicht")), 1)) : (0, vue_exports.createCommentVNode)("", true)
								], 64))], 8, ["aria-busy"])
							]),
							_: 1
						})]),
						_: 1
					})];
				}),
				_: 1
			}, _parent));
		};
	}
});
//#endregion
//#region resources/js/Components/Mobile/SearchSheet.vue
var _sfc_setup$1 = SearchSheet_vue_vue_type_script_setup_true_lang_default.setup;
SearchSheet_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Mobile/SearchSheet.vue");
	return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
var SearchSheet_default = SearchSheet_vue_vue_type_script_setup_true_lang_default;
//#endregion
//#region resources/js/composables/mobile/useNavigationDirection.ts
/**
* Which way a navigation goes, decided before Inertia swaps the page, so the view transition
* can slide the right way.
*
*   forward  a drill-down: the new screen slides in from the right, the old one shifts left
*   tab      a bottom-bar switch: a short cross-fade, no sliding
*   back     never animated — the platform already animates the swipe-back gesture
*
* The direction lands on `<html data-nav="…">`, the CSS in MobileLayout keys on it, and Inertia
* is asked for a view transition on every plain GET visit (`visit.viewTransition` is mutable in
* the `before` event). Popstate visits never get one: Inertia restores those quietly.
*
* The same module keeps a depth counter, so a back arrow knows whether there is anything to go
* back to inside this session. `history.length` cannot say that.
*/
var DEPTH_KEY = "rmf.nav.depth";
var pendingDirection = null;
var popped = false;
var installed = false;
function readDepth() {
	try {
		return Number(sessionStorage.getItem(DEPTH_KEY) ?? "0") || 0;
	} catch {
		return 0;
	}
}
function writeDepth(value) {
	try {
		sessionStorage.setItem(DEPTH_KEY, String(Math.max(0, value)));
	} catch {}
}
function reducedMotion() {
	return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** Announce the direction of the very next visit (a navigation calls this before it moves). */
function markNext(direction) {
	pendingDirection = direction;
}
function setDirection(direction) {
	document.documentElement.dataset.nav = direction;
}
/** Installed once by the mobile layout. Returns the teardown. */
function installNavigationDirection() {
	if (installed || typeof window === "undefined") return () => void 0;
	installed = true;
	const onPop = () => {
		popped = true;
		setDirection("back");
	};
	window.addEventListener("popstate", onPop);
	const offBefore = router.on("before", (event) => {
		const visit = event.detail.visit;
		if (visit.prefetch || visit.async || visit.method !== "get" || visit.only.length > 0 || visit.except.length > 0) return;
		const direction = pendingDirection ?? "forward";
		pendingDirection = null;
		setDirection(direction);
		if (!reducedMotion() && "startViewTransition" in document) visit.viewTransition = true;
	});
	const offNavigate = router.on("navigate", () => {
		if (popped) {
			popped = false;
			writeDepth(readDepth() - 1);
			return;
		}
		writeDepth(readDepth() + 1);
	});
	return () => {
		window.removeEventListener("popstate", onPop);
		offBefore();
		offNavigate();
		installed = false;
	};
}
//#endregion
//#region resources/js/Layouts/MobileLayout.vue?vue&type=script&setup=true&lang.ts
var MobileLayout_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "MobileLayout",
	__ssrInlineRender: true,
	props: {
		title: { default: void 0 },
		large: {
			type: Boolean,
			default: false
		},
		back: { default: "/" },
		footer: {
			type: Boolean,
			default: true
		}
	},
	setup(__props) {
		/**
		* The phone frame: the shop's one header (as on every page — the client's #35, D-349), page, footer, and the overlays
		* the shell owns — the vehicle sheet, the search sheet, the cookie choice, the toast. The destinations live in the
		* header's menu; nothing crosses the bottom of the screen but a page's own sticky action bar.
		*
		* A page applies it with `defineOptions({ layout: MobileLayout })` and, when it wants its title as a large h1 under the
		* header, passes it through the layout function:
		*
		*     defineOptions({ layout: (h, page) => h(MobileLayout, { title: 'Felgenrechner', large: true }, () => page) })
		*
		* The props arrive before anything renders, so the server's first frame already carries the
		* right title. Nothing here consults `window` outside `onMounted`.
		*
		* Navigation: every plain GET visit gets a view transition whose direction was decided before
		* the visit (`useNavigationDirection`); back is never animated; every open sheet closes and
		* gives its history entry back before Inertia pushes its own.
		*/
		const tx = useShopText(kopf_default);
		const shared = useShared();
		const shopFeedback = useShopFeedback(() => Boolean(shared.value.reviewer));
		const frame = provideShell();
		provideConsent(shared.value.consent ?? null);
		const shell = provideMobileShell();
		const changeHref = useVehicleChangeHref();
		const forgetVehicle = useRemoveVehicle();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle);
		(0, vue_exports.watch)(() => frame.paletteOpen.value, (open) => {
			if (open) {
				frame.paletteOpen.value = false;
				shell.searchOpen.value = true;
			}
		});
		(0, vue_exports.watch)(() => frame.vehicleOpen.value, (open) => {
			if (open) {
				frame.vehicleOpen.value = false;
				shell.vehicleOpen.value = true;
			}
		});
		const vehicleSheet = (0, vue_exports.computed)({
			get: () => shell.vehicleOpen.value && vehicle.value !== null,
			set: (open) => {
				shell.vehicleOpen.value = open;
			}
		});
		useShortcuts({
			onSearch: () => {
				shell.searchOpen.value = true;
			},
			onPalette: () => {
				shell.searchOpen.value = !shell.searchOpen.value;
			},
			onHelp: () => void 0
		});
		let teardown = [];
		(0, vue_exports.onMounted)(() => {
			teardown.push(installNavigationDirection());
			teardown.push(router.on("before", (event) => {
				if (!isNavigationVisit(event.detail.visit)) return;
				shell.closeSheets();
				stripSheetState();
			}));
			const standalone = window.matchMedia("(display-mode: standalone)");
			const apply = () => {
				const on = standalone.matches || navigator.standalone === true;
				shell.standalone.value = on;
				document.documentElement.classList.toggle("is-standalone", on);
			};
			apply();
			standalone.addEventListener("change", apply);
			teardown.push(() => standalone.removeEventListener("change", apply));
			if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) navigator.serviceWorker.register("/sw.js").catch(() => void 0);
		});
		(0, vue_exports.onBeforeUnmount)(() => {
			for (const stop of teardown) stop();
			teardown = [];
		});
		function removeVehicle() {
			shell.vehicleOpen.value = false;
			forgetVehicle();
		}
		function fromVehicleSheet(href) {
			if (href) {
				markNext("forward");
				router.visit(href);
			}
		}
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<div${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: ["mshell", {
				"mshell--sticky": (0, vue_exports.unref)(shell).stickyBar.value,
				"mshell--footer": __props.footer,
				"mshell--vbar": vehicle.value !== null && ((0, vue_exports.unref)(shared).headerMode === "WHITE_BOX" || (0, vue_exports.unref)(shared).headerMode === "BLUE_BAR")
			}] }, _attrs))} data-v-1a6bf033><a class="skip-link" href="#inhalt" data-v-1a6bf033>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kopf.zum-inhalt-springen"))}</a>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(CanonicalLink_default, null, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(PageDescription_default, null, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(PreviewRibbon_default, null, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(SiteHeader_default, null, null, _parent));
			if (__props.large && __props.title) _push(`<h1 class="h2 mshell__title" data-v-1a6bf033>${(0, server_renderer_exports.ssrInterpolate)(__props.title)}</h1>`);
			else _push(`<!---->`);
			_push((0, server_renderer_exports.ssrRenderComponent)(AddedPanel_default, null, null, _parent));
			_push(`<main id="inhalt" class="mshell__main" data-v-1a6bf033>`);
			(0, server_renderer_exports.ssrRenderSlot)(_ctx.$slots, "default", {}, null, _push, _parent);
			_push(`</main>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(CompareTray_default, { hidden: (0, vue_exports.unref)(shell).stickyBar.value || (0, vue_exports.unref)(frame).stickyBar.value }, null, _parent));
			if (__props.footer) _push((0, server_renderer_exports.ssrRenderComponent)(SiteFooter_default, null, null, _parent));
			else _push(`<!---->`);
			if (vehicle.value) _push((0, server_renderer_exports.ssrRenderComponent)(BottomSheet_default, {
				id: "fahrzeug",
				open: vehicleSheet.value,
				"onUpdate:open": ($event) => vehicleSheet.value = $event,
				title: (0, vue_exports.unref)(tx)("kopf.dein-fahrzeug-2")
			}, {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<p class="h4" data-v-1a6bf033${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.label)}</p><p class="small muted num" data-v-1a6bf033${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.approval ?? `${vehicle.value.buildWindow} · ${vehicle.value.keyNumbers}`)}</p><div class="mshell__vehicle-rows" data-v-1a6bf033${_scopeId}>`);
						_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
							icon: "wheel",
							title: (0, vue_exports.unref)(tx)("kopf.passende-felgen-anzeigen"),
							href: "/felgen",
							manual: "",
							onActivate: fromVehicleSheet
						}, null, _parent, _scopeId));
						_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
							icon: "car",
							title: (0, vue_exports.unref)(tx)("kopf.fahrzeug-aendern"),
							href: (0, vue_exports.unref)(changeHref),
							manual: "",
							onActivate: fromVehicleSheet
						}, null, _parent, _scopeId));
						_push((0, server_renderer_exports.ssrRenderComponent)(ListRow_default, {
							icon: "close",
							title: (0, vue_exports.unref)(tx)("kopf.fahrzeug-entfernen"),
							chevron: false,
							onActivate: removeVehicle
						}, null, _parent, _scopeId));
						_push(`</div>`);
					} else return [
						(0, vue_exports.createVNode)("p", { class: "h4" }, (0, vue_exports.toDisplayString)(vehicle.value.label), 1),
						(0, vue_exports.createVNode)("p", { class: "small muted num" }, (0, vue_exports.toDisplayString)(vehicle.value.approval ?? `${vehicle.value.buildWindow} · ${vehicle.value.keyNumbers}`), 1),
						(0, vue_exports.createVNode)("div", { class: "mshell__vehicle-rows" }, [
							(0, vue_exports.createVNode)(ListRow_default, {
								icon: "wheel",
								title: (0, vue_exports.unref)(tx)("kopf.passende-felgen-anzeigen"),
								href: "/felgen",
								manual: "",
								onActivate: fromVehicleSheet
							}, null, 8, ["title"]),
							(0, vue_exports.createVNode)(ListRow_default, {
								icon: "car",
								title: (0, vue_exports.unref)(tx)("kopf.fahrzeug-aendern"),
								href: (0, vue_exports.unref)(changeHref),
								manual: "",
								onActivate: fromVehicleSheet
							}, null, 8, ["title", "href"]),
							(0, vue_exports.createVNode)(ListRow_default, {
								icon: "close",
								title: (0, vue_exports.unref)(tx)("kopf.fahrzeug-entfernen"),
								chevron: false,
								onActivate: removeVehicle
							}, null, 8, ["title"])
						])
					];
				}),
				_: 1
			}, _parent));
			else _push(`<!---->`);
			_push((0, server_renderer_exports.ssrRenderComponent)(SearchSheet_default, null, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(CookieConsent_default, null, null, _parent));
			_push((0, server_renderer_exports.ssrRenderComponent)(Toast_default, null, null, _parent));
			if ((0, vue_exports.unref)(shopFeedback) && (0, vue_exports.unref)(shared).reviewer) (0, server_renderer_exports.ssrRenderVNode)(_push, (0, vue_exports.createVNode)((0, vue_exports.resolveDynamicComponent)((0, vue_exports.unref)(shopFeedback)), null, null), _parent);
			else _push(`<!---->`);
			_push(`</div>`);
		};
	}
});
//#endregion
//#region resources/js/Layouts/MobileLayout.vue
var _sfc_setup = MobileLayout_vue_vue_type_script_setup_true_lang_default.setup;
MobileLayout_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Layouts/MobileLayout.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var MobileLayout_default = /*#__PURE__*/ _plugin_vue_export_helper_default(MobileLayout_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-1a6bf033"]]);
//#endregion
export { MobileLayout_default as t };
