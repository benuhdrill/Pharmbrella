import Link from "next/link";

import { AuthField, AuthForm } from "@/components/shared/auth-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { signIn } from "@/lib/auth-actions";

type LoginPageProps = {
  searchParams: Promise<{ redirect?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect: redirectTo } = await searchParams;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>Sign in to your Pharmbrella account</CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm
          action={signIn}
          submitLabel="Sign in"
          redirect={redirectTo}
        >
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
            autoComplete="current-password"
          />
        </AuthForm>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          New rep?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
