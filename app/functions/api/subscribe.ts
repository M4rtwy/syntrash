// Cloudflare Pages Function: POST /api/subscribe  { email, lang, website }
// Stores each email once in the WAITLIST KV namespace (key = lowercase email). Read them with:
//   npx wrangler kv key list --binding WAITLIST --remote
interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}
interface Env {
  WAITLIST: KV;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  let data: { email?: unknown; lang?: unknown; website?: unknown };
  try {
    data = await request.json();
  } catch {
    return json({ ok: false }, 400);
  }
  // the hidden field is filled only by bots: answer like a success and store nothing
  if (typeof data.website === "string" && data.website !== "") return json({ ok: true });

  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "email" }, 400);
  const lang = data.lang === "pl" ? "pl" : "en";

  if (!(await env.WAITLIST.get(email))) {
    await env.WAITLIST.put(email, JSON.stringify({ at: new Date().toISOString(), lang }));
  }
  return json({ ok: true });
};

export const onRequest = async () => json({ ok: false }, 405);
