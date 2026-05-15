import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireRole } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

export default async function ClinicOrdersPage() {
  const profile = await requireRole("clinic_user");
  const supabase = await createClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, placed_at, status, total_cents")
    .eq("clinic_id", profile.clinic_id!)
    .order("placed_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground">Order history for your clinic</p>
      </div>

      {orders && orders.length > 0 ? (
        <div className="rounded-md border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    {new Date(order.placed_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="capitalize">{order.status}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(order.total_cents)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed p-12 text-center text-muted-foreground">
          No orders on file yet.
        </div>
      )}
    </div>
  );
}
