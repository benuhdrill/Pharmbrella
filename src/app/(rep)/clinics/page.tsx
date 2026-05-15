import Link from "next/link";

import { ClinicStatusBadge } from "@/components/rep/clinic-status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function ClinicsPage() {
  const profile = await requireRole("rep");
  const supabase = await createClient();

  const { data: clinics } = await supabase
    .from("clinics")
    .select("id, name, status, email, phone, created_at")
    .eq("rep_id", profile.id)
    .order("name");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Clinics</h1>
          <p className="text-muted-foreground">
            Manage your clinic accounts and prospects.
          </p>
        </div>
        <Button asChild>
          <Link href="/clinics/new">Add clinic</Link>
        </Button>
      </div>

      {clinics && clinics.length > 0 ? (
        <div className="rounded-md border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Contact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clinics.map((clinic) => (
                <TableRow key={clinic.id}>
                  <TableCell>
                    <Link
                      href={`/clinics/${clinic.id}`}
                      className="font-medium hover:underline"
                    >
                      {clinic.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <ClinicStatusBadge status={clinic.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {clinic.email ?? clinic.phone ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-muted-foreground">
            No clinics yet. Add your first clinic to get started.
          </p>
          <Button className="mt-4" asChild>
            <Link href="/clinics/new">Add clinic</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
