import { notFound } from "next/navigation";

import { ClinicForm } from "@/components/rep/clinic-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateClinic } from "@/lib/actions/clinics";

type EditClinicPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditClinicPage({ params }: EditClinicPageProps) {
  const { id } = await params;
  const profile = await requireRole("rep");
  const supabase = await createClient();

  // Fetch only clinics owned by this rep — returns nothing if the ID belongs to another rep
  const { data: clinic } = await supabase
    .from("clinics")
    .select("*")
    .eq("id", id)
    .eq("rep_id", profile.id)
    .single();

  if (!clinic) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit clinic</h1>
        <p className="text-muted-foreground">{clinic.name}</p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Clinic details</CardTitle>
        </CardHeader>
        <CardContent>
          <ClinicForm
            action={updateClinic}
            defaultValues={clinic}
            submitLabel="Save changes"
            cancelHref={`/clinics/${id}`}
          />
        </CardContent>
      </Card>
    </div>
  );
}
