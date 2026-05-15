import Link from "next/link";
import { LogOut, Umbrella } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth-actions";

export type NavItem = {
  href: string;
  label: string;
};

type AppShellProps = {
  title: string;
  navItems: NavItem[];
  children: React.ReactNode;
};

export function AppShell({ title, navItems, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href={navItems[0]?.href ?? "/"} className="flex items-center gap-2 font-semibold">
            <Umbrella className="h-5 w-5 text-primary" />
            Pharmbrella
          </Link>
          <span className="text-sm text-muted-foreground">{title}</span>
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm">
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8">
        <nav className="hidden w-48 shrink-0 md:block">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "block rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
