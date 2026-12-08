import "server-only";
import type { Lead } from "@prisma/client";
import { site } from "@/config/site";
import type { CalcResult } from "@/lib/pricing/engine";

/**
 * Leadnotifikation. Prioritet: Resend → SMTP → log. Valgfri webhook (CRM/Slack/Zapier).
 * Fejl i notifikation må aldrig få leadet til at gå tabt – leadet er gemt før dette kaldes.
 */

const kr = (n?: number | null) => (n == null ? "–" : `${Math.round(n).toLocaleString("da-DK")} kr.`);
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const SERVICE_LABELS: Record<string, string> = { hulmur: "Hulmursisolering", loft: "Loftisolering", efterisolering: "Efterisolering" };

async function sendMail(to: string, subject: string, html: string, replyTo?: string) {
  const from = process.env.MAIL_FROM || `${site.name} <noreply@${site.domain}>`;
  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html, reply_to: replyTo }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
    return;
  }
  if (process.env.SMTP_HOST) {
    const nodemailer = await import("nodemailer");
    const t = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await t.sendMail({ from, to, subject, html, replyTo });
    return;
  }
  throw new Error(`Ingen mailudbyder konfigureret (RESEND_API_KEY eller SMTP_HOST) – mail til ${to} ikke sendt: "${subject}"`);
}

function leadHtml(lead: Lead) {
  const calc = lead.calculation as unknown as { result?: CalcResult } | null;
  const r = calc?.result;
  const bbr = (lead.bbrConfirmed ?? {}) as Record<string, unknown>;
  const rows: [string, string][] = [
    ["Navn", lead.name],
    ["Telefon", `<a href="tel:${esc(lead.phone)}">${esc(lead.phone)}</a>`],
    ["E-mail", `<a href="mailto:${esc(lead.email)}">${esc(lead.email)}</a>`],
    ["Adresse", esc(lead.address ?? "–")],
    ["Ønsker", esc(lead.services.map((s) => SERVICE_LABELS[s] ?? s).join(", ") || "–")],
    ["Vægtype", esc(lead.wallType ?? "–")],
    ["Byggeår / etager", `${esc(bbr.yearBuilt ?? "–")} / ${esc(bbr.floors ?? "–")}`],
    ["Boligareal / bebygget", `${esc(bbr.livingArea ?? "–")} m² / ${esc(bbr.footprintArea ?? "–")} m²`],
    ["Ydervæg (est.)", lead.wallAreaM2 ? `${Math.round(lead.wallAreaM2)} m²` : "–"],
    ["Loft (est.)", lead.atticAreaM2 ? `${Math.round(lead.atticAreaM2)} m²` : "–"],
    ["Vejledende pris", lead.priceLow ? `${kr(lead.priceLow)} – ${kr(lead.priceHigh)}` : "–"],
    ["Fradrag (skøn)", r ? `${kr(r.fradrag.value)} (${r.fradrag.adults} voksne)` : "–"],
    ["Kommentar", esc(lead.message ?? "–")],
    ["Kilde", esc(`${lead.source}${lead.pagePath ? ` (${lead.pagePath})` : ""}`)],
    ["Markedsføringssamtykke", lead.marketingConsent ? "Ja" : "Nej"],
  ];
  return `<div style="font-family:system-ui,sans-serif;max-width:620px">
<h2 style="color:#1f3d2f;margin:0 0 12px">Nyt lead fra fairisolering.dk</h2>
<table cellpadding="8" style="border-collapse:collapse;width:100%;font-size:14px">
${rows.map(([k, v]) => `<tr><td style="border-bottom:1px solid #eee;color:#666;width:200px">${k}</td><td style="border-bottom:1px solid #eee">${k === "Navn" ? esc(v) : v}</td></tr>`).join("")}
</table>
<p style="margin-top:18px"><a href="${site.url}/admin/leads/${lead.id}" style="background:#1f3d2f;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none">Åbn lead i admin</a></p></div>`;
}

function customerHtml(lead: Lead) {
  return `<div style="font-family:system-ui,sans-serif;max-width:560px;color:#1b1d1a">
<h2 style="color:#1f3d2f">Tak for din henvendelse, ${esc(lead.name.split(" ")[0])}</h2>
<p>Vi har modtaget din forespørgsel${lead.address ? ` vedrørende <strong>${esc(lead.address)}</strong>` : ""} og kontakter dig hurtigst muligt – typisk inden for én hverdag.</p>
${lead.priceLow ? `<p>Din vejledende pris: <strong>${kr(lead.priceLow)} – ${kr(lead.priceHigh)}</strong> inkl. moms. Prisen er vejledende; den endelige pris fremgår af et skriftligt tilbud efter en faglig vurdering.</p>` : ""}
<p>Venlig hilsen<br/>${site.name}${site.phone ? `<br/>${esc(site.phone)}` : ""}</p>
<p style="font-size:12px;color:#888">Du modtager denne mail, fordi du har udfyldt en formular på ${site.domain}. Læs hvordan vi behandler dine oplysninger: ${site.url}/privatlivspolitik</p></div>`;
}

/** Returnerer true, hvis virksomheden faktisk har fået leadet (mail eller webhook). */
export async function notifyNewLead(lead: Lead) {
  const tasks: Promise<unknown>[] = [];
  const ownerTasks: Promise<unknown>[] = [];
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (to) ownerTasks.push(sendMail(to, `Nyt lead: ${lead.name}${lead.address ? ` – ${lead.address}` : ""}`, leadHtml(lead), lead.email));
  if (process.env.SEND_CUSTOMER_CONFIRMATION !== "false") tasks.push(sendMail(lead.email, `Tak for din henvendelse – ${site.name}`, customerHtml(lead), site.email));
  if (process.env.LEAD_WEBHOOK_URL) {
    ownerTasks.push(
      fetch(process.env.LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "lead.created", lead: { ...lead, adminUrl: `${site.url}/admin/leads/${lead.id}` } }),
        signal: AbortSignal.timeout(8000),
      }).then((r) => { if (!r.ok) throw new Error(`Webhook ${r.status}`); }),
    );
  }
  const [owner, other] = await Promise.all([Promise.allSettled(ownerTasks), Promise.allSettled(tasks)]);
  [...owner, ...other].forEach((r) => r.status === "rejected" && console.error("[notify]", r.reason instanceof Error ? r.reason.message : r.reason));
  return owner.some((r) => r.status === "fulfilled");
}
