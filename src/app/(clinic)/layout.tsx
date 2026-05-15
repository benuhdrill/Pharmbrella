import { AppShell } from "@/components/shared/app-shell";
import { requireRole } from "@/lib/auth";

const clinicNav = [
  { href: "/clinic/dashboard", label: "Dashboard" },
  { href: "/clinic/catalog", label: "Catalog" },
  { href: "/clinic/orders", label: "Orders" },
];

export default async function ClinicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("clinic_user");

  return (
    <AppShell title="Clinic portal" navItems={clinicNav}>
      {children}
    </AppShell>
  );
}
