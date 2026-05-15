import { Mail, Phone, User } from "lucide-react";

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

export default async function ClinicDashboardPage() {
  const profile = await requireRole("clinic_user");
  const supabase = await createClient();

  const { data: clinic } = await supabase
    .from("clinics")
    .select("name, rep_id")
    .eq("id", profile.clinic_id!)
    .single();

  const { data: rep } = clinic?.rep_id
    ? await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", clinic.rep_id)
        .single()
    : { data: null };

  const { data: recentOrders } = await supabase
    .from("orders")
    .select("id, placed_at, status, total_cents")
    .eq("clinic_id", profile.clinic_id!)
    .order("placed_at", { ascending: false })
    .limit(5);

  const { data: products } = await supabase
    .from("products")
    .select("id, name, price_cents, category")
    .eq("is_active", true)
    .limit(4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {clinic?.name ?? "Your clinic"}
        </h1>
        <p className="text-muted-foreground">Clinic portal home</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Your rep
          </CardTitle>
          <CardDescription>Assigned pharmaceutical representative</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p className="font-medium">{rep?.full_name ?? "Assigned rep"}</p>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Mail className="h-4 w-4" />
            Contact your rep for orders and samples
          </p>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Phone className="h-4 w-4" />
            Details available from your rep directly
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent orders</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders && recentOrders.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {recentOrders.map((order) => (
                  <li key={order.id} className="flex justify-between">
                    <span>
                      {new Date(order.placed_at).toLocaleDateString()} ·{" "}
                      {order.status}
                    </span>
                    <span>{formatCurrency(order.total_cents)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Featured products</CardTitle>
          </CardHeader>
          <CardContent>
            {products && products.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {products.map((product) => (
                  <li key={product.id} className="flex justify-between">
                    <span>{product.name}</span>
                    <span>{formatCurrency(product.price_cents)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No products in catalog yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
