// BUKU page. Address: jarumterbang.com/buku/pola/CODE  (works on storehub.jarumterbang.com too)
// The page itself is in index.html (same folder). Edit the CONFIG block at the top of its <script>
// to change the WhatsApp number, product name and picture.

import html from "./index.html";
import { htmlResponse } from "../../shared/respond.js";

// Products that use this page. Format: "category/productname" in lowercase.
// To add a product, add it here AND in CONFIG.produk inside index.html.
const PRODUK = ["buku/pola"];

export default {
  match(url, request) {
    if (request.method !== "GET" && request.method !== "HEAD") return false;
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2 || parts.length > 3) return false;
    return PRODUK.includes((parts[0] + "/" + parts[1]).toLowerCase());
  },

  handle() {
    return htmlResponse(html);
  }
};
