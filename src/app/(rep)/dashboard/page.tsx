import { Building2, Package, TrendingUp } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function RepDashboardPage() {
  const profile = await requireRole("rep");
  const supabase = await createClient();

  const [{ count: clinicCount }, { count: productCount }, { data: recentOrders }] =
    await Promise.all([
      supabase
        .from("clinics")
        .select("*", { count: "exact", head: true })
        .eq("rep_id", profile.id),
      supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("rep_id", profile.id)
        .eq("is_active", true),
      supabase
        .from("orders")
        .select("id, placed_at, total_cents, clinics(name)")
        .order("placed_at", { ascending: false })
        .limit(5),
    ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back{profile.full_name ? `, ${profile.full_name}` : ""}.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Clinics</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{clinicCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{productCount ?? 0}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Recent orders</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{recentOrders?.length ?? 0}</p>
            <CardDescription className="mt-1">Last 5 shown below</CardDescription>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Latest orders across your clinics</CardDescription>
        </CardHeader>
        <CardContent>
          {recentOrders && recentOrders.length > 0 ? (
            <ul className="divide-y text-sm">
              {recentOrders.map((order) => {
                const clinic = order.clinics as { name: string } | null;
                return (
                  <li
                    key={order.id}
                    className="flex items-center justify-between py-3"
                  >
                    <span>{clinic?.name ?? "Unknown clinic"}</span>
                    <span className="text-muted-foreground">
                      ${(order.total_cents / 100).toFixed(2)}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No orders yet. Log orders for your clinics to see activity here.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
