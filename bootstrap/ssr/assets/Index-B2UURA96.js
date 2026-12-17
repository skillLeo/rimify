import { C as useShared, l as contactHref } from "./useShopFeedback-B6YnJmjk.js";
import { a as link_default, d as vue_exports, i as head_default } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as AppLayout_default } from "./AppLayout-BjVppT0C.js";
import { t as Icon_default } from "./Icon-CYoqlV9Q.js";
import { t as Wheel_default } from "./Wheel-ZG3P6SGL.js";
//#region resources/texts/shop/fehler.json
var fehler_default = {
	"fehler.403.hinweis": "Wenn du in diesem Bereich arbeiten sollst, lass dein Konto dafür freischalten.",
	"fehler.403.text": "Am Link liegt es nicht: Die Seite gibt es, dein Konto darf sie nur nicht öffnen.",
	"fehler.403.titel": "Dafür fehlt dir die Berechtigung.",
	"fehler.404.text": "Der Link führt ins Leere – vielleicht wurde die Seite verschoben oder entfernt, etwa weil eine Felge nicht mehr im Sortiment ist.",
	"fehler.404.titel": "Diese Seite haben wir nicht gefunden.",
	"fehler.419.hinweis": "Gespeichert wurde nichts, bestellt hast du nichts. Wir haben deine Sitzung gerade erneuert: Geh im Browser einen Schritt zurück und schick das Formular noch einmal ab.",
	"fehler.419.text": "Das Formular stand zu lange offen, deshalb hat der Server es abgelehnt – so kann niemand sonst in deinem Namen etwas abschicken.",
	"fehler.419.titel": "Deine Sitzung ist abgelaufen.",
	"fehler.429.hinweis": "Warte einen Moment und versuche es dann noch einmal.",
	"fehler.429.text": "Wir bremsen deine Anfragen gerade ab, damit die Fahrzeugsuche für alle schnell bleibt.",
	"fehler.429.titel": "Zu viele Anfragen in kurzer Zeit.",
	"fehler.500.hinweis": "Der Fehler steht in unserem Protokoll. Benachrichtigt wird davon aber niemand automatisch – wenn du nicht weiterkommst, schreib uns kurz, dann sehen wir nach.",
	"fehler.500.text": "Nicht bei dir, sondern bei uns: Diese Seite konnte der Server nicht fertig ausliefern.",
	"fehler.500.titel": "Da ist etwas schiefgelaufen.",
	"fehler.andere.hinweis": "Sag uns kurz, was du vorhattest, dann sehen wir nach.",
	"fehler.andere.text": "Der Server hat den Aufruf mit dem Code oben abgelehnt. Was genau dahintersteckt, wissen wir an dieser Stelle nicht – und raten wollen wir lieber nicht.",
	"fehler.andere.titel": "Diese Seite können wir gerade nicht anzeigen.",
	"fehler.dein-fahrzeug-bleibt-gewaehlt": "Dein Fahrzeug bleibt gewählt:",
	"fehler.link.hinweis": "Öffne ihn noch einmal direkt aus der Mail. Hilft das nicht, schreib uns kurz, worum es geht.",
	"fehler.link.text": "Links aus unseren Mails gelten nur eine Zeit lang. Dieser ist abgelaufen – oder beim Kopieren ist ein Teil davon verloren gegangen.",
	"fehler.link.titel": "Dieser Link gilt nicht mehr.",
	"fehler.weg.anmelden": "Mit einem anderen Konto anmelden",
	"fehler.weg.fahrzeug": "Fahrzeug wählen",
	"fehler.weg.faq": "Häufige Fragen",
	"fehler.weg.felgen": "Passende Felgen anzeigen",
	"fehler.weg.nachfragen": "Bei uns nachfragen",
	"fehler.weg.neu-laden": "Diese Seite neu laden",
	"fehler.weg.startseite": "Zur Startseite",
	"fehler.weg.warenkorb": "Zum Warenkorb"
};
//#endregion
//#region resources/js/Pages/Fehler/Index.vue?vue&type=script&setup=true&lang.ts
var Index_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	layout: AppLayout_default,
	inheritAttrs: false,
	__name: "Index",
	__ssrInlineRender: true,
	props: {
		status: { default: 404 },
		isMobile: {
			type: Boolean,
			default: false
		},
		retryAfter: { default: null },
		failedPath: { default: null },
		reloadHref: { default: "" },
		reason: { default: null }
	},
	setup(__props) {
		/**
		* Every failure the shop has a designed answer for, as one page keyed by status.
		*
		* Rendered by App\Services\Storefront\ErrorPage inside the storefront frame, so the header, the
		* basket and the chosen vehicle all survive a dead link. A visitor who followed a broken link to a
		* wheel still wants a wheel, and a page that only apologises wastes the visit.
		*
		* The shape is the same for every status, because the questions are the same: what happened, what
		* that means for you, and how you get on from here. The third part is not optional — a failure
		* always offers THREE ways forward (R-09), never a cleared form and never a lone "back".
		*
		* On what these sentences may claim: a 500 really is written to the log, and nothing and nobody is
		* notified of it — there is no error reporting service in this application — so the page asks for a
		* message instead of promising that somebody is already looking. The 419 says the session has been
		* renewed because ErrorPage writes a fresh XSRF-TOKEN beside the response; without that the second
		* attempt would fail exactly like the first, and the sentence would be a lie.
		*
		* A release window is NOT rendered here: it is resources/views/errors/503.blade.php, which needs
		* neither this bundle nor the database. One page for every width.
		*/
		const tx = useShopText(fehler_default);
		const props = __props;
		const shared = useShared();
		const vehicle = (0, vue_exports.computed)(() => shared.value.vehicle ?? null);
		const contact = (0, vue_exports.computed)(() => shared.value.contact ?? null);
		const mailHref = (0, vue_exports.computed)(() => contactHref({
			subject: `Fehler ${props.status}`,
			from: props.reloadHref !== "" ? props.reloadHref : props.failedPath
		}));
		/** Where the vehicle already chosen leads, and where its absence leads instead. */
		const felgen = (tone) => vehicle.value !== null ? {
			key: "felgen",
			label: tx("fehler.weg.felgen"),
			href: "/felgen",
			tone
		} : {
			key: "felgen",
			label: tx("fehler.weg.fahrzeug"),
			href: "/felgen-suchen",
			tone
		};
		const home = (tone) => ({
			key: "home",
			label: tx("fehler.weg.startseite"),
			href: "/",
			tone
		});
		const faq = (tone) => ({
			key: "faq",
			label: tx("fehler.weg.faq"),
			href: "/faq",
			tone
		});
		const basket = (tone) => ({
			key: "basket",
			label: tx("fehler.weg.warenkorb"),
			href: "/warenkorb",
			tone
		});
		const signIn = (tone) => ({
			key: "anmelden",
			label: tx("fehler.weg.anmelden"),
			href: "/admin/anmelden",
			tone
		});
		const reload = (tone) => ({
			key: "reload",
			label: tx("fehler.weg.neu-laden"),
			href: props.reloadHref,
			tone,
			plain: true
		});
		const ask = (tone) => ({
			key: "kontakt",
			label: tx("fehler.weg.nachfragen"),
			href: mailHref.value,
			tone
		});
		/**
		* Only ever the figure the server named, phrased as a wait and never as a promise.
		*
		* Declined, because the commonest wait of all is the one the throttler names: `throttle:60,1` sends
		* `Retry-After: 60`, and "In etwa 1 Minuten kannst du es noch einmal versuchen" is the sentence a
		* German customer would then have read.
		*/
		const wait = (0, vue_exports.computed)(() => {
			const seconds = props.retryAfter;
			if (typeof seconds !== "number" || seconds <= 0) return null;
			if (seconds < 60) return seconds === 1 ? "einer Sekunde" : `${seconds} Sekunden`;
			const minutes = Math.ceil(seconds / 60);
			return minutes === 1 ? "einer Minute" : `${minutes} Minuten`;
		});
		const view = (0, vue_exports.computed)(() => {
			if (props.status === 403 && props.reason === "link") return {
				icon: "clock",
				title: tx("fehler.link.titel"),
				lead: tx("fehler.link.text"),
				detail: tx("fehler.link.hinweis"),
				routes: [
					home("primary"),
					felgen("secondary"),
					ask("ghost")
				]
			};
			if (props.status === 403) return {
				icon: "lock",
				title: tx("fehler.403.titel"),
				lead: tx("fehler.403.text"),
				detail: tx("fehler.403.hinweis"),
				routes: [
					signIn("primary"),
					home("secondary"),
					ask("ghost")
				]
			};
			if (props.status === 419) return {
				icon: "clock",
				title: tx("fehler.419.titel"),
				lead: tx("fehler.419.text"),
				detail: tx("fehler.419.hinweis"),
				routes: [
					basket("primary"),
					felgen("secondary"),
					ask("ghost")
				]
			};
			if (props.status === 429) return {
				icon: "clock",
				title: tx("fehler.429.titel"),
				lead: tx("fehler.429.text"),
				detail: wait.value === null ? tx("fehler.429.hinweis") : null,
				routes: [
					home("primary"),
					reload("secondary"),
					ask("ghost")
				]
			};
			if (props.status === 404) return {
				icon: "search",
				title: tx("fehler.404.titel"),
				lead: tx("fehler.404.text"),
				detail: "RIMIFY zeigt ausschließlich Felgen, für die ein gültiges Gutachten vorliegt. Sag uns dein Fahrzeug, dann zeigen wir dir genau diese.",
				routes: [
					felgen("primary"),
					home("secondary"),
					faq("ghost")
				]
			};
			if (props.status >= 500) return {
				icon: "warning",
				title: tx("fehler.500.titel"),
				lead: tx("fehler.500.text"),
				detail: tx("fehler.500.hinweis"),
				routes: [
					reload("primary"),
					felgen("secondary"),
					ask("ghost")
				]
			};
			return {
				icon: "info",
				title: tx("fehler.andere.titel"),
				lead: tx("fehler.andere.text"),
				detail: tx("fehler.andere.hinweis"),
				routes: [
					home("primary"),
					felgen("secondary"),
					ask("ghost")
				]
			};
		});
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<!--[-->`);
			_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(head_default), { title: view.value.title }, null, _parent));
			_push(`<section class="section err" data-v-60c8741e><div class="wrap err__wrap" data-v-60c8741e><div class="err__text" data-v-60c8741e><p class="micro err__code" data-v-60c8741e>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Icon_default, {
				name: view.value.icon,
				size: 20
			}, null, _parent));
			_push(`<span data-v-60c8741e>Fehler <span class="tabular" translate="no" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(__props.status)}</span></span></p><h1 class="t-h1 err__title" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(view.value.title)}</h1><p class="err__lead" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(view.value.lead)}</p>`);
			if (wait.value) _push(`<p class="t-body err__detail" data-v-60c8741e> In etwa <span translate="no" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(wait.value)}</span> kannst du es noch einmal versuchen. </p>`);
			else _push(`<!---->`);
			if (view.value.detail) _push(`<p class="t-body err__detail" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(view.value.detail)}</p>`);
			else _push(`<!---->`);
			if (vehicle.value) _push(`<p class="t-body err__detail" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)((0, vue_exports.unref)(tx)("fehler.dein-fahrzeug-bleibt-gewaehlt"))} <span translate="no" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(vehicle.value.label)}</span>. </p>`);
			else _push(`<!---->`);
			_push(`<nav class="err__routes" aria-label="Wie es weitergeht" data-v-60c8741e><!--[-->`);
			(0, server_renderer_exports.ssrRenderList)(view.value.routes, (route) => {
				_push(`<!--[-->`);
				if (route.plain) _push(`<a class="${(0, server_renderer_exports.ssrRenderClass)([`btn--${route.tone}`, "btn"])}"${(0, server_renderer_exports.ssrRenderAttr)("href", route.href)} data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(route.label)}</a>`);
				else _push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					class: ["btn", `btn--${route.tone}`],
					href: route.href
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(route.label)}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(route.label), 1)];
					}),
					_: 2
				}, _parent));
				_push(`<!--]-->`);
			});
			_push(`<!--]--></nav>`);
			if (contact.value) {
				_push(`<p class="t-small err__note" data-v-60c8741e> Du erreichst uns unter `);
				_push((0, server_renderer_exports.ssrRenderComponent)((0, vue_exports.unref)(link_default), {
					class: "err__mail",
					href: mailHref.value,
					translate: "no"
				}, {
					default: (0, vue_exports.withCtx)((_, _push, _parent, _scopeId) => {
						if (_push) _push(`${(0, server_renderer_exports.ssrInterpolate)(contact.value.email)}`);
						else return [(0, vue_exports.createTextVNode)((0, vue_exports.toDisplayString)(contact.value.email), 1)];
					}),
					_: 1
				}, _parent));
				_push(`, <span translate="no" data-v-60c8741e>${(0, server_renderer_exports.ssrInterpolate)(contact.value.hours)}</span>. </p>`);
			} else _push(`<!---->`);
			_push(`</div><div class="err__art" aria-hidden="true" data-v-60c8741e>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Wheel_default, {
				spokes: 7,
				finish: "graphite",
				size: 240
			}, null, _parent));
			_push(`</div></div></section><!--]-->`);
		};
	}
});
//#endregion
//#region resources/js/Pages/Fehler/Index.vue
var _sfc_setup = Index_vue_vue_type_script_setup_true_lang_default.setup;
Index_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Pages/Fehler/Index.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var Index_default = /*#__PURE__*/ _plugin_vue_export_helper_default(Index_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-60c8741e"]]);
//#endregion
export { Index_default as default };
