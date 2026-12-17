// CROCHET page. Address: jarumterbang.com/crochet/ebook  (and /crochet/ebook/CODE)
// Halaman jualan ada dalam index.html (folder yang sama). Edit fail itu untuk ubah teks, harga atau warna.
// Link bayaran, ebook, kelas dan gambar ada di bahagian TETAPAN di bawah.
// Halaman terima kasih (ebook, pakej 1, 2, 3) dijana dalam fail ini.
import jualan from "./index.html";
import { htmlResponse } from "../../shared/respond.js";

// ---------- TETAPAN: ubah link di sini sahaja ----------
const GAMBAR_TELEFON = "";   // gambar pelanggan baca di telefon
const GAMBAR_TABLET = "";    // gambar pelanggan baca di tablet
const BAYAR = {
        ebook: "https://pay.chip-in.asia/crocebook",
        pakej1: "https://pay.chip-in.asia/crocduo",
        pakej2: "https://pay.chip-in.asia/croclengkap",
        pakej3: "https://pay.chip-in.asia/crocall"
};
const EBOOK_ASAS = "https://drive.google.com/file/d/1T7HEayIQO77iVapK6BQ6tQ_Uk8tVcUQ4/view?usp=sharing";
const EBOOK_TAMARA = "https://drive.google.com/drive/folders/1aYvKTutTplKeIs5q7rt2VoF2SNGycb3z?usp=drive_link";
const KELAS_TAMARA = "https://www.youtube.com/playlist?list=PLFv7zVANHSgA";
const PIXEL_ID = "734123931975984";   // Meta Pixel
const CHANNEL = "https://whatsapp.com/channel/0029VbDjfgc84Om2U5RPPc3J";
const IMG_UTAMA = "https://i.ibb.co/xSpLQ588/Panduan-Crochet-untuk-Keluarga.webp";
const IMG_EBOOK = "https://i.ibb.co/n85v44sW/Panduan-Asas-Crochet-E-Book.webp";
const IMG_PAKEJ12 = "https://i.ibb.co/C3jXfmby/Jualan-Akhir-Tahun-Pakej-Crochet-Istimewa.webp";
const IMG_PAKEJ3 = "https://i.ibb.co/nM4829h0/Size-A4.webp";
// ---------- Alamat halaman terima kasih (letak di CHIP sebagai redirect URL) ----------
const TK_EBOOK = "/crochet/terima-kasih-k7m2q9x4";
const TK_PAKEJ1 = "/crochet/terima-kasih-pakej-r5t8n3";
const TK_PAKEJ2 = "/crochet/terima-kasih-pakej2-w9k4d6";
const TK_PAKEJ3 = "/crochet/terima-kasih-pakej3-m3v7c2";
// ---------- Reka bentuk dikongsi ----------
const CSS = `body{margin:0;background:#f3f0fa radial-gradient(#ddd3f0 2px,transparent 2px) 0 0/22px 22px;color:#35214f;font:17px/1.6 Nunito,sans-serif;text-align:center}
main{max-width:32rem;margin:auto;padding:1.5rem 1.1rem}
h1,h2,.harga{font-family:'Baloo 2',cursive;line-height:1.2}
h1{font-size:clamp(2rem,9vw,2.8rem);margin:.3rem 0}
img{width:100%;display:block;border-radius:1rem;margin:1rem 0}
.box{background:#fff;border:3px dashed #d9577f;border-radius:1.2rem;padding:1.1rem;margin:1.4rem 0}
.foto{margin:1.4rem 0;min-height:10rem;border-radius:1rem;background:repeating-linear-gradient(45deg,#178f86 0 14px,#e9a92b 14px 28px,#d9577f 28px 42px)}
.foto span{display:inline-block;margin-top:4rem;background:#fff;padding:0 .8rem;border-radius:1rem}
.foto img+span{display:none}
ul{text-align:left}.harga{font-size:2.2rem;margin:.3rem 0}s{opacity:.65}
.btn{display:block;background:#6b2d73;color:#fff;font-weight:700;text-decoration:none;padding:.9rem;border-radius:3rem;box-shadow:0 5px 0 #d9577f;margin:1rem 0}
.hijau{background:#0f7a5c}.merah{background:#c4182b}
.biasa{color:#35214f;display:block;padding:.8rem}.amaran{background:#fff3cd;border-radius:1rem;padding:.8rem}
[hidden]{display:none}`;
const PIX = "!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');";
const pixel = (acara) => `<script>${PIX}fbq('init','${PIXEL_ID}');fbq('track','PageView');${acara}</script>`;
const kepala = (tajuk, acara = "") => `<!doctype html>
<html lang="ms"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tajuk}</title>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&family=Nunito:wght@400;700&display=swap" rel="stylesheet">
<style>${CSS}</style>${pixel(acara)}</head><body><main>`;
      
// ---------- Halaman terima kasih ----------
// butang = [tajuk langkah, label butang, link, kelas warna]
const beli = (nilai, kunci) => `try{if(!sessionStorage.getItem('${kunci}')){fbq('track','Purchase',{value:${nilai},currency:'MYR'});sessionStorage.setItem('${kunci}','1')}}catch(e){}`;
const terimaKasih = (nilai, kunci, nota, butang) => kepala("Terima kasih", beli(nilai, kunci)) +
        `<h1>Terima kasih kerana membeli!</h1>${nota}` +
        (butang.length ? `<div class="box">${butang.length > 1 ? '<p class="amaran">⚠️ Penting: muat turun semua ebook dan buka link YouTube sekarang. Jangan tutup halaman ini sebelum siap.</p>' : ""}` +
          butang.map((b, i) => `<h2>${i + 1}. ${b[0]}</h2><a class="btn ${b[3]}" href="${b[2]}" target="_blank" rel="noopener">${b[1]}</a>`).join("") + `</div>` : "") +
        `<a class="btn hijau" href="${CHANNEL}" target="_blank" rel="noopener">Masuk channel crochet</a></main></body></html>`;
const NOTA_EBOOK = `<p>Ebook anda sedia untuk dimuat turun.</p>`;
const NOTA_PAKEJ = `<div class="box"><p>📧 Resit pembayaran akan diberikan melalui emel.</p><p>📦 Pembelian anda akan diproses dalam tempoh 3–4 hari.</p></div>`;
const B_ASAS = ["Muat turun ebook asas crochet", "Muat turun ebook asas", EBOOK_ASAS, ""];
const B_TAMARA_EBOOK = ["Muat turun ebook kelas Tamara", "Muat turun ebook Tamara", EBOOK_TAMARA, ""];
const B_TAMARA_KELAS = ["Buka kelas beg Tamara", "Buka kelas di YouTube", KELAS_TAMARA, "merah"];
const TERIMA_KASIH = {
        [TK_EBOOK]: () => terimaKasih(5, "ebook", NOTA_EBOOK, [B_ASAS]),
        [TK_PAKEJ1]: () => terimaKasih(59, "pakej1", NOTA_PAKEJ, []),
        [TK_PAKEJ2]: () => terimaKasih(97, "pakej2", NOTA_PAKEJ, [B_TAMARA_EBOOK, B_TAMARA_KELAS]),
        [TK_PAKEJ3]: () => terimaKasih(99, "pakej3", NOTA_PAKEJ, [B_ASAS, B_TAMARA_EBOOK, B_TAMARA_KELAS])
};

const SALES = /^\/crochet\/ebook(\/[a-z0-9_-]{1,30})?\/?$/i;

const halamanJualan = () => {
  const TOKEN = {
    IMG_UTAMA, IMG_EBOOK, IMG_PAKEJ12, IMG_PAKEJ3, GAMBAR_TELEFON, GAMBAR_TABLET,
    PIXEL_ID, PIX, BAYAR_EBOOK: BAYAR.ebook, BAYAR_PAKEJ1: BAYAR.pakej1, BAYAR_PAKEJ2: BAYAR.pakej2, BAYAR_PAKEJ3: BAYAR.pakej3
  };
  return htmlResponse(jualan.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in TOKEN ? TOKEN[k] : m)));
};

export default {
  match: (url) => url.pathname in TERIMA_KASIH || SALES.test(url.pathname),
  handle(request, env, url) {
    return url.pathname in TERIMA_KASIH ? htmlResponse(TERIMA_KASIH[url.pathname]()) : halamanJualan();
  }
};
