import { n as AdminLayout_default, t as AdminPage_default } from "./AdminPage-DAVlQZUT.js";
import { d as vue_exports, l as router, s as usePage } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
//#region resources/js/Pages/Admin/Texte/Index.vue?vue&type=script&setup=true&lang.ts
var Index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AdminLayout_default,
	inheritAttrs: false,
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		groups: {},
		can: {}
	},
	setup(__props) {
		/**
		* Inhalte › Texte (the client's lists: Storefront 2.1 items 12 and 17; D-528, D-538): the shop's standard texts, grouped by the page
		* they stand on — the RIMIFY-Check's answers first, then the pages in the order a customer walks them. Each text shows its default;
		* a save is live at once, an emptied text and „Standard wiederherstellen“ put the default back. A search finds a text by its words,
		* the admin's or the default's. Under each page stands what stays as it is, and why. The server checks every wording and refuses a
		* save without the rights.
		*/
		const props = __props;
		const page = usePage();
		const count = (0, vue_exports.computed)(() => props.groups.reduce((sum, group) => sum + group.texts.length, 0));
		const lockedCount = (0, vue_exports.computed)(() => props.groups.reduce((sum, group) => sum + group.locked.length, 0));
		const context = (0, vue_exports.computed)(() => [
			`${count.value === 1 ? "1 Text" : `${count.value} Texte`} auf ${props.groups.length === 1 ? "einer Seite" : `${props.groups.length} Seiten`}`,
			...lockedCount.value > 0 ? [`${lockedCount.value} bleiben, wie sie sind`] : [],
			"jede Änderung gilt sofort"
		].join(" · "));
		const drafts = (0, vue_exports.reactive)(Object.fromEntries(props.groups.flatMap((g) => g.texts.map((t) => [t.key, t.own ?? t.default]))));
		const busy = (0, vue_exports.ref)(null);
		const failedKey = (0, vue_exports.ref)(null);
		const shown = (row) => row.own ?? row.default;
		const dirty = (row) => drafts[row.key].trim() !== shown(row).trim();
		const length = (row) => [...drafts[row.key].trim()].length;
		const long = (row) => row.default.length > 90 || row.max > 240;
		const error = (0, vue_exports.computed)(() => {
			return page.props.errors?.value ?? null;
		});
		const query = (0, vue_exports.ref)("");
		const fold = (value) => value.toLocaleLowerCase("de-DE").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
		const terms = (0, vue_exports.computed)(() => fold(query.value.trim()).split(/\s+/).filter(Boolean));
		const matches = (row) => {
			if (terms.value.length === 0) return true;
			const haystack = fold(`${row.default} ${row.own ?? ""} ${row.label}`);
			return terms.value.every((term) => haystack.includes(term));
		};
		const lockedMatches = (row) => terms.value.length === 0 || terms.value.every((term) => fold(`${row.text} ${row.reason}`).includes(term));
		const visible = (0, vue_exports.computed)(() => props.groups.map((group) => ({
			...group,
			texts: group.texts.filter(matches),
			locked: group.locked.filter(lockedMatches)
		})).filter((group) => terms.value.length === 0 || group.texts.length > 0 || group.locked.length > 0));
		const hits = (0, vue_exports.computed)(() => visible.value.reduce((sum, group) => sum + group.texts.length, 0));
		const opened = (0, vue_exports.reactive)(Object.fromEntries(props.groups.map((g, i) => [g.key, i === 0])));
		const isOpen = (group) => terms.value.length > 0 || opened[group.key] === true;
		function toggle(group, event) {
			if (terms.value.length === 0) opened[group.key] = event.target.open;
		}
		function byReason(rows) {
			const gathered = /* @__PURE__ */ new Map();
			for (const row of rows) gathered.set(row.reason, [...gathered.get(row.reason) ?? [], row.whole ? row.text : `„${row.text}“`]);
			return [...gathered].map(([reason, texts]) => ({
				reason,
				texts
			}));
		}
		function save(row) {
			busy.value = row.key;
			failedKey.value = null;
			router.put(`/admin/texte/${row.key}`, { value: drafts[row.key] }, {
				preserveScroll: true,
				onError: () => failedKey.value = row.key,
				onSuccess: () => {
					const next = props.groups.flatMap((g) => g.texts).find((t) => t.key === row.key);
					drafts[row.key] = next ? shown(next) : drafts[row.key];
				},
				onFinish: () => busy.value = null
			});
		}
		function restore(row) {
			busy.value = row.key;
			failedKey.value = null;
			router.delete(`/admin/texte/${row.key}`, {
				preserveScroll: true,
				onSuccess: () => drafts[row.key] = row.default,
				onFinish: () => busy.value = null
			});
		}
		const id = (row) => `tx-${row.key.replace(/[^a-z0-9-]/gi, "-")}`;
		return (_ctx, _push, _parent, _attrs) => {
			_push((0, server_renderer_exports.ssrRenderComponent)(AdminPage_default, (0, vue_exports.mergeProps)({
				title: "Texte",
				context: context.value
			}, _attrs), {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<p class="adm-note tx__rule" data-v-7fbc4336${_scopeId}> Hier stehen die festen Texte des Shops, nach Seiten geordnet: Überschriften, Sätze, Knöpfe und Hinweise. Ein leeres Feld zeigt im Shop wieder den Standardtext. Wörter in geschweiften Klammern wie {fahrzeug} oder {anzahl} setzt der Shop ein; sie müssen im Text bleiben. Was ein Gutachten erlaubt, die Antworten des RIMIFY-Checks und die Rechtstexte stehen unter jeder Seite bei „Bleibt, wie es ist“ – mit dem Grund. Sätze, die eine Seite erst beim Anzeigen aus Werten zusammensetzt, etwa mit einer Zahl, stehen noch nicht hier. Die Farbe der RIMIFY-Check-Box folgt der Antwort, nicht dem Text. </p><div class="tx__search" data-v-7fbc4336${_scopeId}><label class="form-field__label" for="tx-search" data-v-7fbc4336${_scopeId}>Texte durchsuchen</label><input id="tx-search"${(0, server_renderer_exports.ssrRenderAttr)("value", query.value)} class="input tx__search-input" type="search" autocomplete="off" spellcheck="false" placeholder="Ein Wort aus dem Text, etwa „Warenkorb“" aria-describedby="tx-search-hits" data-v-7fbc4336${_scopeId}><p id="tx-search-hits" class="adm-note tx__hits" role="status" data-v-7fbc4336${_scopeId}>`);
						if (terms.value.length) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(hits.value === 1 ? "1 Text gefunden" : `${hits.value} Texte gefunden`)}<!--]-->`);
						else _push(`<!---->`);
						_push(`</p></div>`);
						if (terms.value.length && visible.value.length === 0) _push(`<p class="adm-note" data-no-hit data-v-7fbc4336${_scopeId}>Kein Text enthält „${(0, server_renderer_exports.ssrInterpolate)(query.value.trim())}“.</p>`);
						else _push(`<!---->`);
						_push(`<!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(visible.value, (group) => {
							_push(`<details class="adm-panel tx__group"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(isOpen(group)) ? " open" : ""}${(0, server_renderer_exports.ssrRenderAttr)("data-group", group.key)} data-v-7fbc4336${_scopeId}><summary class="tx__summary" data-v-7fbc4336${_scopeId}><span class="tx__page" data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(group.page)}</span><span class="adm-note tx__counts" data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(group.texts.length === 1 ? "1 Text" : `${group.texts.length} Texte`)}`);
							if (group.locked.length) _push(`<!--[--> · ${(0, server_renderer_exports.ssrInterpolate)(group.locked.length)} bleiben, wie sie sind<!--]-->`);
							else _push(`<!---->`);
							_push(`</span></summary>`);
							if (group.view) _push(`<a class="link tx__see"${(0, server_renderer_exports.ssrRenderAttr)("href", group.view)} target="_blank" rel="noopener" data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(group.page)} im Shop ansehen</a>`);
							else _push(`<!---->`);
							if (group.texts.length) {
								_push(`<ul class="tx__list" data-v-7fbc4336${_scopeId}><!--[-->`);
								(0, server_renderer_exports.ssrRenderList)(group.texts, (row) => {
									_push(`<li class="tx__row"${(0, server_renderer_exports.ssrRenderAttr)("data-text", row.key)} data-v-7fbc4336${_scopeId}><label class="form-field__label"${(0, server_renderer_exports.ssrRenderAttr)("for", id(row))} data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(row.label)}</label>`);
									if (__props.can.update) {
										_push(`<!--[-->`);
										if (long(row)) _push(`<textarea${(0, server_renderer_exports.ssrRenderAttr)("id", id(row))} class="input tx__input tx__input--long" rows="3"${(0, server_renderer_exports.ssrRenderAttr)("maxlength", row.max + 20)}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", `${id(row)}-hint${failedKey.value === row.key && error.value ? ` ${id(row)}-err` : ""}`)}${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", failedKey.value === row.key && error.value ? "true" : void 0)} data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(drafts[row.key])}</textarea>`);
										else _push(`<input${(0, server_renderer_exports.ssrRenderAttr)("id", id(row))}${(0, server_renderer_exports.ssrRenderAttr)("value", drafts[row.key])} class="input tx__input" type="text"${(0, server_renderer_exports.ssrRenderAttr)("maxlength", row.max + 20)}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", `${id(row)}-hint${failedKey.value === row.key && error.value ? ` ${id(row)}-err` : ""}`)}${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", failedKey.value === row.key && error.value ? "true" : void 0)} data-v-7fbc4336${_scopeId}>`);
										_push(`<!--]-->`);
									} else _push(`<p${(0, server_renderer_exports.ssrRenderAttr)("id", id(row))} class="tx__readonly" data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(shown(row) || "–")}</p>`);
									_push(`<p${(0, server_renderer_exports.ssrRenderAttr)("id", `${id(row)}-hint`)} class="adm-note tx__hint" data-v-7fbc4336${_scopeId}><span data-v-7fbc4336${_scopeId}>Standard: ${(0, server_renderer_exports.ssrInterpolate)(row.default === "" ? "kein Satz" : `„${row.default}“`)}</span>`);
									if (row.placeholders.length) _push(`<span data-v-7fbc4336${_scopeId}> · Platzhalter: ${(0, server_renderer_exports.ssrInterpolate)(row.placeholders.join(", "))}</span>`);
									else _push(`<!---->`);
									_push(`<span data-v-7fbc4336${_scopeId}> · ${(0, server_renderer_exports.ssrInterpolate)(length(row))} von höchstens ${(0, server_renderer_exports.ssrInterpolate)(row.max)} Zeichen</span>`);
									if (row.own !== null) _push(`<span class="adm-tag tx__own" data-v-7fbc4336${_scopeId}>Eigener Text</span>`);
									else _push(`<!---->`);
									_push(`</p>`);
									if (failedKey.value === row.key && error.value) _push(`<p${(0, server_renderer_exports.ssrRenderAttr)("id", `${id(row)}-err`)} class="adm-alert tx__err" role="alert" data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(error.value)}</p>`);
									else _push(`<!---->`);
									if (__props.can.update) _push(`<div class="tx__actions" data-v-7fbc4336${_scopeId}><button class="btn btn--primary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(busy.value !== null || !dirty(row)) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", busy.value === row.key ? "true" : void 0)} data-v-7fbc4336${_scopeId}>Speichern</button><button class="btn btn--secondary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(busy.value !== null || row.own === null) ? " disabled" : ""} data-v-7fbc4336${_scopeId}>Standard wiederherstellen</button></div>`);
									else _push(`<!---->`);
									_push(`</li>`);
								});
								_push(`<!--]--></ul>`);
							} else _push(`<!---->`);
							if (group.locked.length) {
								_push(`<section class="tx__locked"${(0, server_renderer_exports.ssrRenderAttr)("aria-labelledby", `tx-locked-${group.key}`)} data-locked data-v-7fbc4336${_scopeId}><h3${(0, server_renderer_exports.ssrRenderAttr)("id", `tx-locked-${group.key}`)} class="tx__locked-title" data-v-7fbc4336${_scopeId}>Bleibt, wie es ist</h3><!--[-->`);
								(0, server_renderer_exports.ssrRenderList)(byReason(group.locked), (item) => {
									_push(`<div class="tx__reason" data-v-7fbc4336${_scopeId}><p class="tx__why" data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(item.reason)}</p><ul class="tx__fixed" data-v-7fbc4336${_scopeId}><!--[-->`);
									(0, server_renderer_exports.ssrRenderList)(item.texts, (text) => {
										_push(`<li data-v-7fbc4336${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(text)}</li>`);
									});
									_push(`<!--]--></ul></div>`);
								});
								_push(`<!--]--></section>`);
							} else _push(`<!---->`);
							_push(`</details>`);
						});
						_push(`<!--]-->`);
					} else return [
						(0, vue_exports.createVNode)("p", { class: "adm-note tx__rule" }, " Hier stehen die festen Texte des Shops, nach Seiten geordnet: Überschriften, Sätze, Knöpfe und Hinweise. Ein leeres Feld zeigt im Shop wieder den Standardtext. Wörter in geschweiften Klammern wie {fahrzeug} oder {anzahl} setzt der Shop ein; sie müssen im Text bleiben. Was ein Gutachten erlaubt, die Antworten des RIMIFY-Checks und die Rechtstexte stehen unter jeder Seite bei „Bleibt, wie es ist“ – mit dem Grund. Sätze, die eine Seite erst beim Anzeigen aus Werten zusammensetzt, etwa mit einer Zahl, stehen noch nicht hier. Die Farbe der RIMIFY-Check-Box folgt der Antwort, nicht dem Text. "),
						(0, vue_exports.createVNode)("div", { class: "tx__search" }, [
							(0, vue_exports.createVNode)("label", {
								class: "form-field__label",
								for: "tx-search"
							}, "Texte durchsuchen"),
							(0, vue_exports.withDirectives)((0, vue_exports.createVNode)("input", {
								id: "tx-search",
								"onUpdate:modelValue": ($event) => query.value = $event,
								class: "input tx__search-input",
								type: "search",
								autocomplete: "off",
								spellcheck: "false",
								placeholder: "Ein Wort aus dem Text, etwa „Warenkorb“",
								"aria-describedby": "tx-search-hits"
							}, null, 8, ["onUpdate:modelValue"]), [[vue_exports.vModelText, query.value]]),
							(0, vue_exports.createVNode)("p", {
								id: "tx-search-hits",
								class: "adm-note tx__hits",
								role: "status"
							}, [terms.value.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(hits.value === 1 ? "1 Text gefunden" : `${hits.value} Texte gefunden`), 1)], 64)) : (0, vue_exports.createCommentVNode)("", true)])
						]),
						terms.value.length && visible.value.length === 0 ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
							key: 0,
							class: "adm-note",
							"data-no-hit": ""
						}, "Kein Text enthält „" + (0, vue_exports.toDisplayString)(query.value.trim()) + "“.", 1)) : (0, vue_exports.createCommentVNode)("", true),
						((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(visible.value, (group) => {
							return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("details", {
								key: group.key,
								class: "adm-panel tx__group",
								open: isOpen(group),
								"data-group": group.key,
								onToggle: ($event) => toggle(group, $event)
							}, [
								(0, vue_exports.createVNode)("summary", { class: "tx__summary" }, [(0, vue_exports.createVNode)("span", { class: "tx__page" }, (0, vue_exports.toDisplayString)(group.page), 1), (0, vue_exports.createVNode)("span", { class: "adm-note tx__counts" }, [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(group.texts.length === 1 ? "1 Text" : `${group.texts.length} Texte`), 1), group.locked.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [(0, vue_exports.createTextVNode)(" · " + (0, vue_exports.toDisplayString)(group.locked.length) + " bleiben, wie sie sind", 1)], 64)) : (0, vue_exports.createCommentVNode)("", true)])]),
								group.view ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("a", {
									key: 0,
									class: "link tx__see",
									href: group.view,
									target: "_blank",
									rel: "noopener"
								}, (0, vue_exports.toDisplayString)(group.page) + " im Shop ansehen", 9, ["href"])) : (0, vue_exports.createCommentVNode)("", true),
								group.texts.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("ul", {
									key: 1,
									class: "tx__list"
								}, [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(group.texts, (row) => {
									return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("li", {
										key: row.key,
										class: "tx__row",
										"data-text": row.key
									}, [
										(0, vue_exports.createVNode)("label", {
											class: "form-field__label",
											for: id(row)
										}, (0, vue_exports.toDisplayString)(row.label), 9, ["for"]),
										__props.can.update ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)(vue_exports.Fragment, { key: 0 }, [long(row) ? (0, vue_exports.withDirectives)(((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("textarea", {
											key: 0,
											id: id(row),
											"onUpdate:modelValue": ($event) => drafts[row.key] = $event,
											class: "input tx__input tx__input--long",
											rows: "3",
											maxlength: row.max + 20,
											"aria-describedby": `${id(row)}-hint${failedKey.value === row.key && error.value ? ` ${id(row)}-err` : ""}`,
											"aria-invalid": failedKey.value === row.key && error.value ? "true" : void 0,
											onKeydown: (0, vue_exports.withKeys)((0, vue_exports.withModifiers)(() => {}, ["prevent"]), ["enter"])
										}, null, 40, [
											"id",
											"onUpdate:modelValue",
											"maxlength",
											"aria-describedby",
											"aria-invalid",
											"onKeydown"
										])), [[vue_exports.vModelText, drafts[row.key]]]) : (0, vue_exports.withDirectives)(((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("input", {
											key: 1,
											id: id(row),
											"onUpdate:modelValue": ($event) => drafts[row.key] = $event,
											class: "input tx__input",
											type: "text",
											maxlength: row.max + 20,
											"aria-describedby": `${id(row)}-hint${failedKey.value === row.key && error.value ? ` ${id(row)}-err` : ""}`,
											"aria-invalid": failedKey.value === row.key && error.value ? "true" : void 0
										}, null, 8, [
											"id",
											"onUpdate:modelValue",
											"maxlength",
											"aria-describedby",
											"aria-invalid"
										])), [[vue_exports.vModelText, drafts[row.key]]])], 64)) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
											key: 1,
											id: id(row),
											class: "tx__readonly"
										}, (0, vue_exports.toDisplayString)(shown(row) || "–"), 9, ["id"])),
										(0, vue_exports.createVNode)("p", {
											id: `${id(row)}-hint`,
											class: "adm-note tx__hint"
										}, [
											(0, vue_exports.createVNode)("span", null, "Standard: " + (0, vue_exports.toDisplayString)(row.default === "" ? "kein Satz" : `„${row.default}“`), 1),
											row.placeholders.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("span", { key: 0 }, " · Platzhalter: " + (0, vue_exports.toDisplayString)(row.placeholders.join(", ")), 1)) : (0, vue_exports.createCommentVNode)("", true),
											(0, vue_exports.createVNode)("span", null, " · " + (0, vue_exports.toDisplayString)(length(row)) + " von höchstens " + (0, vue_exports.toDisplayString)(row.max) + " Zeichen", 1),
											row.own !== null ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("span", {
												key: 1,
												class: "adm-tag tx__own"
											}, "Eigener Text")) : (0, vue_exports.createCommentVNode)("", true)
										], 8, ["id"]),
										failedKey.value === row.key && error.value ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
											key: 2,
											id: `${id(row)}-err`,
											class: "adm-alert tx__err",
											role: "alert"
										}, (0, vue_exports.toDisplayString)(error.value), 9, ["id"])) : (0, vue_exports.createCommentVNode)("", true),
										__props.can.update ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("div", {
											key: 3,
											class: "tx__actions"
										}, [(0, vue_exports.createVNode)("button", {
											class: "btn btn--primary",
											type: "button",
											disabled: busy.value !== null || !dirty(row),
											"aria-busy": busy.value === row.key ? "true" : void 0,
											onClick: ($event) => save(row)
										}, "Speichern", 8, [
											"disabled",
											"aria-busy",
											"onClick"
										]), (0, vue_exports.createVNode)("button", {
											class: "btn btn--secondary",
											type: "button",
											disabled: busy.value !== null || row.own === null,
											onClick: ($event) => restore(row)
										}, "Standard wiederherstellen", 8, ["disabled", "onClick"])])) : (0, vue_exports.createCommentVNode)("", true)
									], 8, ["data-text"]);
								}), 128))])) : (0, vue_exports.createCommentVNode)("", true),
								group.locked.length ? ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("section", {
									key: 2,
									class: "tx__locked",
									"aria-labelledby": `tx-locked-${group.key}`,
									"data-locked": ""
								}, [(0, vue_exports.createVNode)("h3", {
									id: `tx-locked-${group.key}`,
									class: "tx__locked-title"
								}, "Bleibt, wie es ist", 8, ["id"]), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(byReason(group.locked), (item) => {
									return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("div", {
										key: item.reason,
										class: "tx__reason"
									}, [(0, vue_exports.createVNode)("p", { class: "tx__why" }, (0, vue_exports.toDisplayString)(item.reason), 1), (0, vue_exports.createVNode)("ul", { class: "tx__fixed" }, [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(item.texts, (text) => {
										return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("li", { key: text }, (0, vue_exports.toDisplayString)(text), 1);
									}), 128))])]);
								}), 128))], 8, ["aria-labelledby"])) : (0, vue_exports.createCommentVNode)("", true)
							], 40, [
								"open",
								"data-group",
								"onToggle"
							]);
						}), 128))
					];
				}),
				_: 1
			}, _parent));
		};
	}
});
//#endregion
//#region resources/js/Pages/Admin/Texte/Index.vue
var _sfc_setup = Index_vue_vue_type_script_setup_true_lang_default.setup;
Index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Admin/Texte/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-7fbc4336"]]);
//#endregion
export { Index_default as default };
