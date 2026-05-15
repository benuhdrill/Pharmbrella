import { AppShell } from "@/components/shared/app-shell";
import { requireRole } from "@/lib/auth";

const repNav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/clinics", label: "Clinics" },
  { href: "/products", label: "Products" },
  { href: "/analytics", label: "Analytics" },
];

export default async function RepLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("rep");

  return (
    <AppShell title="Rep workspace" navItems={repNav}>
      {children}
    </AppShell>
  );
}
