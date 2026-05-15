import Link from "next/link";
import { notFound } from "next/navigation";

import { AuthField, AuthForm } from "@/components/shared/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getInviteClinicName, signUpClinicUser } from "@/lib/auth-actions";

type InviteSignupPageProps = {
  params: Promise<{ token: string }>;
};

export default async function InviteSignupPage({
  params,
}: InviteSignupPageProps) {
  const { token } = await params;
  const invite = await getInviteClinicName(token);

  if (!invite.ok) {
    notFound();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Join {invite.data.clinicName}</CardTitle>
        <CardDescription>
          Create your clinic portal account using your invite link
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm action={signUpClinicUser} submitLabel="Create account">
          <input type="hidden" name="inviteToken" value={token} />
          <AuthField
            id="fullName"
            name="fullName"
            label="Full name"
            autoComplete="name"
          />
          <AuthField
            id="email"
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
          />
          <AuthField
            id="password"
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
          />
        </AuthForm>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Link href="/login" className="text-primary hover:underline">
            Already have an account? Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
