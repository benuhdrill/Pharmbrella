"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionResult } from "@/lib/actions";

type AuthFormProps = {
  action: (
    prev: ActionResult<null> | undefined,
    formData: FormData
  ) => Promise<ActionResult<null>>;
  submitLabel: string;
  children?: React.ReactNode;
  redirect?: string;
};

export function AuthForm({
  action,
  submitLabel,
  children,
  redirect,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-4">
      {redirect ? <input type="hidden" name="redirect" value={redirect} /> : null}
      {children}
      {state && !state.ok ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Please wait…" : submitLabel}
      </Button>
    </form>
  );
}

export function AuthField({
  id,
  label,
  type = "text",
  name,
  required = true,
  autoComplete,
}: {
  id: string;
  label: string;
  type?: string;
  name: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
      />
    </div>
  );
}
