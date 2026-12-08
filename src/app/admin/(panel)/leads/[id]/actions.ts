"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { LeadStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { STATUS_KEYS } from "@/lib/lead-status";

export async function updateLead(id: string, form: FormData) {
  await requireAdmin();
  const status = String(form.get("status"));
  await prisma.lead.update({
    where: { id },
    data: {
      ...(STATUS_KEYS.includes(status as LeadStatus) ? { status: status as LeadStatus } : {}),
      internalNotes: String(form.get("internalNotes") ?? "").slice(0, 10000) || null,
    },
  });
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin/leads");
}

export async function deleteLead(id: string) {
  await requireAdmin();
  await prisma.lead.delete({ where: { id } });
  revalidatePath("/admin/leads");
  redirect("/admin/leads");
}
