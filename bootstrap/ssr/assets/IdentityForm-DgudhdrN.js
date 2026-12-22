import { r as __exportAll } from "./rolldown-runtime-Dr7-SnC6.js";
import { a as link_default, d as vue_exports, o as useForm } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { n as decimal } from "./format-6R0uUMt3.js";
import "./useDirtyForm-CUSvyfaU.js";
import "./focusRefused-CpIslrZ7.js";
//#region resources/js/Pages/Admin/Fahrzeuge/IdentityForm.vue?vue&type=script&setup=true&lang.ts
var IdentityForm_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "IdentityForm",
	__ssrInlineRender: true,
	props: {
		vehicleId: {},
		values: {},
		bodyForms: {},
		drives: {},
		stamp: {},
		kind: {},
		locked: { type: Boolean }
	},
	emits: ["done", "cancel"],
	setup(__props, { emit: __emit }) {
		/**
		* „Angaben korrigieren“ on a car a person added, while no released Gutachten and no order rests on it (the admin audit's
		* F-17, B3, D-537). A car typed by hand: the papers' own details, each under the number it stands under in the
		* Zulassungsbescheinigung, as „Neues Fahrzeug“ asks for them. A car typed from a Gutachten: what the document names and
		* the page, as „Fahrzeug aus diesem Gutachten anlegen“ asks for them — never key numbers, which no Gutachten prints.
		* The axle loads and the top speed have their own form on the page. A save made from a page opened before another
		* change is refused (EditStamp), and what was typed stays.
		*/
		const props = __props;
		const fromDocument = (0, vue_exports.computed)(() => props.kind === "gutachten");
		const fromList = (0, vue_exports.computed)(() => props.kind === "liste" || props.kind === "entwicklung");
		const form = useForm({
			make: props.values.make ?? "",
			model: props.values.model ?? "",
			variant: props.values.variant ?? "",
			type_designation: props.values.type_designation ?? "",
			hsn: props.values.hsn ?? "",
			tsn: props.values.tsn ?? "",
			eg_number: props.values.eg_number ?? "",
			power_kw: props.values.power_kw ?? "",
			build_from: props.values.build_from ?? "",
			build_to: props.values.build_to ?? "",
			body_form: props.values.body_form ?? "",
			drive_axle: props.values.drive_axle ?? "",
			source_page: props.values.source_page ?? "",
			reason: ""
		});
		const errors = (0, vue_exports.computed)(() => form.errors);
		const impact = (0, vue_exports.ref)(null);
		const asking = (0, vue_exports.ref)(false);
		const askFailed = (0, vue_exports.ref)(false);
		const impactLine = (0, vue_exports.computed)(() => {
			const n = impact.value?.answers ?? 0;
			return n === 0 ? "Diese Änderung ändert keine Antwort im Shop." : n === 1 ? "Diese Änderung ändert 1 Antwort im Shop." : `Diese Änderung ändert ${decimal(n, 0)} Antworten im Shop.`;
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<form${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({
				class: "adm-form fk-form",
				novalidate: ""
			}, _attrs))} data-v-e24bc7c2>`);
			if (errors.value._stamp) _push(`<p class="adm-alert" role="alert" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value._stamp)}</p>`);
			else _push(`<!---->`);
			if (errors.value._vehicle) _push(`<p class="adm-alert" role="alert" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value._vehicle)}</p>`);
			else _push(`<!---->`);
			_push(`<div class="fk-grid" data-v-e24bc7c2><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-make" data-v-e24bc7c2>Hersteller <span class="fk-field" data-v-e24bc7c2>(Feld D.1)</span></label><input id="fk-make"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).make)} class="input" type="text" maxlength="60"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.make ? "true" : void 0)} aria-describedby="fk-make-err" data-v-e24bc7c2><p id="fk-make-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.make)}</p></div><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-model" data-v-e24bc7c2>Handelsbezeichnung <span class="fk-field" data-v-e24bc7c2>(Feld D.3)</span></label><input id="fk-model"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).model)} class="input" type="text" maxlength="80"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.model ? "true" : void 0)} aria-describedby="fk-model-err" data-v-e24bc7c2><p id="fk-model-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.model)}</p></div><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-variant" data-v-e24bc7c2>Variante`);
			if (fromDocument.value) _push(`<span class="fk-optional" data-v-e24bc7c2> (optional)</span>`);
			else _push(`<!---->`);
			_push(`</label><input id="fk-variant"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).variant)} class="input" type="text" maxlength="80"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.variant ? "true" : void 0)} aria-describedby="fk-variant-err" data-v-e24bc7c2><p id="fk-variant-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.variant)}</p></div><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-type" data-v-e24bc7c2>Fahrzeugtyp <span class="fk-field" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(fromDocument.value ? "(wie im Gutachten)" : "(Feld D.2, optional)")}</span></label><input id="fk-type"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).type_designation)} class="input fk-mid" type="text" maxlength="32" spellcheck="false"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.type_designation ? "true" : void 0)} aria-describedby="fk-type-err" data-v-e24bc7c2><p id="fk-type-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.type_designation)}</p></div>`);
			if (!fromDocument.value) _push(`<div class="fk-pair" data-v-e24bc7c2><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-hsn" data-v-e24bc7c2>HSN <span class="fk-field" data-v-e24bc7c2>(Feld 2.1)</span></label><input id="fk-hsn"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).hsn)} class="input input--code" type="text" inputmode="numeric" spellcheck="false" autocomplete="off"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.hsn ? "true" : void 0)} aria-describedby="fk-hsn-err" data-v-e24bc7c2><p id="fk-hsn-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.hsn)}</p></div><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-tsn" data-v-e24bc7c2>TSN <span class="fk-field" data-v-e24bc7c2>(Feld 2.2)</span></label><input id="fk-tsn"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).tsn)} class="input input--code" type="text" spellcheck="false" autocomplete="off" autocapitalize="characters"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.tsn ? "true" : void 0)} aria-describedby="fk-tsn-help fk-tsn-err" data-v-e24bc7c2><p id="fk-tsn-help" class="form-field__help" data-v-e24bc7c2>Die ersten drei Zeichen aus Feld 2.2.</p><p id="fk-tsn-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.tsn)}</p></div></div>`);
			else _push(`<!---->`);
			_push(`<div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-eg" data-v-e24bc7c2>EG-Typgenehmigungsnummer <span class="fk-field" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(fromDocument.value ? "(wie im Gutachten, mit Erweiterung)" : "(Feld K)")}</span></label><input id="fk-eg"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).eg_number)} class="input num" type="text" maxlength="64" spellcheck="false" autocomplete="off"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.eg_number ? "true" : void 0)} aria-describedby="fk-eg-err" data-v-e24bc7c2><p id="fk-eg-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.eg_number)}</p></div>`);
			if (!fromDocument.value) _push(`<div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-kw" data-v-e24bc7c2>Leistung in kW <span class="fk-field" data-v-e24bc7c2>(Feld P.2${(0, server_renderer_exports.ssrInterpolate)(fromList.value ? ", optional" : "")})</span></label><input id="fk-kw"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).power_kw)} class="input fk-short num" type="text" inputmode="numeric" maxlength="4" autocomplete="off"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.power_kw ? "true" : void 0)} aria-describedby="fk-kw-help fk-kw-err" data-v-e24bc7c2><p id="fk-kw-help" class="form-field__help" data-v-e24bc7c2>Die erste Zahl in Feld P.2.</p><p id="fk-kw-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.power_kw)}</p></div>`);
			else _push(`<!---->`);
			if (!fromDocument.value) {
				_push(`<div class="fk-window" data-v-e24bc7c2><div class="fk-pair" data-v-e24bc7c2><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-from" data-v-e24bc7c2>Gebaut ab</label><input id="fk-from"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).build_from)} class="input num" type="text" inputmode="decimal" maxlength="7" autocomplete="off"${(0, server_renderer_exports.ssrRenderAttr)("placeholder", fromList.value ? "MM.JJJJ oder JJJJ" : "MM.JJJJ")}${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.build_from ? "true" : void 0)} aria-describedby="fk-window-help fk-from-err" data-v-e24bc7c2><p id="fk-from-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.build_from)}</p></div><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-to" data-v-e24bc7c2>Gebaut bis <span class="fk-optional" data-v-e24bc7c2>(optional)</span></label><input id="fk-to"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).build_to)} class="input num" type="text" inputmode="decimal" maxlength="7" autocomplete="off"${(0, server_renderer_exports.ssrRenderAttr)("placeholder", fromList.value ? "MM.JJJJ oder JJJJ" : "MM.JJJJ")}${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.build_to ? "true" : void 0)} aria-describedby="fk-window-help fk-to-err" data-v-e24bc7c2><p id="fk-to-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.build_to)}</p></div></div><p id="fk-window-help" class="form-field__help" data-v-e24bc7c2>Monat und Jahr, von wann bis wann das Fahrzeug in dieser Variante gebaut wird – nicht die Erstzulassung aus Feld B. `);
				if (fromList.value) _push(`<!--[-->Ist der Monat nicht bekannt, nur das Jahr. <!--]-->`);
				else _push(`<!---->`);
				_push(`„Gebaut bis“ bleibt leer, wenn es noch gebaut wird.</p></div>`);
			} else _push(`<!---->`);
			_push(`<div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-body" data-v-e24bc7c2>Karosserie <span class="fk-optional" data-v-e24bc7c2>(optional)</span></label><select id="fk-body" class="input fk-mid"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.body_form ? "true" : void 0)} aria-describedby="fk-body-err" data-v-e24bc7c2><option value="" data-v-e24bc7c2${(0, server_renderer_exports.ssrIncludeBooleanAttr)(Array.isArray((0, vue_exports.unref)(form).body_form) ? (0, server_renderer_exports.ssrLooseContain)((0, vue_exports.unref)(form).body_form, "") : (0, server_renderer_exports.ssrLooseEqual)((0, vue_exports.unref)(form).body_form, "")) ? " selected" : ""}>Nicht angegeben</option><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(__props.bodyForms, (body) => {
				_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", body)} data-v-e24bc7c2${(0, server_renderer_exports.ssrIncludeBooleanAttr)(Array.isArray((0, vue_exports.unref)(form).body_form) ? (0, server_renderer_exports.ssrLooseContain)((0, vue_exports.unref)(form).body_form, body) : (0, server_renderer_exports.ssrLooseEqual)((0, vue_exports.unref)(form).body_form, body)) ? " selected" : ""}>${(0, server_renderer_exports.ssrInterpolate)(body)}</option>`);
			});
			_push(`<!--]--></select><p id="fk-body-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.body_form)}</p></div><div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-drive" data-v-e24bc7c2>Antrieb <span class="fk-optional" data-v-e24bc7c2>(optional)</span></label><select id="fk-drive" class="input fk-mid"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.drive_axle ? "true" : void 0)} aria-describedby="fk-drive-err" data-v-e24bc7c2><option value="" data-v-e24bc7c2${(0, server_renderer_exports.ssrIncludeBooleanAttr)(Array.isArray((0, vue_exports.unref)(form).drive_axle) ? (0, server_renderer_exports.ssrLooseContain)((0, vue_exports.unref)(form).drive_axle, "") : (0, server_renderer_exports.ssrLooseEqual)((0, vue_exports.unref)(form).drive_axle, "")) ? " selected" : ""}>Nicht angegeben</option><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(__props.drives, (drive) => {
				_push(`<option${(0, server_renderer_exports.ssrRenderAttr)("value", drive)} data-v-e24bc7c2${(0, server_renderer_exports.ssrIncludeBooleanAttr)(Array.isArray((0, vue_exports.unref)(form).drive_axle) ? (0, server_renderer_exports.ssrLooseContain)((0, vue_exports.unref)(form).drive_axle, drive) : (0, server_renderer_exports.ssrLooseEqual)((0, vue_exports.unref)(form).drive_axle, drive)) ? " selected" : ""}>${(0, server_renderer_exports.ssrInterpolate)(drive)}</option>`);
			});
			_push(`<!--]--></select><p id="fk-drive-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.drive_axle)}</p></div>`);
			if (fromDocument.value) _push(`<div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-page" data-v-e24bc7c2>Seite im Gutachten</label><input id="fk-page"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).source_page)} class="input fk-short num" type="text" inputmode="numeric" maxlength="4" autocomplete="off"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.source_page ? "true" : void 0)} aria-describedby="fk-page-err" data-v-e24bc7c2><p id="fk-page-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.source_page)}</p></div>`);
			else _push(`<!---->`);
			_push(`</div>`);
			if (impact.value) {
				_push(`<div class="fk-impact" role="group" aria-labelledby="fk-impact-h" data-correction-impact data-v-e24bc7c2><p id="fk-impact-h" class="fk-impact__lead" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(impactLine.value)}</p>`);
				if (impact.value.documents.length) {
					_push(`<p class="fk-impact__docs" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(impact.value.documents.length === 1 ? "Das Fahrzeug steht im Gutachten" : "Das Fahrzeug steht in den Gutachten")} <!--[-->`);
					(0, server_renderer_exports.ssrRenderList)(impact.value.documents, (document, i) => {
						_push(`<!--[-->`);
						if (i > 0) _push(`<!--[-->, <!--]-->`);
						else _push(`<!---->`);
						_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
							href: document.href,
							class: "fs-link"
						}, {
							default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
								if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(document.label)}`);
								else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(document.label), 1)];
							}),
							_: 2
						}, _parent));
						_push(`<!--]-->`);
					});
					_push(`<!--]-->. </p>`);
				} else _push(`<!---->`);
				if (impact.value.orders > 0) _push(`<p class="fk-impact__docs" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(impact.value.orders === 1 ? "Es steht in einer Bestellung" : `Es steht in ${(0, vue_exports.unref)(decimal)(impact.value.orders, 0)} Bestellungen`)}. Bestellungen behalten die Angaben vom Kauf. </p>`);
				else _push(`<!---->`);
				_push(`<div class="form-field" data-v-e24bc7c2><label class="form-field__label" for="fk-reason" data-v-e24bc7c2>Warum korrigierst du die Angaben? <span class="fk-field" data-v-e24bc7c2>(kommt ins Protokoll)</span></label><textarea id="fk-reason" class="input fk-reason" rows="2" maxlength="500"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", errors.value.reason ? "true" : void 0)} aria-describedby="fk-reason-err" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).reason)}</textarea><p id="fk-reason-err" class="form-field__error" data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(errors.value.reason)}</p></div></div>`);
			} else _push(`<!---->`);
			if (askFailed.value) _push(`<p class="adm-alert" role="alert" data-v-e24bc7c2>Was die Änderung im Shop ändert, ließ sich gerade nicht prüfen. Versuch es bitte noch einmal.</p>`);
			else _push(`<!---->`);
			_push(`<div class="fk-actions" data-v-e24bc7c2><button class="btn btn--primary" type="submit"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(form).processing || asking.value || !(0, vue_exports.unref)(form).isDirty) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", (0, vue_exports.unref)(form).processing || asking.value ? "true" : void 0)} data-v-e24bc7c2>${(0, server_renderer_exports.ssrInterpolate)(__props.locked && !impact.value ? "Weiter: Auswirkung prüfen" : "Korrektur speichern")}</button>`);
			if (impact.value) _push(`<button class="btn btn--secondary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(form).processing) ? " disabled" : ""} data-v-e24bc7c2>Zurück zu den Angaben</button>`);
			else _push(`<!---->`);
			_push(`<button class="btn btn--secondary" type="button"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(form).processing) ? " disabled" : ""} data-v-e24bc7c2>Abbrechen</button></div></form>`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Admin/Fahrzeuge/IdentityForm.vue
var IdentityForm_exports = /* @__PURE__ */ __exportAll({ default: () => IdentityForm_default });
var _sfc_setup = IdentityForm_vue_vue_type_script_setup_true_lang_default.setup;
IdentityForm_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Admin/Fahrzeuge/IdentityForm.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var IdentityForm_default = /*#__PURE__*/ _plugin_vue_export_helper_default(IdentityForm_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-e24bc7c2"]]);
//#endregion
export { IdentityForm_exports as n, IdentityForm_default as t };
