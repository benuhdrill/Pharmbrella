import Link from "next/link";

import { AuthField, AuthForm } from "@/components/shared/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { signUpRep } from "@/lib/auth-actions";

export default function SignupPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create rep account</CardTitle>
        <CardDescription>
          Self-register as a pharmaceutical sales representative
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm action={signUpRep} submitLabel="Create account">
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
          Clinic user? Use the invite link from your rep.{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
