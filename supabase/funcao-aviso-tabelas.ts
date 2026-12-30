import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

// Aviso das tabelas de atacado (notificação no celular, com o app fechado).
// modo "chave" e "teste": pessoa da equipe logada (token do login).
// modo "aviso" e "verificar": só o banco, com a senha interna (segredos.aviso_token).
// As chaves do aviso (VAPID) são geradas aqui na primeira vez e ficam só no banco.
const SITE = "https://victorcamelo97-byte.github.io";
const CORS = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const sc = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
type S = ReturnType<typeof sc>;

async function segredo(s: S, nome: string) {
  const { data } = await s.from("segredos").select("valor").eq("nome", nome).maybeSingle();
  return data?.valor as string | undefined;
}
async function chaves(s: S) {
  let pub = await segredo(s, "vapid_publico"), priv = await segredo(s, "vapid_privado");
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys();
    await s.from("segredos").upsert([{ nome: "vapid_publico", valor: k.publicKey }, { nome: "vapid_privado", valor: k.privateKey }], { onConflict: "nome", ignoreDuplicates: true });
    pub = await segredo(s, "vapid_publico"); priv = await segredo(s, "vapid_privado");
  }
  if (!pub || !priv) throw new Error("sem_chaves");
  return { pub, priv };
}
function vapid(k: { pub: string; priv: string }) {
  return { subject: SITE + "/hbtech/", publicKey: k.pub, privateKey: k.priv };
}
async function equipe(s: S, req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data: u } = await s.auth.getUser(jwt);
  if (!u?.user) return null;
  const { data: p } = await s.from("profiles").select("role").eq("id", u.user.id).maybeSingle();
  return p && (p.role === "admin" || p.role === "vendedor") ? u.user.id : null;
}
async function enviar(s: S, subs: any[], payload: unknown, k: { pub: string; priv: string }) {
  let ok = 0;
  const body = JSON.stringify(payload);
  for (const x of subs) {
    try {
      await webpush.sendNotification({ endpoint: x.endpoint, keys: { p256dh: x.p256dh, auth: x.auth } }, body, { vapidDetails: vapid(k), TTL: 3600, urgency: "high" });
      ok++;
      if (x.falhas) await s.from("push_inscricoes").update({ falhas: 0 }).eq("endpoint", x.endpoint);
    } catch (e) {
      const st = (e as any)?.statusCode;
      if (st === 404 || st === 410 || (x.falhas || 0) >= 9) await s.from("push_inscricoes").delete().eq("endpoint", x.endpoint);
      else await s.from("push_inscricoes").update({ falhas: (x.falhas || 0) + 1 }).eq("endpoint", x.endpoint);
      console.error("push", st || String((e as Error)?.message || e));
    }
  }
  return ok;
}
function b64u(a: Uint8Array) { let s = ""; for (const c of a) s += String.fromCharCode(c); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (req.method !== "POST") return json({ error: "metodo" }, 405);
    const b = await req.json().catch(() => ({}));
    const modo = String(b?.modo || "");
    const s = sc();

    if (modo === "chave" || modo === "teste") {
      const uid = await equipe(s, req);
      if (!uid) return json({ error: "sem_acesso" }, 403);
      const k = await chaves(s);
      if (modo === "chave") return json({ chave: k.pub });
      const { data: subs } = await s.from("push_inscricoes").select("*").eq("uid", uid);
      if (!subs?.length) return json({ enviados: 0, aparelhos: 0 });
      const n = await enviar(s, subs, { title: "Aviso ligado", body: "É assim que o HBTECH vai lembrar você das tabelas de atacado.", tag: "hbtech-teste", url: "./?abrir=envio" }, k);
      return json({ enviados: n, aparelhos: subs.length });
    }

    const tok = await segredo(s, "aviso_token");
    if (!tok || req.headers.get("x-aviso") !== tok) return json({ error: "sem_acesso" }, 403);

    if (modo === "verificar") {
      const k = await chaves(s);
      const kp = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
      const raw = new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey));
      const sub = { endpoint: "https://web.push.apple.com/teste", keys: { p256dh: b64u(raw), auth: b64u(crypto.getRandomValues(new Uint8Array(16))) } };
      const d = webpush.generateRequestDetails(sub, "teste", { vapidDetails: vapid(k), TTL: 60 });
      return json({ ok: true, cabecalhos: Object.keys(d.headers || {}), tamanho: (d.body as any)?.length || 0 });
    }

    if (modo === "aviso") {
      const slot = String(b?.slot || ""), dia = String(b?.dia || "");
      if (!/^\d\d:\d\d$/.test(slot) || !/^\d{4}-\d\d-\d\d$/.test(dia)) return json({ error: "dados_invalidos" }, 400);
      const k = await chaves(s);
      const { data: subs } = await s.from("push_inscricoes").select("*");
      const n = subs?.length ? await enviar(s, subs, { title: "Hora de enviar as tabelas", body: "Envio das " + slot + ": toque para gerar os PDFs de atacado e mandar no WhatsApp.", tag: "hbtech-envio-" + dia + "-" + slot, url: "./?abrir=envio" }, k) : 0;
      await s.from("push_avisos").update({ n }).eq("dia", dia).eq("slot", slot);
      return json({ enviados: n });
    }
    return json({ error: "modo" }, 400);
  } catch (e) {
    console.error(String((e as Error)?.message || e));
    return json({ error: "falha" }, 500);
  }
});
