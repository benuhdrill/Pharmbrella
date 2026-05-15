import { Badge } from "@/components/ui/badge";
import type { ClinicStatus } from "@/types/database";

const labels: Record<ClinicStatus, string> = {
  active: "Active",
  prospect: "Prospect",
  inactive: "Inactive",
};

const variants: Record<
  ClinicStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  active: "default",
  prospect: "secondary",
  inactive: "outline",
};

export function ClinicStatusBadge({ status }: { status: ClinicStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}
