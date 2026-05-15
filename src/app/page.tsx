import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Umbrella } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { dashboardPathForRole, getProfile } from "@/lib/auth";

export default async function HomePage() {
  const profile = await getProfile();

  if (profile) {
    redirect(dashboardPathForRole(profile.role));
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/40">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-6">
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Umbrella className="h-6 w-6 text-primary" />
          Pharmbrella
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" asChild>
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Get started</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-12">
        <section className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Sales enablement for pharma reps &amp; clinics
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Manage your clinic book, showcase products, and give clinics a
            simple portal to browse catalogs and track orders.
          </p>
          <Button size="lg" className="mt-8" asChild>
            <Link href="/signup">
              Start as a rep
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </section>

        <section className="mt-20 grid gap-6 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>For sales reps</CardTitle>
              <CardDescription>
                Lightweight CRM, product catalog, and analytics on your book of
                business.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                <li>Manage clinic accounts</li>
                <li>Curate your product catalog</li>
                <li>View performance charts</li>
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>For clinics</CardTitle>
              <CardDescription>
                Browse your rep&apos;s catalog and view order history in one
                place.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                <li>See your assigned rep</li>
                <li>Browse available products</li>
                <li>Review past orders</li>
              </ul>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
