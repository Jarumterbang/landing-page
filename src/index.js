export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // ---- API: rekod satu klik ----
    if (url.pathname === '/api/click' && request.method === 'POST') {
      const today = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); // Waktu Malaysia
      const keyDate = `date:${today}`;

      try {
        // 1. Dapatkan kiraan hari ini
        let dateCount = await env.KLIK_KV.get(keyDate);
        dateCount = parseInt(dateCount || "0", 10) + 1;
        
        // 2. Dapatkan jumlah keseluruhan
        let total = await env.KLIK_KV.get("total");
        total = parseInt(total || "0", 10) + 1;

        // 3. Simpan ke KV
        await Promise.all([
          env.KLIK_KV.put(keyDate, dateCount.toString()),
          env.KLIK_KV.put("total", total.toString())
        ]);

        return json({ success: true, date: today, count: dateCount });
      } catch (e) {
        return json({ success: false, error: e.message }, 500);
      }
    }

    // ---- API: statistik ikut tarikh ----
    if (url.pathname === '/api/stats') {
      const total = await env.KLIK_KV.get("total") || "0";
      const list = await env.KLIK_KV.list({ prefix: "date:" });
      
      const promises = list.keys.map(async (key) => {
        const val = await env.KLIK_KV.get(key.name);
        return { 
          date: key.name.replace("date:", ""), 
          count: parseInt(val || "0", 10) 
        };
      });
      
      const results = await Promise.all(promises);
      results.sort((a, b) => b.date.localeCompare(a.date));

      return json({ 
        total: parseInt(total, 10), 
        data: results.slice(0, 30)
      });
    }

    // ---- Halaman Utama (Landing Page Anda) ----
    if (url.pathname === '/' || url.pathname === '/index.html') {
      // Ambil statistik untuk dipaparkan di landing page (Pilihan)
      let totalKlik = "0";
      try {
        totalKlik = await env.KLIK_KV.get("total") || "0";
      } catch(e) {}

      const HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tawaran Terhad</title>
</head>
<body>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; }
    
    /* COUNTDOWN TIMER */
    .countdown-container {
      text-align: center;
      background-color: #ff0000;
      color: white;
      padding: 15px 10px;
      font-family: Roboto, sans-serif;
      margin-bottom: 0;
      position: sticky;
      top: 0;
      z-index: 9999;
      width: 100%;
    }
    .countdown-title { font-size: clamp(16px, 4.5vw, 24px); margin-bottom: 10px; font-weight: bold; letter-spacing: 1px; }
    .countdown-timer { display: flex; justify-content: center; gap: clamp(6px, 2vw, 15px); width: 100%; }
    .time-box { background: rgba(255, 255, 255, 0.2); padding: clamp(8px, 2.5vw, 12px) clamp(4px, 1.5vw, 10px); border-radius: 8px; flex: 1 1 0; min-width: 0; max-width: 100px; }
    .time-box span { font-size: clamp(22px, 7.5vw, 32px); font-weight: bold; display: block; line-height: 1; }
    .time-box .label { font-size: clamp(10px, 2.8vw, 12px); text-transform: uppercase; margin-top: 5px; letter-spacing: 0.5px; }
    
    /* IMAGE */
    img { max-width: 100%; height: auto; display: block; margin: 0; }

    /* BUTANG CTA */
    .cta-wrapper { text-align: center; margin: 30px 0; padding: 0 15px; }
    .cta-btn {
      display: inline-block; background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
      color: #fff; text-decoration: none; font-family: Roboto, sans-serif; font-weight: bold;
      font-size: clamp(16px, 4.5vw, 30px); padding: clamp(14px, 3.5vw, 18px) clamp(28px, 8vw, 45px);
      border-radius: 50px; box-shadow: 0 6px 15px rgba(37, 211, 102, 0.4);
      transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer; border: none; letter-spacing: 0.5px;
    }
    .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(37, 211, 102, 0.55); }
    .cta-btn:active { transform: translateY(0); box-shadow: 0 4px 10px rgba(37, 211, 102, 0.4); }
    .cta-icon { margin-right: 8px; font-size: 1.1em; }
    @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
    .cta-btn.pulse { animation: pulse 1.8s infinite; }

    /* STATISTIK COUNTER */
    .stats-counter { text-align: center; font-family: Roboto, sans-serif; font-size: 14px; color: #555; margin-bottom: 20px; font-weight: 500; }
    .stats-counter span { font-weight: bold; color: #128C7E; }
  </style>

  <div class="countdown-container">
    <div class="countdown-title">TAK LAMA LAGI TAWARAN TAMAT:</div>
    <div class="countdown-timer">
      <div class="time-box"><span class="days">00</span><div class="label">Hari</div></div>
      <div class="time-box"><span class="hours">00</span><div class="label">Jam</div></div>
      <div class="time-box"><span class="minutes">00</span><div class="label">Minit</div></div>
      <div class="time-box"><span class="seconds">00</span><div class="label">Saat</div></div>
    </div>
  </div>

  <div class="image-content">
    <img src="https://cdn.onpay.my/users/jarumterbang/media/uploads/lading-page-gunting-01.webp">
    <img src="https://cdn.onpay.my/users/jarumterbang/media/uploads/lading-page-gunting-02.webp">
    <img src="https://cdn.onpay.my/users/jarumterbang/media/uploads/lading-page-gunting-03.webp">
  </div>
  
  <script>
    // --- KOD TIMER ANDA ---
    const targetDate = new Date("Dec 30, 2026 23:59:59").getTime();
    function updateCountdown() {
      const now = new Date().getTime();
      const distance = targetDate - now;
      if (distance < 0) {
        document.querySelectorAll(".countdown-timer").forEach(el => {
            el.innerHTML = "<h3>PROMOSI TELAH TAMAT!</h3>";
        });
        return;
      }
      const days    = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours   = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      document.querySelectorAll(".days").forEach(el => el.textContent = String(days).padStart(2, "0"));
      document.querySelectorAll(".hours").forEach(el => el.textContent = String(hours).padStart(2, "0"));
      document.querySelectorAll(".minutes").forEach(el => el.textContent = String(minutes).padStart(2, "0"));
      document.querySelectorAll(".seconds").forEach(el => el.textContent = String(seconds).padStart(2, "0"));
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // --- KOD UNTUK TRACK KLIK WHATSAPP ---
    async function trackClick(e) {
      // Tidak block redirect, biar dia pergi WhatsApp dulu
      fetch('/api/click', { method: 'POST' })
        .then(() => console.log('Klik berjaya direkod'))
        .catch(err => console.error('Gagal rekod klik', err));
    }
  </script>

  <div class="cta-wrapper">
    <!-- Tambah 'onclick="trackClick(event)"' di sini -->
    <a href="https://cs.jarumterbang.com/gunting/BS000"
       target="_blank"
       class="cta-btn pulse"
       onclick="trackClick(event)">
       <span class="cta-icon">👉</span> WASAP TEAM SEKARANG
    </a>
  </div>
  
  <!-- Pilihan: Paparkan jumlah orang yang dah klik -->
  <div class="stats-counter">
    Seramai <span>${totalKlik}</span> orang telah hubungi kami hari ini.
  </div>

</body>
</html>`;

      return new Response(HTML, {
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    }

    return new Response('Halaman Tidak Dijumpai', { status: 404 });
  },
};

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
}