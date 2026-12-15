// Click counter for the Gunting page.
// - /api/click (POST): records one click. Same person can only click once per day/hour.
// - /api/stats: shows the total and the last 30 days.
// Needs the KV store called KLIK_KV (set in wrangler.toml).
import { json } from "../shared/respond.js";

export const klik = {
  match: (url, request) => url.pathname === "/api/click" && request.method === "POST",

  async handle(request, env) {
    const today = new Date(Date.now() + 8 * 3600 * 1e3).toISOString().slice(0, 10);
    const keyDate = `date:${today}`;
    const cookieHeader = request.headers.get("Cookie") || "";
    if (cookieHeader.includes("sudah_klik=ya")) {
      return json({ success: false, message: "Anda sudah menekan butang ini." }, 429);
    }
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const ipKey = `ip:${ip}`;
    const ipCheck = await env.KLIK_KV.get(ipKey);
    if (ipCheck) {
      return json({ success: false, message: "Sila tunggu sebentar sebelum klik lagi." }, 429);
    }
    try {
      let dateCount = await env.KLIK_KV.get(keyDate);
      dateCount = parseInt(dateCount || "0", 10) + 1;
      let total = await env.KLIK_KV.get("total");
      total = parseInt(total || "0", 10) + 1;
      await Promise.all([
        env.KLIK_KV.put(keyDate, dateCount.toString()),
        env.KLIK_KV.put("total", total.toString()),
        env.KLIK_KV.put(ipKey, "true", { expirationTtl: 3600 })
      ]);
      return new Response(JSON.stringify({ success: true, date: today, count: dateCount }), {
        status: 200,
        headers: {
          "content-type": "application/json",
          "access-control-allow-origin": "*",
          "Set-Cookie": "sudah_klik=ya; Max-Age=86400; Path=/; SameSite=Lax"
        }
      });
    } catch (e) {
      return json({ success: false, error: e.message }, 500);
    }
  }
};

export const stats = {
  match: (url) => url.pathname === "/api/stats",

  async handle(request, env) {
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
};
