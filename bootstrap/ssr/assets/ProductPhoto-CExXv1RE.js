import { d as vue_exports } from "../ssr.js";
import { t as server_renderer_exports } from "./server-renderer-BdAJibZ6.js";
import { t as _plugin_vue_export_helper_default } from "./_plugin-vue_export-helper-BOaGB7Aw.js";
import { t as useShopText } from "./useShopText-CHX87QiG.js";
import { t as produkt_default } from "./produkt-B4h67XJ1.js";
import { t as Wheel_default } from "./Wheel-ZG3P6SGL.js";
//#region resources/js/Components/Product/ProductPhoto.vue?vue&type=script&setup=true&lang.ts
var ProductPhoto_vue_vue_type_script_setup_true_lang_default = /*@__PURE__*/ (0, vue_exports.defineComponent)({
	__name: "ProductPhoto",
	__ssrInlineRender: true,
	props: {
		spokes: {},
		finish: {},
		size: { default: 320 },
		note: {
			type: Boolean,
			default: true
		}
	},
	setup(__props) {
		/**
		* The product frame.
		*
		* RIMIFY has no photography of its own yet, and the two dishonest ways to fill this box are both
		* off the table: a stock photograph of a different wheel (the customer is buying a specific part
		* number), and a drawing presented as though it were a photograph.
		*
		* So the frame shows the technical drawing of the wheel — spoke count and finish are real, they
		* come from the catalogue row — and says plainly, under the drawing, that the photograph is still
		* to come. The day the client's photographs arrive this component swaps the drawing for an <img>
		* and the caption disappears.
		*
		* The frame is a size container: a caption that fits a 560px gallery collides with the drawing in
		* a 140px card on a phone, so the caption shortens by the frame's own width, not the viewport's.
		*/
		const tx = useShopText(produkt_default);
		return (_ctx, _push, _parent, _attrs) => {
			_push(`<span${(0, server_renderer_exports.ssrRenderAttrs)((0, vue_exports.mergeProps)({ class: "pphoto" }, _attrs))} data-v-c902312b><span class="pphoto__art" data-v-c902312b>`);
			_push((0, server_renderer_exports.ssrRenderComponent)(Wheel_default, {
				spokes: __props.spokes,
				finish: __props.finish,
				size: __props.size
			}, null, _parent));
			_push(`</span>`);
			if (__props.note) _push(`<span class="pphoto__note" data-v-c902312b> Foto folgt<span class="pphoto__kind" data-v-c902312b>${(0, server_renderer_exports.ssrInterpolate)(" " + (0, vue_exports.unref)(tx)("produkt.technische-darstellung"))}</span></span>`);
			else _push(`<!---->`);
			_push(`</span>`);
		};
	}
});
//#endregion
//#region resources/js/Components/Product/ProductPhoto.vue
var _sfc_setup = ProductPhoto_vue_vue_type_script_setup_true_lang_default.setup;
ProductPhoto_vue_vue_type_script_setup_true_lang_default.setup = (props, ctx) => {
	const ssrContext = (0, vue_exports.useSSRContext)();
	(ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("resources/js/Components/Product/ProductPhoto.vue");
	return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
var ProductPhoto_default = /*#__PURE__*/ _plugin_vue_export_helper_default(ProductPhoto_vue_vue_type_script_setup_true_lang_default, [["__scopeId", "data-v-c902312b"]]);
//#endregion
export { ProductPhoto_default as t };
