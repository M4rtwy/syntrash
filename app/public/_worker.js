// Cloudflare Pages "advanced mode" worker (copied to dist/_worker.js by Vite).
// POST /api/subscribe { email, lang, website } stores each email once in the WAITLIST KV namespace
// (key = lowercase email). Everything else is served as static files, with the single-page-app fallback.
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function subscribe(request, env) {
  if (request.method !== "POST") return json({ ok: false }, 405);
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false }, 400);
  }
  // "null" or a bare number is valid JSON with no fields to read
  if (!data || typeof data !== "object") return json({ ok: false }, 400);
  // the hidden field is filled only by bots: answer like a success and store nothing
  if (typeof data.website === "string" && data.website !== "") return json({ ok: true });

  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "email" }, 400);
  const lang = data.lang === "pl" ? "pl" : "en";

  if (!(await env.WAITLIST.get(email))) {
    await env.WAITLIST.put(email, JSON.stringify({ at: new Date().toISOString(), lang }));
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/subscribe") return subscribe(request, env);
    return env.ASSETS.fetch(request);
  },
};
