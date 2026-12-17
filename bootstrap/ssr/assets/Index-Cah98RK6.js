import { C as useShared } from "./useShopFeedback-B6YnJmjk.js";
import { a as link_default, d as vue_exports, i as head_default, o as useForm } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as Icon_default } from "./Icon-D4PPT3t7.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as AppLayout_default } from "./AppLayout-BjVppT0C.js";
//#region resources/texts/shop/kontakt.json
var kontakt_default = {
	"kontakt.betreff": "Betreff",
	"kontakt.bitte-dieses-feld-leer-lassen": "Bitte dieses Feld leer lassen",
	"kontakt.dein-name": "Dein Name",
	"kontakt.deine-e-mail-adresse": "Deine E-Mail-Adresse",
	"kontakt.deine-nachricht": "Deine Nachricht",
	"kontakt.die-nachricht-ist-nicht-bei": "Die Nachricht ist nicht bei uns angekommen – die Verbindung ist gerade weg. Dein Text bleibt hier stehen; schick ihn gleich noch einmal.",
	"kontakt.du-bekommst-eine-kopie-an": "Du bekommst eine Kopie an deine E-Mail-Adresse.",
	"kontakt.eine-kopie-deiner-nachricht-ist": "Eine Kopie deiner Nachricht ist schon in deinem Postfach.",
	"kontakt.kontakt": "Kontakt",
	"kontakt.lieber-direkt": "Lieber direkt?",
	"kontakt.mein-fahrzeug-mitschicken": "Mein Fahrzeug mitschicken:",
	"kontakt.nachricht-senden": "Nachricht senden",
	"kontakt.noch-eine-nachricht-schreiben": "Noch eine Nachricht schreiben",
	"kontakt.telefon": "Telefon",
	"kontakt.whatsapp": "WhatsApp",
	"kontakt.z-b-frage-zu-einer": "z. B. Frage zu einer Felge",
	"kontakt.zum-kopieren-in-dein-eigenes": "Zum Kopieren in dein eigenes E-Mail-Programm"
};
//#endregion
//#region resources/js/Pages/Kontakt/Index.vue?vue&type=script&setup=true&lang.ts
var DRAFT_KEY = "rmf-kontakt-entwurf";
var Index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		contact: {},
		prefill: {},
		ticket: {},
		copyTo: {}
	},
	setup(__props) {
		/**
		* Kontakt: the contact form (the client's #12, D-123).
		*
		* Name, e-mail, subject and message go to `POST /kontakt` (ContactRequest, ContactMessagePolicy): the message is kept
		* for the team (Verkauf › Nachrichten), mailed to the shop with the sender as reply-to; a copy goes only to a signed-in customer's own address (D-218).
		* Every e-mail button in the shop leads here (#26), with a subject where the page knows one and the path it came from.
		*
		* The chosen car is offered as a ticked box — the first thing we would ask is which car the question is about — and
		* the server names it from the visitor's own cookie, never from the form. `rmf_leer` is the honeypot: a field nobody
		* sees, so a filled one is a script; `ticket` is the time the server handed the form out, and a message back sooner
		* than a person writes one is refused with a sentence under the button (ContactRequest). A draft survives a failed send
		* (a limit, an expired page) in this tab's own storage, so the visitor never finds the form cleared (R-09).
		*
		* Every contact detail renders from `config('rimify.contact')` (D-023). No reply-time promise: the client gave service
		* hours, not a response time.
		*/
		const tx = useShopText(kontakt_default);
		const props = __props;
		const shared = useShared();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle ?? null);
		const vehicleLine = (0, vue_exports.computed)(() => vehicle.value === null ? null : `${vehicle.value.label} (${vehicle.value.approval ?? vehicle.value.keyNumbers})`);
		const form = useForm({
			name: "",
			email: props.copyTo ?? "",
			subject: props.prefill?.subject ?? "",
			message: "",
			withVehicle: true,
			from: props.prefill?.from ?? null,
			rmf_leer: "",
			ticket: props.ticket ?? ""
		});
		const copyByMail = (0, vue_exports.computed)(() => {
			const confirmed = props.copyTo?.trim().toLowerCase() ?? "";
			return shared.value.notifyByMail === true && confirmed !== "" && form.email.trim().toLowerCase() === confirmed;
		});
		const sent = (0, vue_exports.ref)(false);
		(0, vue_exports.useTemplateRef)("done");
		const delivery = (0, vue_exports.ref)({
			mailed: false,
			copied: false
		});
		function readDraft() {
			try {
				const raw = window.sessionStorage.getItem(DRAFT_KEY);
				return raw === null ? null : JSON.parse(raw);
			} catch {
				return null;
			}
		}
		function writeDraft() {
			try {
				window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({
					name: form.name,
					email: form.email,
					subject: form.subject,
					message: form.message
				}));
			} catch {}
		}
		(0, vue_exports.onMounted)(() => {
			const draft = readDraft();
			if (draft === null) return;
			form.name = typeof draft.name === "string" ? draft.name : form.name;
			form.email = typeof draft.email === "string" && draft.email.trim() !== "" ? draft.email : form.email;
			form.message = typeof draft.message === "string" ? draft.message : form.message;
			if (form.message.trim() !== "" && typeof draft.subject === "string" && draft.subject.trim() !== "") form.subject = draft.subject;
			else if (!props.prefill?.subject && typeof draft.subject === "string") form.subject = draft.subject;
		});
		(0, vue_exports.watch)(() => [
			form.name,
			form.email,
			form.subject,
			form.message
		], writeDraft);
		const offline = (0, vue_exports.ref)(false);
		const telHref = (0, vue_exports.computed)(() => `tel:${(props.contact.phoneIntl ?? props.contact.phone ?? "").replace(/\s/g, "")}`);
		const waHref = (0, vue_exports.computed)(() => `https://wa.me/${(props.contact.whatsapp ?? "").replace(/[^0-9]/g, "")}`);
		const backHref = (0, vue_exports.computed)(() => props.prefill?.from ?? "/");
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: (0, vue_exports.unref)(tx)("kontakt.kontakt") }, null, _parent));
			_push(`<section class="section--tight" data-v-175e29c0><div class="container grid kon" data-v-175e29c0><header class="kon__head" data-v-175e29c0><h1 class="h1" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.kontakt"))}</h1><p class="body-l muted prose kon__lead" data-v-175e29c0>Fragen zu einer Felge, zu einer Bestellung oder zu einem Gutachten? Schreib uns.</p></header><div class="kon__main" data-v-175e29c0>`);
			if (sent.value) {
				_push(`<div class="kon__done" role="status" tabindex="-1" data-v-175e29c0><h2 class="h3 kon__done-title" data-v-175e29c0>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "check",
					size: 24,
					class: "kon__done-mark"
				}, null, _parent));
				_push(`<span data-v-175e29c0>Danke${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).name ? `, ${(0, vue_exports.unref)(form).name}` : "")} – ${(0, server_renderer_exports.ssrInterpolate)(delivery.value.mailed ? "deine Nachricht ist angekommen." : "deine Nachricht ist bei uns gespeichert.")}</span></h2><p class="body muted kon__done-text" data-v-175e29c0> Wir antworten dir an <strong class="kon__email" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).email)}</strong>.`);
				if (delivery.value.copied) _push(`<!--[-->${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("kontakt.eine-kopie-deiner-nachricht-ist"))}<!--]-->`);
				else _push(`<!---->`);
				_push(`</p><div class="kon__done-go" data-v-175e29c0>`);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					class: "btn btn--primary",
					href: backHref.value
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(__props.prefill?.from ? "Zurück zur vorherigen Seite" : "Zur Startseite")}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(__props.prefill?.from ? "Zurück zur vorherigen Seite" : "Zur Startseite"), 1)];
					}),
					_: 1
				}, _parent));
				_push(`<button class="btn btn--secondary" type="button" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.noch-eine-nachricht-schreiben"))}</button></div></div>`);
			} else {
				_push(`<form class="kon__form" novalidate data-v-175e29c0><div class="kon__pair" data-v-175e29c0><div class="form-field" data-v-175e29c0><label class="form-field__label" for="kon-name" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.dein-name"))}</label><input id="kon-name"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).name)} class="input" type="text" autocomplete="name" maxlength="120" aria-describedby="kon-name-err"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(form).errors.name ? "true" : void 0)} data-v-175e29c0><p id="kon-name-err" class="form-field__error" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.name ?? "")}</p></div><div class="form-field" data-v-175e29c0><label class="form-field__label" for="kon-email" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.deine-e-mail-adresse"))}</label><input id="kon-email"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).email)} class="input" type="email" inputmode="email" autocomplete="email" maxlength="190" aria-describedby="kon-email-err"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(form).errors.email ? "true" : void 0)} data-v-175e29c0><p id="kon-email-err" class="form-field__error" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.email ?? "")}</p></div></div><div class="form-field" data-v-175e29c0><label class="form-field__label" for="kon-subject" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.betreff"))}</label><input id="kon-subject"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).subject)} class="input" type="text" maxlength="150"${(0, server_renderer_exports.ssrRenderAttr)("placeholder", (0, vue_exports.unref)(tx)("kontakt.z-b-frage-zu-einer"))} aria-describedby="kon-subject-err"${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(form).errors.subject ? "true" : void 0)} data-v-175e29c0><p id="kon-subject-err" class="form-field__error" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.subject ?? "")}</p></div><div class="form-field" data-v-175e29c0><label class="form-field__label" for="kon-message" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.deine-nachricht"))}</label><textarea id="kon-message" class="input kon__area" rows="7" maxlength="5000"${(0, server_renderer_exports.ssrRenderAttr)("aria-describedby", vehicle.value ? "kon-message-err" : "kon-message-help kon-message-err")}${(0, server_renderer_exports.ssrRenderAttr)("aria-invalid", (0, vue_exports.unref)(form).errors.message ? "true" : void 0)} data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).message)}</textarea>`);
				if (!vehicle.value) _push(`<p id="kon-message-help" class="form-field__help" data-v-175e29c0>Geht es darum, ob eine Felge an dein Auto darf? Dann nenn uns gern HSN, TSN und Modell – sie stehen in deiner Zulassungsbescheinigung Teil I, Felder 2.1 und 2.2.</p>`);
				else _push(`<!---->`);
				_push(`<p id="kon-message-err" class="form-field__error" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.message ?? "")}</p></div>`);
				if (vehicleLine.value) _push(`<label class="check kon__vehicle" data-v-175e29c0><input${(0, server_renderer_exports.ssrIncludeBooleanAttr)(Array.isArray((0, vue_exports.unref)(form).withVehicle) ? (0, server_renderer_exports.ssrLooseContain)((0, vue_exports.unref)(form).withVehicle, null) : (0, vue_exports.unref)(form).withVehicle) ? " checked" : ""} type="checkbox" data-v-175e29c0><span data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.mein-fahrzeug-mitschicken"))} <strong data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)(vehicleLine.value)}</strong></span></label>`);
				else _push(`<!---->`);
				_push(`<div class="kon__trap" aria-hidden="true" data-v-175e29c0><label for="kon-leer" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.bitte-dieses-feld-leer-lassen"))}</label><input id="kon-leer"${(0, server_renderer_exports.ssrRenderAttr)("value", (0, vue_exports.unref)(form).rmf_leer)} type="text" name="rmf_leer" tabindex="-1" autocomplete="off" data-v-175e29c0></div><p class="small muted kon__privacy" data-v-175e29c0> Wir verwenden deine Angaben nur, um deine Nachricht zu beantworten. Mehr dazu in der `);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), { href: "/rechtliches/datenschutz" }, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`Datenschutzerklärung`);
						else return [(0, vue_exports.createTextVNode)("Datenschutzerklärung")];
					}),
					_: 1
				}, _parent));
				_push(`. </p><div class="kon__go" data-v-175e29c0><button class="btn btn--primary" type="submit"${(0, server_renderer_exports.ssrIncludeBooleanAttr)((0, vue_exports.unref)(form).processing) ? " disabled" : ""}${(0, server_renderer_exports.ssrRenderAttr)("aria-busy", (0, vue_exports.unref)(form).processing ? "true" : void 0)} data-v-175e29c0>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "mail",
					size: 20
				}, null, _parent));
				_push(` ${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.nachricht-senden"))}</button>`);
				if (copyByMail.value) _push(`<p class="small muted kon__copy" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.du-bekommst-eine-kopie-an"))}</p>`);
				else _push(`<!---->`);
				_push(`</div>`);
				if (offline.value) _push(`<p class="notice notice--bad kon__offline" role="alert" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.die-nachricht-ist-nicht-bei"))}</p>`);
				else _push(`<!---->`);
				if ((0, vue_exports.unref)(form).errors.ticket) _push(`<p class="notice notice--bad kon__offline" role="alert" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(form).errors.ticket)}</p>`);
				else _push(`<!---->`);
				_push(`</form>`);
			}
			_push(`</div><aside class="kon__aside" aria-labelledby="kon-aside-title" data-v-175e29c0><h2 id="kon-aside-title" class="h4" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.lieber-direkt"))}</h2><ul class="kon__ways" data-v-175e29c0><li class="kon__way kon__way--text" data-v-175e29c0>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "mail",
				size: 20,
				class: "kon__way-mark"
			}, null, _parent));
			_push(`<span data-v-175e29c0><span class="kon__way-value kon__way-value--copy" translate="no" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)(__props.contact.email)}</span><span class="kon__way-note" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.zum-kopieren-in-dein-eigenes"))}</span></span></li>`);
			if (__props.contact.phone) {
				_push(`<li data-v-175e29c0><a class="kon__way"${(0, server_renderer_exports.ssrRenderAttr)("href", telHref.value)} data-v-175e29c0>`);
				_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
					name: "phone",
					size: 20,
					class: "kon__way-mark"
				}, null, _parent));
				_push(`<span data-v-175e29c0><span class="kon__way-value num" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)(__props.contact.phone)}</span><span class="kon__way-note" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.telefon"))}</span></span></a></li>`);
			} else _push(`<!---->`);
			if (__props.contact.whatsapp) _push(`<li data-v-175e29c0><a class="kon__way"${(0, server_renderer_exports.ssrRenderAttr)("href", waHref.value)} rel="noopener" data-v-175e29c0><span class="kon__slot" aria-hidden="true" data-v-175e29c0></span><span data-v-175e29c0><span class="kon__way-value num" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)(__props.contact.whatsapp)}</span><span class="kon__way-note" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("kontakt.whatsapp"))}</span></span></a></li>`);
			else _push(`<!---->`);
			_push(`<li class="kon__hours" data-v-175e29c0>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: "clock",
				size: 20
			}, null, _parent));
			_push(`<span class="num" data-v-175e29c0>${(0, server_renderer_exports.ssrInterpolate)(__props.contact.hours)}</span></li></ul></aside></div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Kontakt/Index.vue
var _sfc_setup = Index_vue_vue_type_script_setup_true_lang_default.setup;
Index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Kontakt/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-175e29c0"]]);
//#endregion
export { Index_default as default };
