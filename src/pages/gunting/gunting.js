// GUNTING page. Address: jarumterbang.com/
// The page itself is in index.html (same folder). Edit that file to change the look, images,
// countdown date or WhatsApp link.
// Keep the text {{TOTAL_KLIK}} inside index.html. It is replaced with the real click total.
import html from "./index.html";
import { htmlResponse } from "../../shared/respond.js";

export default {
  match: (url) => url.pathname === "/" || url.pathname === "/index.html",

  async handle(request, env) {
    let total = "0";
    try {
      total = await env.KLIK_KV.get("total") || "0";
    } catch (e) {}
    return htmlResponse(html.replace("{{TOTAL_KLIK}}", () => total));
  }
};
