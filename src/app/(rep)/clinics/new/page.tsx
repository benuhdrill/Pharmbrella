import { ClinicForm } from "@/components/rep/clinic-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { createClinic } from "@/lib/actions/clinics";

export default async function NewClinicPage() {
  await requireRole("rep");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add clinic</h1>
        <p className="text-muted-foreground">
          Add a new clinic or prospect to your account.
        </p>
      </div>

      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Clinic details</CardTitle>
        </CardHeader>
        <CardContent>
          <ClinicForm
            action={createClinic}
            submitLabel="Create clinic"
            cancelHref="/clinics"
          />
        </CardContent>
      </Card>
    </div>
  );
}
