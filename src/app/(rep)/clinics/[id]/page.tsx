import Link from "next/link";
import { notFound } from "next/navigation";

import { ClinicStatusBadge } from "@/components/rep/clinic-status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

type ClinicDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClinicDetailPage({
  params,
}: ClinicDetailPageProps) {
  const { id } = await params;
  await requireRole("rep");
  const supabase = await createClient();

  const { data: clinic } = await supabase
    .from("clinics")
    .select("*")
    .eq("id", id)
    .single();

  if (!clinic) notFound();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, placed_at, status, total_cents")
    .eq("clinic_id", id)
    .order("placed_at", { ascending: false })
    .limit(10);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{clinic.name}</h1>
          <div className="mt-2">
            <ClinicStatusBadge status={clinic.status} />
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/clinics/${id}/edit`}>Edit</Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>{clinic.address ?? "No address"}</p>
            <p>{clinic.phone ?? "No phone"}</p>
            <p>{clinic.email ?? "No email"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {clinic.notes ?? "No notes yet."}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order history</CardTitle>
          <CardDescription>Recent orders for this clinic</CardDescription>
        </CardHeader>
        <CardContent>
          {orders && orders.length > 0 ? (
            <ul className="divide-y text-sm">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between py-3"
                >
                  <span>
                    {new Date(order.placed_at).toLocaleDateString()} ·{" "}
                    {order.status}
                  </span>
                  <span>{formatCurrency(order.total_cents)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No orders recorded.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
