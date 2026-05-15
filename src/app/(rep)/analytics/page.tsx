import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ClinicsByStatusChart } from "@/components/rep/clinics-by-status-chart";

export default async function AnalyticsPage() {
  const profile = await requireRole("rep");
  const supabase = await createClient();

  const { data: clinics } = await supabase
    .from("clinics")
    .select("status")
    .eq("rep_id", profile.id);

  const statusCounts = (clinics ?? []).reduce(
    (acc, clinic) => {
      acc[clinic.status] = (acc[clinic.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const chartData = [
    { status: "active", count: statusCounts.active ?? 0 },
    { status: "prospect", count: statusCounts.prospect ?? 0 },
    { status: "inactive", count: statusCounts.inactive ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Insights across your clinic book and catalog.
        </p>
      </div>
      <ClinicsByStatusChart data={chartData} />
    </div>
  );
}
