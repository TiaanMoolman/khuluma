// Khuluma AAC – Paystack payments (Supabase Edge Function "paystack").
// Deploy with "Verify JWT" switched OFF: Paystack's webhook has no Supabase login. The app's own calls are checked below.
// Secrets (Edge Functions › Secrets): PAYSTACK_SECRET_KEY, RESEND_API_KEY (sign-up and tips emails), ADMIN_EMAIL (optional), and PAYSTACK_WEBHOOK_SECRET if Paystack shows a webhook signing secret. Optional: PAYSTACK_PLAN_MONTH, PAYSTACK_PLAN_YEAR, SITE_URL.
import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const PS_KEY = Deno.env.get("PAYSTACK_SECRET_KEY") ?? "";
const SITE = Deno.env.get("SITE_URL") ?? "https://www.getkhuluma.com/";
const PLAN_CODE: Record<string, string> = {
  family_month: Deno.env.get("PAYSTACK_PLAN_MONTH") ?? "PLN_6mjgakzeqmutpix",
  family_year: Deno.env.get("PAYSTACK_PLAN_YEAR") ?? "PLN_d23ax74x30eqppf",
};
const CARD_CHECK_CENTS = 100; // R1 card check when the free trial starts; refunded straight away
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function ps(path: string, method = "GET", body?: unknown) {
  const r = await fetch("https://api.paystack.co" + path, { method, headers: { Authorization: "Bearer " + PS_KEY, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json();
  if (!j.status) throw new Error(j.message || "Paystack error");
  return j.data;
}
async function hmac512(key: string, text: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const planIdOf = (code: string) => Object.keys(PLAN_CODE).find((k) => PLAN_CODE[k] === code);
async function planRow(id: string) { const { data } = await db.from("plans").select("*").eq("id", id).maybeSingle(); return data; }
async function addMonths(cid: string, months: number, planId: string, extra: Record<string, unknown> = {}) {
  const { data: l } = await db.from("licences").select("paid_until").eq("child_id", cid).maybeSingle();
  const base = Math.max(Date.now(), l?.paid_until ? new Date(l.paid_until).getTime() : 0);
  const d = new Date(base); d.setMonth(d.getMonth() + months);
  await db.from("licences").update({ status: "active", plan_id: planId, paid_until: d.toISOString(), provider: "paystack", updated_at: new Date().toISOString(), ...extra }).eq("child_id", cid);
}
// returns false when this payment was already handled
async function logPayment(cid: string | null, planId: string | null, cents: number, ref: string) {
  const { error } = await db.from("payments").insert({ child_id: cid, plan_id: planId, amount_cents: cents, method: "paystack", reference: ref });
  if (error) return false;
  await db.from("plan_requests").update({ handled_at: new Date().toISOString() }).eq("child_id", cid).is("handled_at", null);
  return true;
}

// the same parent email may still have a subscription from a child that was deleted or a test: stop those first
async function clearOldSubs(cust: string) {
  const c = await ps("/customer/" + encodeURIComponent(cust));
  for (const sub of c.subscriptions || []) {
    if (!["active", "non-renewing", "attention"].includes(sub.status)) continue;
    const { data: used } = await db.from("licences").select("child_id").eq("paystack_sub", sub.subscription_code).neq("status", "cancelled").maybeSingle();
    if (used) continue;   // still belongs to another of this parent's children
    try { await ps("/subscription/disable", "POST", { code: sub.subscription_code, token: sub.email_token }); } catch (_) { /* already stopped */ }
  }
}

// a successful card payment (from the webhook or when the parent comes back to Khuluma)
async function handleCharge(t: any) {
  let meta = t.metadata || {}; if (typeof meta === "string") { try { meta = JSON.parse(meta); } catch { meta = {}; } }
  const cid = meta.child_id, planId = meta.plan_id, kind = meta.kind;
  if (kind === "hours") {   // a therapist bought extra board hours
    if (!meta.user_id || !meta.pack_id) return "ignored";
    if (!(await logPayment(null, meta.pack_id, t.amount, t.reference))) return "already handled";
    const { data: pk } = await db.from("hour_packs").select("hours").eq("id", meta.pack_id).maybeSingle();
    await db.rpc("add_hour_credit", { uid: meta.user_id, minutes: (pk?.hours ?? 0) * 60 });
    return "ok";
  }
  if (kind === "photos") {   // a family bought the bigger photo allowance (once-off)
    if (!cid) return "ignored";
    if (!(await logPayment(cid, "photos_plus", t.amount, t.reference))) return "already handled";
    const { data: st } = await db.from("app_settings").select("value").eq("key", "photo_plus").maybeSingle();
    const plus = parseInt(st?.value ?? "200", 10) || 200;
    const { data: ch } = await db.from("children").select("photo_limit").eq("id", cid).maybeSingle();
    await db.from("children").update({ photo_limit: Math.max(plus, ch?.photo_limit ?? 0) }).eq("id", cid);
    return "ok";
  }
  if (!cid || !kind) return "ignored";
  if (!(await logPayment(cid, planId, t.amount, t.reference))) return "already handled";
  const cust = t.customer?.customer_code, auth = t.authorization?.authorization_code;
  if (kind === "once") {
    await db.from("licences").update({ status: "lifetime", plan_id: planId, paid_until: null, provider: "paystack", paystack_customer: cust, updated_at: new Date().toISOString() }).eq("child_id", cid);
  } else if (kind === "plan_now") {
    const p = await planRow(planId);
    await addMonths(cid, p?.months ?? 1, planId, { paystack_customer: cust, card_on_file: true });
  } else if (kind === "trial_card") {
    try { await ps("/refund", "POST", { transaction: t.reference }); } catch (_) { /* refund can be done by hand in Paystack */ }
    // remember the card first, so the parent sees it even if setting up the subscription needs a retry
    await db.from("licences").update({ plan_id: planId, provider: "paystack", paystack_customer: cust, card_on_file: true, updated_at: new Date().toISOString() }).eq("child_id", cid);
    const { data: l } = await db.from("licences").select("trial_ends").eq("child_id", cid).maybeSingle();
    const start = l?.trial_ends && new Date(l.trial_ends) > new Date() ? l.trial_ends : new Date(Date.now() + 3600000).toISOString();
    try {
      await clearOldSubs(cust);
      const sub = await ps("/subscription", "POST", { customer: cust, plan: PLAN_CODE[planId], authorization: auth, start_date: start });
      await db.from("licences").update({ paystack_sub: sub.subscription_code, paystack_token: sub.email_token, updated_at: new Date().toISOString() }).eq("child_id", cid);
    } catch (e) {
      await db.from("payments").delete().eq("reference", t.reference).eq("method", "paystack");   // allow a retry
      throw e;
    }
  }
  return "ok";
}

async function userFrom(req: Request) {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  return data.user ?? null;
}
async function isParent(uid: string, cid: string) {
  const { data } = await db.from("child_members").select("role").eq("child_id", cid).eq("user_id", uid).maybeSingle();
  return data?.role === "parent";
}

// ---------- email the admin about a new sign-up (called by the database, see signups.sql) ----------
const ADMIN_EMAIL = Deno.env.get("ADMIN_EMAIL") ?? "physiotiaan@gmail.com";
const escH = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
async function notifySignup(uid: string) {
  const KEY = Deno.env.get("RESEND_API_KEY"); if (!KEY || !uid) return;
  const { data: p } = await db.from("profiles").select("full_name, role, profession, hpcsa, created_at").eq("id", uid).maybeSingle();
  const { data: u } = await db.auth.admin.getUserById(uid);
  if (!p) return;
  const ther = p.role === "therapist", email = u?.user?.email ?? "";
  const when = new Date(p.created_at).toLocaleString("en-ZA", { timeZone: "Africa/Johannesburg", dateStyle: "medium", timeStyle: "short" });
  const rows = [["Name", p.full_name || "(not given)"], ["Email", email], ["Type", ther ? "Therapist" : "Parent / family"], ...(ther ? [["Profession", p.profession || ""], ["HPCSA number", p.hpcsa || ""]] : []), ["Signed up", when]];
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1b1b1b">
    <h2 style="margin:0 0 12px;color:#1d6b57">New ${ther ? "therapist" : "parent"} on Khuluma</h2>
    <table style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#666">${k}</td><td style="padding:4px 0"><b>${escH(v)}</b></td></tr>`).join("")}</table>
    ${ther ? `<p style="margin:16px 0 0;background:#fff4d6;padding:10px 14px;border-radius:8px">This therapist is <b>waiting for your approval</b>. Check the HPCSA number, then approve them on the <a href=\"${SITE}admin/\">administrator page</a>.</p>` : ""}
    <p style="margin:16px 0 0"><a href="${SITE}app/" style="color:#1d6b57">Open Khuluma</a></p></div>`;
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Khuluma <noreply@getkhuluma.com>", to: [ADMIN_EMAIL], subject: ther ? `New therapist to approve: ${p.full_name || email}` : `New parent sign-up: ${p.full_name || email}`, html }) });
  if (!r.ok) console.error("resend", r.status, await r.text());
}

// ---------- tips emails from the administrator page (see emails.sql) ----------
// Body text: a blank line starts a new paragraph, lines starting with "- " become a list, **words** are bold, web addresses become links.
function bodyHtml(t: string) {
  const inline = (x: string) => escH(x).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#173E35">$1</a>');
  return t.trim().split(/\n\s*\n/).map((blk) => {
    const lines = blk.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length && lines.every((l) => /^[-•]\s+/.test(l))) return `<ul style="margin:0 0 16px;padding-left:22px">${lines.map((l) => `<li style="margin:0 0 6px">${inline(l.replace(/^[-•]\s+/, ""))}</li>`).join("")}</ul>`;
    return `<p style="margin:0 0 16px">${lines.map(inline).join("<br>")}</p>`;
  }).join("");
}
function tipsEmail(subject: string, body: string, name: string, unsub: string) {
  const first = (name || "").trim().split(/\s+/)[0];
  const hi = first ? `Hi ${escH(first)},` : "Hi,";
  return `<!doctype html><html><body style="margin:0;background:#F6F7F3"><div style="max-width:600px;margin:0 auto;padding:28px 20px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#25332E">
    <div style="font-size:24px;font-weight:bold;color:#173E35;margin:0 0 22px">khuluma<span style="color:#E9BE14">.</span></div>
    <div style="background:#ffffff;border-radius:14px;padding:26px 24px;border:1px solid #DFE5DD">
      <h1 style="font-size:21px;line-height:1.3;margin:0 0 16px;color:#173E35">${escH(subject)}</h1>
      <p style="margin:0 0 16px">${hi}</p>${bodyHtml(body)}
      <p style="margin:22px 0 0"><a href="${SITE}app/" style="display:inline-block;background:#173E35;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 20px;border-radius:10px">Open Khuluma</a></p>
    </div>
    <p style="font-size:13px;color:#65766C;margin:18px 4px 0">You get this email because you have a Khuluma account. Reply to this email to reach us.<br>
      <a href="${unsub}" style="color:#65766C">Stop these tips emails</a></p></div></body></html>`;
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function broadcast(admin: { id: string; email?: string }, b: any) {
  const KEY = Deno.env.get("RESEND_API_KEY"); if (!KEY) throw new Error("RESEND_API_KEY is not set in Supabase › Edge Functions › Secrets.");
  const subject = String(b.subject || "").trim(), body = String(b.body || "").trim(), aud = String(b.audience || "");
  if (!subject || subject.length > 150) throw new Error("Write a subject (up to 150 characters).");
  if (!body || body.length > 20000) throw new Error("Write the email text.");
  let people: { email: string; name: string; token: string }[] = [];
  if (aud === "test") {
    await db.from("email_prefs").upsert({ user_id: admin.id }, { onConflict: "user_id", ignoreDuplicates: true });
    const { data: me } = await db.from("email_prefs").select("token").eq("user_id", admin.id).maybeSingle();
    const { data: pr } = await db.from("profiles").select("full_name").eq("id", admin.id).maybeSingle();
    people = [{ email: admin.email ?? ADMIN_EMAIL, name: pr?.full_name ?? "", token: me?.token ?? "" }];
  } else if (["parents", "therapists", "approved", "all"].includes(aud)) {
    const { data, error } = await db.rpc("email_recipients", { aud }); if (error) throw new Error(error.message);
    people = (data ?? []) as any;
  } else throw new Error("Choose who gets the email.");
  let sent = 0, failed = 0;
  for (let i = 0; i < people.length; i += 100) {
    const batch = people.slice(i, i + 100).map((p) => {
      const unsub = `${SITE}unsubscribe/?t=${p.token}`;
      return { from: "Khuluma <noreply@getkhuluma.com>", to: [p.email], reply_to: ADMIN_EMAIL, subject: aud === "test" ? "[Test] " + subject : subject,
        html: tipsEmail(subject, body, p.name, unsub), headers: { "List-Unsubscribe": `<${unsub}>` } };
    });
    const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(batch) });
    if (r.ok) sent += batch.length; else { failed += batch.length; console.error("resend batch", r.status, await r.text()); }
    if (i + 100 < people.length) await sleep(700);   // Resend allows a few requests a second
  }
  if (aud !== "test") await db.from("email_sends").insert({ subject, body, audience: aud, sent_by: admin.id, recipients: sent, failed });
  return { sent, failed, total: people.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!PS_KEY) return json({ error: "PAYSTACK_SECRET_KEY is not set" }, 500);
  const raw = await req.text();

  // ---------- new sign-up (sent by the database trigger) ----------
  const hook = req.headers.get("x-khuluma-hook");
  if (hook) {
    const { data: hs } = await db.from("hook_secret").select("value").eq("id", 1).maybeSingle();
    if (!hs?.value || hs.value !== hook) return json({ error: "bad hook" }, 401);
    try { const b = JSON.parse(raw || "{}"); await notifySignup(b.signup); } catch (e) { console.error("signup email", e); }
    return json({ ok: true });
  }

  // ---------- Paystack webhook ----------
  const sig = req.headers.get("x-paystack-signature");
  if (sig) {
    // Paystack signs webhooks with the secret key, or with a separate webhook signing secret on newer accounts
    const WH = Deno.env.get("PAYSTACK_WEBHOOK_SECRET");
    const okSig = (await hmac512(PS_KEY, raw)) === sig || (WH ? (await hmac512(WH, raw)) === sig : false);
    if (!okSig) return json({ error: "bad signature" }, 401);
    const ev = JSON.parse(raw), d = ev.data || {};
    try {
      if (ev.event === "charge.success") await handleCharge(d);
      if (ev.event === "subscription.create") {
        const planId = planIdOf(d.plan?.plan_code);
        await db.from("licences").update({ paystack_sub: d.subscription_code, paystack_token: d.email_token, card_on_file: true })
          .eq("paystack_customer", d.customer?.customer_code).eq("plan_id", planId).is("paystack_sub", null);
      }
      if (ev.event === "invoice.update" && (d.paid === true || d.status === "success")) {   // monthly / yearly renewals
        const code = d.subscription?.subscription_code;
        const { data: l } = await db.from("licences").select("child_id, plan_id, status").eq("paystack_sub", code).maybeSingle();
        if (l?.status === "cancelled") { try { await ps("/subscription/disable", "POST", { code, token: d.subscription?.email_token }); } catch (_) { /* already stopped */ } return json({ received: true }); }
        if (l && await logPayment(l.child_id, l.plan_id, d.amount ?? 0, d.transaction?.reference || d.invoice_code)) {
          const p = await planRow(l.plan_id); await addMonths(l.child_id, p?.months ?? 1, l.plan_id);
        }
      }
      if (ev.event === "subscription.disable" || ev.event === "subscription.not_renew") {
        await db.from("licences").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("paystack_sub", d.subscription_code);
      }
    } catch (e) { console.error(ev.event, e); }
    return json({ received: true });
  }

  // ---------- unsubscribe link in a tips email (no sign-in needed: the private token is the key) ----------
  { let ub: any = {}; try { ub = JSON.parse(raw || "{}"); } catch { /* not json */ }
    if (ub.action === "unsub" || ub.action === "resub") {
      if (!/^[0-9a-f-]{36}$/i.test(String(ub.token || ""))) return json({ error: "This link is not complete." }, 400);
      const { data, error } = await db.from("email_prefs").update({ tips: ub.action === "resub", changed_at: new Date().toISOString() }).eq("token", ub.token).select("user_id");
      if (error || !data?.length) return json({ error: "This link is not valid any more." }, 404);
      return json({ ok: true });
    } }

  // ---------- calls from the Khuluma app ----------
  const user = await userFrom(req);
  if (!user) return json({ error: "Please sign in again." }, 401);
  let body: any = {}; try { body = JSON.parse(raw || "{}"); } catch { /* empty */ }
  try {
    if (body.action === "broadcast") {   // tips email from the administrator page
      const { data: me } = await db.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
      if (!me?.is_admin) return json({ error: "Only the Khuluma administrator can send emails." }, 403);
      return json(await broadcast(user, body));
    }
    if (body.action === "hours") {   // a therapist buys an hour pack (once-off card payment)
      const { data: me } = await db.from("profiles").select("role, approved").eq("id", user.id).maybeSingle();
      if (me?.role !== "therapist") return json({ error: "Hour packs are for therapists." }, 403);
      const { data: pk } = await db.from("hour_packs").select("*").eq("id", body.pack_id).eq("active", true).maybeSingle();
      if (!pk) return json({ error: "Unknown hour pack" }, 400);
      const back = SITE + (SITE.includes("?") ? "&" : "?") + "paid=1";
      const t = await ps("/transaction/initialize", "POST", { email: user.email, currency: "ZAR", amount: pk.price_cents, callback_url: back,
        metadata: { kind: "hours", pack_id: pk.id, user_id: user.id } });
      return json({ url: t.authorization_url, reference: t.reference });
    }
    if (body.action === "photos") {   // a parent buys 200 photos for one child (once-off card payment)
      const cid = body.child_id;
      if (!(await isParent(user.id, cid))) return json({ error: "Only the child's parent can buy more photos." }, 403);
      const { data: rows } = await db.from("app_settings").select("key, value").in("key", ["photo_plus", "photo_plus_cents"]);
      const val = (k: string, d: number) => parseInt(rows?.find((r: any) => r.key === k)?.value ?? String(d), 10) || d;
      const { data: ch } = await db.from("children").select("photo_limit").eq("id", cid).maybeSingle();
      if ((ch?.photo_limit ?? 0) >= val("photo_plus", 200)) return json({ error: "This board already has the bigger photo allowance. For more photos, please contact us." }, 400);
      const back = SITE + (SITE.includes("?") ? "&" : "?") + "paid=1";
      const t = await ps("/transaction/initialize", "POST", { email: user.email, currency: "ZAR", amount: val("photo_plus_cents", 34900), callback_url: back,
        metadata: { kind: "photos", child_id: cid, user_id: user.id } });
      return json({ url: t.authorization_url, reference: t.reference });
    }
    if (body.action === "start") {
      const { child_id: cid, plan_id: planId, mode } = body;
      if (!(await isParent(user.id, cid))) return json({ error: "Only the child's parent can pay for the plan." }, 403);
      const p = await planRow(planId); if (!p) return json({ error: "Unknown plan" }, 400);
      const { data: l } = await db.from("licences").select("*").eq("child_id", cid).maybeSingle();
      const back = SITE + (SITE.includes("?") ? "&" : "?") + "paid=1";
      let init: Record<string, unknown>;
      if (p.period === "lifetime") init = { amount: p.price_cents, metadata: { child_id: cid, plan_id: planId, kind: "once" } };
      else if (mode === "trial" && l?.status === "trial" && new Date(l.trial_ends) > new Date())
        init = { amount: CARD_CHECK_CENTS, channels: ["card"], metadata: { child_id: cid, plan_id: planId, kind: "trial_card" } };
      else init = { amount: p.price_cents, plan: PLAN_CODE[planId], metadata: { child_id: cid, plan_id: planId, kind: "plan_now" } };
      const t = await ps("/transaction/initialize", "POST", { email: user.email, currency: "ZAR", callback_url: back, ...init });
      return json({ url: t.authorization_url, reference: t.reference });
    }
    if (body.action === "verify") {
      const t = await ps("/transaction/verify/" + encodeURIComponent(body.reference));
      if (t.status !== "success") return json({ status: t.status });
      return json({ status: "success", result: await handleCharge(t) });
    }
    if (body.action === "cancel") {
      const cid = body.child_id;
      const { data: me } = await db.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
      if (!(await isParent(user.id, cid)) && !me?.is_admin) return json({ error: "Only the child's parent or an admin can cancel." }, 403);
      const { data: l } = await db.from("licences").select("*").eq("child_id", cid).maybeSingle();
      if (l?.paystack_sub) {
        let token = l.paystack_token; if (!token) token = (await ps("/subscription/" + l.paystack_sub)).email_token;
        await ps("/subscription/disable", "POST", { code: l.paystack_sub, token });
      }
      await db.from("licences").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("child_id", cid);
      return json({ ok: true });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
