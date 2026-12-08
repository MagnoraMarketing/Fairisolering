import { prisma } from "@/lib/db";

/** CSV-eksport af leads (beskyttet af middleware) */
export async function GET() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  const cols = ["createdAt", "status", "name", "phone", "email", "address", "services", "wallType", "wallAreaM2", "atticAreaM2", "priceLow", "priceHigh", "source", "marketingConsent", "message"] as const;
  const esc = (v: unknown) => `"${String(Array.isArray(v) ? v.join(" + ") : v instanceof Date ? v.toISOString() : (v ?? "")).replace(/"/g, '""')}"`;
  const csv = [cols.join(";"), ...leads.map((l) => cols.map((c) => esc(l[c])).join(";"))].join("\n");
  return new Response("﻿" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
