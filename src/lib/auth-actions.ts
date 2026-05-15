"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { actionError, actionSuccess, type ActionResult } from "@/lib/actions";
import { createClient } from "@/lib/supabase/server";
import { dashboardPathForRole } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const repSignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(1),
});

const clinicSignupSchema = repSignupSchema.extend({
  inviteToken: z.string().min(1),
});

export async function signIn(
  _prev: ActionResult<null> | undefined,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return actionError("Invalid email or password.");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return actionError(error.message);
  }

  const redirectTo = formData.get("redirect")?.toString();
  if (redirectTo && redirectTo.startsWith("/")) {
    redirect(redirectTo);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return actionError("Sign in failed. Please try again.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  redirect(dashboardPathForRole(profile?.role ?? "rep"));
}

export async function signUpRep(
  _prev: ActionResult<null> | undefined,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = repSignupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
  });

  if (!parsed.success) {
    return actionError("Please check your details and try again.");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        role: "rep",
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return actionError(error.message);
  }

  redirect("/dashboard");
}

export async function signUpClinicUser(
  _prev: ActionResult<null> | undefined,
  formData: FormData
): Promise<ActionResult<null>> {
  const parsed = clinicSignupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    inviteToken: formData.get("inviteToken"),
  });

  if (!parsed.success) {
    return actionError("Please check your details and try again.");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        role: "clinic_user",
        full_name: parsed.data.fullName,
        invite_token: parsed.data.inviteToken,
      },
    },
  });

  if (error) {
    return actionError(error.message);
  }

  redirect("/clinic/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function getInviteClinicName(
  token: string
): Promise<ActionResult<{ clinicName: string }>> {
  const supabase = await createClient();
  const { data: invite, error } = await supabase
    .from("clinic_invites")
    .select("clinic_id, clinics(name)")
    .eq("token", token)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .single();

  if (error || !invite) {
    return actionError("This invite link is invalid or has expired.");
  }

  const clinic = invite.clinics as { name: string } | null;
  if (!clinic?.name) {
    return actionError("Clinic not found for this invite.");
  }

  return actionSuccess({ clinicName: clinic.name });
}
