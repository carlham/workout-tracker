"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/states";
import { useAuth } from "@/features/auth/auth-provider";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/sessions", label: "Sessions" },
  { href: "/templates", label: "Templates" },
  { href: "/exercises", label: "Exercises" },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Authentication gate and navigation for every signed-in page. */
export function AppShell({ children }: { children: ReactNode }) {
  const { status, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "anonymous") router.replace("/login");
  }, [status, router]);

  if (status !== "authenticated" || !user) {
    return <LoadingState label="Loading your account…" />;
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b-2 border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
          <Link href="/" className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
            Workout<span className="text-primary">/</span>Log
          </Link>
          <nav aria-label="Main" className="flex flex-1 gap-1 overflow-x-auto">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(pathname, link.href) ? "page" : undefined}
                className={cn(
                  "border-b-2 border-transparent px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-widest hover:border-foreground/40",
                  isActive(pathname, link.href) && "border-primary text-primary hover:border-primary",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <span className="label hidden sm:inline">{user.username}</span>
            <Button variant="secondary" size="sm" onClick={() => logout()}>
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </>
  );
}
