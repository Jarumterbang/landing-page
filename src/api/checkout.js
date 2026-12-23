// Checkout for the BUKU page. Address: POST /api/checkout
// The page sends WHAT the customer picked (package ids) and WHO they are (name, phone, email, address).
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

// State -> shipping region (sm = Semenanjung, ss = Sabah/Sarawak). Labuan counts as Sabah/Sarawak.
// Keep this the same as NEGERI in index.html.
const NEGERI = {
  "Johor": "sm", "Kedah": "sm", "Kelantan": "sm", "Melaka": "sm", "Negeri Sembilan": "sm", "Pahang": "sm",
  "Perak": "sm", "Perlis": "sm", "Pulau Pinang": "sm", "Selangor": "sm", "Terengganu": "sm",
  "Kuala Lumpur": "sm", "Putrajaya": "sm",
  "Sabah": "ss", "Sarawak": "ss", "Labuan": "ss"
};

// 0123456789 / 60123456789 / +60123456789  ->  "+60123456789". Returns "" if it does not look right.
function telefon(t) {
  const d = String(t || "").replace(/[\s-]/g, "");
  if (!/^(\+?60|0)1\d{8,9}$/.test(d)) return "";
  return "+60" + d.replace(/^(\+?60|0)/, "");
}

const teks = (v, max) => String(v || "").replace(/\s+/g, " ").trim().slice(0, max);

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

    const negeri = String(b.negeri || "");
    if (!NEGERI[negeri]) return salah("Sila pilih negeri.");
    const wilayah = NEGERI[negeri];
    const pos = P.pos[wilayah];

    const nama = teks(b.nama, 100);
    const tel = telefon(b.tel);
    const alamat = teks(b.alamat, 128);
    const poskod = String(b.poskod || "").trim();
    const bandar = teks(b.bandar, 60);
    const emel = String(b.emel || "").trim();
    if (nama.length < 2) return salah("Sila isi nama penuh.");
    if (!tel) return salah("Sila isi nombor telefon Malaysia yang betul.");
    if (emel.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emel)) return salah("Sila masukkan emel yang betul.");
    if (alamat.length < 5) return salah("Sila isi alamat penghantaran.");
    if (!/^\d{5}$/.test(poskod)) return salah("Poskod mesti 5 digit.");
    if (bandar.length < 2) return salah("Sila isi bandar.");

    const baris = ids.map((i) => ({ name: P.pakej[i].nama, price: P.pakej[i].harga, quantity: 1 }));
    baris.push({ name: pos.nama, price: pos.harga, quantity: 1 });
    const jumlah = baris.reduce((s, x) => s + x.price, 0);

    if (Number.isFinite(b.jumlah) && b.jumlah !== jumlah) {
      return salah("Harga di halaman tidak sepadan. Sila muat semula halaman dan cuba lagi.", 409);
    }

    // After paying, CHIP sends the customer back to this same page with ?bayar=...
    const balik = url.origin + "/" + kunci;
    const badan = {
      brand_id: env.CHIP_BRAND_ID,
      // Name, phone and address are sent here, so CHIP goes straight to its payment page.
      client: {
        email: emel,
        full_name: nama,
        phone: tel,
        street_address: alamat,
        city: bandar,
        zip_code: poskod,
        state: negeri,
        country: "MY",
        shipping_street_address: alamat,
        shipping_city: bandar,
        shipping_zip_code: poskod,
        shipping_state: negeri,
        shipping_country: "MY"
      },
      reference: ids.join("+") + "-" + wilayah,
      send_receipt: true,
      success_redirect: balik + "?bayar=berjaya",
      failure_redirect: balik + "?bayar=gagal",
      cancel_redirect: balik + "?bayar=gagal",
      purchase: {
        currency: "MYR",
        products: baris,
        notes: "Pakej: " + ids.join(", ") + " | Penghantaran: " + negeri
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
