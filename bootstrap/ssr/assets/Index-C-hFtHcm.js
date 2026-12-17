import { n as AdminLayout_default, t as AdminPage_default } from "./AdminPage-CAbJIqJE.js";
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
		* Inhalte › Texte (the client's lists: Storefront 2.1 items 12 and 17; D-528): the shop's standard texts, grouped by the page they
		* stand on — the RIMIFY-Check's four answers first. Each text shows its default; a save is live at once, an emptied text and
		* „Standard wiederherstellen“ put the default back. The server checks every wording and refuses a save without the rights.
		*/
		const props = __props;
		const page = usePage();
		const count = (0, vue_exports.computed)(() => props.groups.reduce((sum, group) => sum + group.texts.length, 0));
		const context = (0, vue_exports.computed)(() => `${count.value} ${count.value === 1 ? "Text" : "Texte"} · jede Änderung gilt sofort`);
		const drafts = (0, vue_exports.reactive)(Object.fromEntries(props.groups.flatMap((g) => g.texts.map((t) => [t.key, t.own ?? t.default]))));
		const busy = (0, vue_exports.ref)(null);
		const failedKey = (0, vue_exports.ref)(null);
		const shown = (row) => row.own ?? row.default;
		const dirty = (row) => drafts[row.key].trim() !== shown(row).trim();
		const length = (row) => [...drafts[row.key].trim()].length;
		const error = (0, vue_exports.computed)(() => {
			return page.props.errors?.value ?? null;
		});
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
		const id = (row) => `tx-${row.key.replace(/\./g, "-")}`;
		return (_ctx, _push, _parent, _attrs) => {
			_push((0, server_renderer_exports.ssrRenderComponent)(AdminPage_default, (0, vue_exports.mergeProps)({
				title: "Texte",
				context: context.value
			}, _attrs), {
				default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
					if (_push) {
						_push(`<p class="adm-note tx__rule" data-v-554cb687${_scopeId}> Ein leeres Feld zeigt im Shop wieder den Standardtext. {fahrzeug} wird im Shop zum gewählten Fahrzeug, zum Beispiel „BMW 330CI (HSN 0005 · TSN 683)“; der Titel des RIMIFY-Checks muss es enthalten. Die Farbe der Box folgt der Antwort, nicht dem Text: Grün bei „Freigegeben“, bei „Mit Auflagen“ die Farbe der Codes, Grau bei „Noch nicht bestätigt“, Rot bei „Nicht freigegeben“. </p><!--[-->`);
						(0, server_renderer_exports.ssrRenderList)(__props.groups, (group) => {
							_push(`<section class="adm-panel tx__group"${(0, server_renderer_exports.ssrRenderAttr)("aria-labelledby", `tx-${group.page}`)} data-v-554cb687${_scopeId}><h2${(0, server_renderer_exports.ssrRenderAttr)("id", `tx-${group.page}`)} class="adm-form__heading" data-v-554cb687${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(group.page)}</h2><ul class="tx__list" data-v-554cb687${_scopeId}><!--[-->`);
							(0, server_renderer_exports.ssrRenderList)(group.texts, (row) => {
								_push(`<li class="tx__row"${(0, server_renderer_exports.ssrRenderAttr)("data-text", row.key)} data-v-554cb687${_scopeId}><label class="form-field__label"${(0, server_renderer_exports.ssrRenderAttr)("for", id(row))} data-v-554cb687${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(row.label)}</label>`);
								if (__props.can.update) _push(`<input${(0, server_renderer_exports.ssrRenderAttr)("id", id(row))}${(0, server_renderer_exports.ssrRenderAttr)("value", drafts[row.key])} class="input tx__input" type="text"${(0, server_renderer_exports.ssrRenderAttr)("maxlength", row.max + 20)}${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", `${id(row)}-hint${failedKey.value === row.key && error.value ? ` ${id(row)}-err` : ""}`)}${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", failedKey.value === row.key && error.value ? "true" : void 0)} data-v-554cb687${_scopeId}>`);
								else _push(`<p${(0, server_renderer_exports.ssrRenderAttr)("id", id(row))} class="tx__readonly" data-v-554cb687${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(shown(row) || "–")}</p>`);
								_push(`<p${(0, server_renderer_exports.ssrRenderAttr)("id", `${id(row)}-hint`)} class="adm-note tx__hint" data-v-554cb687${_scopeId}><span data-v-554cb687${_scopeId}>Standard: ${(0, server_renderer_exports.ssrInterpolate)(row.default === "" ? "kein Satz" : `„${row.default}“`)}</span>`);
								if (row.placeholders.length) _push(`<span data-v-554cb687${_scopeId}> · Platzhalter: ${(0, server_renderer_exports.ssrInterpolate)(row.placeholders.join(", "))}</span>`);
								else _push(`<!---->`);
								_push(`<span data-v-554cb687${_scopeId}> · ${(0, server_renderer_exports.ssrInterpolate)(length(row))} von höchstens ${(0, server_renderer_exports.ssrInterpolate)(row.max)} Zeichen</span>`);
								if (row.own !== null) _push(`<span class="adm-tag tx__own" data-v-554cb687${_scopeId}>Eigener Text</span>`);
								else _push(`<!---->`);
								_push(`</p>`);
								if (failedKey.value === row.key && error.value) _push(`<p${(0, server_renderer_exports.ssrRenderAttr)("id", `${id(row)}-err`)} class="adm-alert tx__err" role="alert" data-v-554cb687${_scopeId}>${(0, server_renderer_exports.ssrInterpolate)(error.value)}</p>`);
								else _push(`<!---->`);
								if (__props.can.update) _push(`<div class="tx__actions" data-v-554cb687${_scopeId}><button class="btn btn--primary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(busy.value !== null || !dirty(row)) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", busy.value === row.key ? "true" : void 0)} data-v-554cb687${_scopeId}>Speichern</button><button class="btn btn--secondary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)(busy.value !== null || row.own === null) ? " disabled" : ""} data-v-554cb687${_scopeId}>Standard wiederherstellen</button><a class="link tx__see" href="/felgen" target="_blank" rel="noopener" data-v-554cb687${_scopeId}>Auf der Seite ansehen</a></div>`);
								else _push(`<!---->`);
								_push(`</li>`);
							});
							_push(`<!--]--></ul></section>`);
						});
						_push(`<!--]-->`);
					} else return [(0, vue_exports.createVNode)("p", { class: "adm-note tx__rule" }, " Ein leeres Feld zeigt im Shop wieder den Standardtext. {fahrzeug} wird im Shop zum gewählten Fahrzeug, zum Beispiel „BMW 330CI (HSN 0005 · TSN 683)“; der Titel des RIMIFY-Checks muss es enthalten. Die Farbe der Box folgt der Antwort, nicht dem Text: Grün bei „Freigegeben“, bei „Mit Auflagen“ die Farbe der Codes, Grau bei „Noch nicht bestätigt“, Rot bei „Nicht freigegeben“. "), ((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(__props.groups, (group) => {
						return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("section", {
							key: group.page,
							class: "adm-panel tx__group",
							"aria-labelledby": `tx-${group.page}`
						}, [(0, vue_exports.createVNode)("h2", {
							id: `tx-${group.page}`,
							class: "adm-form__heading"
						}, (0, vue_exports.toDisplayString)(group.page), 9, ["id"]), (0, vue_exports.createVNode)("ul", { class: "tx__list" }, [((0, vue_exports.openBlock)(true), (0, vue_exports.createBlock)(vue_exports.Fragment, null, (0, vue_exports.renderList)(group.texts, (row) => {
							return (0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("li", {
								key: row.key,
								class: "tx__row",
								"data-text": row.key
							}, [
								(0, vue_exports.createVNode)("label", {
									class: "form-field__label",
									for: id(row)
								}, (0, vue_exports.toDisplayString)(row.label), 9, ["for"]),
								__props.can.update ? (0, vue_exports.withDirectives)(((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("input", {
									key: 0,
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
								])), [[vue_exports.vModelText, drafts[row.key]]]) : ((0, vue_exports.openBlock)(), (0, vue_exports.createBlock)("p", {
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
								}, [
									(0, vue_exports.createVNode)("button", {
										class: "btn btn--primary",
										type: "button",
										disabled: busy.value !== null || !dirty(row),
										"aria-busy": busy.value === row.key ? "true" : void 0,
										onClick: ($event) => save(row)
									}, "Speichern", 8, [
										"disabled",
										"aria-busy",
										"onClick"
									]),
									(0, vue_exports.createVNode)("button", {
										class: "btn btn--secondary",
										type: "button",
										disabled: busy.value !== null || row.own === null,
										onClick: ($event) => restore(row)
									}, "Standard wiederherstellen", 8, ["disabled", "onClick"]),
									(0, vue_exports.createVNode)("a", {
										class: "link tx__see",
										href: "/felgen",
										target: "_blank",
										rel: "noopener"
									}, "Auf der Seite ansehen")
								])) : (0, vue_exports.createCommentVNode)("", true)
							], 8, ["data-text"]);
						}), 128))])], 8, ["aria-labelledby"]);
					}), 128))];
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
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-554cb687"]]);
//#endregion
export { Index_default as default };
