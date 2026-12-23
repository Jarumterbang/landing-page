// Checkout for the BUKU page. Address: POST /api/checkout
// The page sends WHAT the customer picked (package ids, region, email, ad code).
// This file works out the price itself (so nobody can change a price from the browser),
// asks CHIP to create a payment, and sends back the CHIP payment page address.
//
// Needs two secrets in Cloudflare (Settings > Variables and Secrets, type "Secret"):
//   CHIP_API_KEY   = your CHIP secret key (use the TEST key first)
//   CHIP_BRAND_ID  = your CHIP Brand ID
import { json } from "../shared/respond.js";

const CHIP_URL = "https://gate.chip-in.asia/api/v1/purchases/";

// PRICES. Amounts are in sen (RM89 = 8900). If you change a price in index.html, change it here too.
// The page also sends its own total; if the two do not match, the order is refused.
const PRODUK = {
  "buku/pola": {
    pakej: {
      bundle: { nama: "Bundle Baju Melayu Lelaki", harga: 8900, termasuk: ["baju", "seluar", "ukur"] },
      baju:   { nama: "Buku Pola Baju Melayu Moden", harga: 4999 },
      seluar: { nama: "Buku Pola Seluar Baju Melayu", harga: 4999 },
      ukur:   { nama: "Buku Master Ukur", harga: 1899 }
    },
    pos: {
      sm: { nama: "Penghantaran Semenanjung Malaysia", harga: 800 },
      ss: { nama: "Penghantaran Sabah/Sarawak", harga: 1500 }
    }
  }
};

const salah = (mesej, status = 400) => json({ success: false, message: mesej }, status);

export const checkout = {
  match: (url, request) => url.pathname === "/api/checkout" && request.method === "POST",

  async handle(request, env, url) {
    if (!env.CHIP_API_KEY || !env.CHIP_BRAND_ID) {
      return salah("Pembayaran belum disediakan. Sila hubungi kami.", 500);
    }

    let b;
    try { b = await request.json(); } catch { return salah("Permintaan tidak sah."); }

    const kunci = String(b.produk || "").toLowerCase();
    const P = PRODUK[kunci];
    if (!P) return salah("Produk tidak dikenali.");

    // Which packages: known ids only, no repeats.
    const ids = [...new Set(Array.isArray(b.pakej) ? b.pakej.map(String) : [])];
    if (!ids.length) return salah("Sila pilih sekurang-kurangnya satu pakej.");
    if (ids.length > 10 || ids.some((i) => !P.pakej[i])) return salah("Pakej tidak sah.");
    // A bundle cannot be bought together with the books inside it.
    for (const i of ids) {
      for (const j of ids) {
        if (i !== j && (P.pakej[i].termasuk || []).includes(j)) {
          return salah("Bundle tidak boleh dipilih bersama buku di dalamnya.");
        }
      }
    }

    const pos = P.pos[String(b.wilayah)];
    if (!pos) return salah("Sila pilih kawasan penghantaran.");

    const emel = String(b.emel || "").trim();
    if (emel.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emel)) {
      return salah("Sila masukkan emel yang betul.");
    }

    // Ad code from the link (ZBK01). Letters, digits, - and _ only.
    const kod = String(b.kod || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32).toUpperCase();

    const baris = ids.map((i) => ({ name: P.pakej[i].nama, price: P.pakej[i].harga, quantity: 1 }));
    baris.push({ name: pos.nama, price: pos.harga, quantity: 1 });
    const jumlah = baris.reduce((s, x) => s + x.price, 0);

    if (Number.isFinite(b.jumlah) && b.jumlah !== jumlah) {
      return salah("Harga di halaman tidak sepadan. Sila muat semula halaman dan cuba lagi.", 409);
    }

    // After paying, CHIP sends the customer back to this same page with ?bayar=...
    const balik = url.origin + "/" + kunci + (kod ? "/" + kod : "");
    const badan = {
      brand_id: env.CHIP_BRAND_ID,
      client: { email: emel },
      reference: (kod || "TANPA-KOD") + "-" + ids.join("+") + "-" + String(b.wilayah),
      send_receipt: true,
      success_redirect: balik + "?bayar=berjaya",
      failure_redirect: balik + "?bayar=gagal",
      cancel_redirect: balik + "?bayar=gagal",
      purchase: {
        currency: "MYR",
        products: baris,
        notes: "Kod rujukan: " + (kod || "-") + " | Pakej: " + ids.join(", ") + " | Kawasan: " + b.wilayah,
        // Ask the customer for these on CHIP's payment page.
        request_client_details: ["full_name", "phone", "shipping_address"]
      }
    };

    let res, data;
    try {
      res = await fetch(CHIP_URL, {
        method: "POST",
        headers: { Authorization: "Bearer " + env.CHIP_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(badan)
      });
      data = await res.json();
    } catch {
      return salah("Tidak dapat menghubungi CHIP. Sila cuba lagi sebentar lagi.", 502);
    }

    if (!res.ok || !data.checkout_url) {
      // Full CHIP reply goes to the Cloudflare logs (Workers > Logs), never to the customer.
      console.log("CHIP ralat", res.status, JSON.stringify(data));
      return salah("Pesanan tidak dapat dibuat. Sila cuba lagi.", 502);
    }
    return json({ success: true, checkout_url: data.checkout_url });
  }
};
