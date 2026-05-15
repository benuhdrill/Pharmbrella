"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { actionError, type ActionResult } from "@/lib/actions";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const clinicSchema = z.object({
  name: z.string().min(1, "Clinic name is required"),
  status: z.enum(["active", "prospect", "inactive"]),
  address: z.string().optional(),
  phone: z.string().optional(),
  // Allow empty string (cleared field) or a valid email
  email: z.union([z.string().email("Invalid email address"), z.literal("")]).optional(),
  notes: z.string().optional(),
});

function parseClinicFormData(formData: FormData) {
  return clinicSchema.safeParse({
    name: formData.get("name"),
    status: formData.get("status"),
    address: formData.get("address") || undefined,
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || undefined,
    notes: formData.get("notes") || undefined,
  });
}

// Convert empty strings to null before writing to the database
function toDbValues(data: z.infer<typeof clinicSchema>) {
  return {
    name: data.name,
    status: data.status,
    address: data.address || null,
    phone: data.phone || null,
    email: data.email || null,
    notes: data.notes || null,
  };
}

export async function createClinic(
  _prev: ActionResult<null> | undefined,
  formData: FormData
): Promise<ActionResult<null>> {
  const profile = await requireRole("rep");
  const parsed = parseClinicFormData(formData);

  if (!parsed.success) {
    return actionError(parsed.error.issues[0].message);
  }

  const supabase = await createClient();
  const { data: clinic, error } = await supabase
    .from("clinics")
    .insert({ ...toDbValues(parsed.data), rep_id: profile.id })
    .select("id")
    .single();

  if (error || !clinic) {
    return actionError("Failed to create clinic. Please try again.");
  }

  revalidatePath("/clinics");
  redirect(`/clinics/${clinic.id}`);
}

export async function updateClinic(
  _prev: ActionResult<null> | undefined,
  formData: FormData
): Promise<ActionResult<null>> {
  const profile = await requireRole("rep");

  const clinicId = formData.get("clinicId")?.toString();
  if (!clinicId) {
    return actionError("Clinic ID is missing.");
  }

  const parsed = parseClinicFormData(formData);
  if (!parsed.success) {
    return actionError(parsed.error.issues[0].message);
  }

  const supabase = await createClient();
  // The .eq("rep_id", profile.id) check here mirrors the RLS policy —
  // belt-and-suspenders to ensure a rep can't edit another rep's clinic.
  const { error } = await supabase
    .from("clinics")
    .update(toDbValues(parsed.data))
    .eq("id", clinicId)
    .eq("rep_id", profile.id);

  if (error) {
    return actionError("Failed to update clinic. Please try again.");
  }

  revalidatePath("/clinics");
  revalidatePath(`/clinics/${clinicId}`);
  redirect(`/clinics/${clinicId}`);
}
