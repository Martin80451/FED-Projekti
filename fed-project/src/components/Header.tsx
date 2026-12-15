"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

type HeaderProps = {
  userName?: string | null;
};

export function Header({ userName = "Alex Johnson" }: HeaderProps) {
  const pathname = usePathname();
  const { token } = useAuth();

  const links = [
    { href: "/", label: "Dashboard" },
    { href: "/comics", label: "Comics" },
    { href: "/customers", label: "Customers" },
    { href: "/orders", label: "Orders" },
  ];

  return (
    <header className="border-b border-border bg-surface">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-6 py-3 sm:px-10"
      >
        {links.map(({ href, label }) => {
          const isActive = pathname === href;

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-11 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary-subtle text-primary-subtle-foreground"
                  : "text-text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
              href={href}
              key={href}
            >
              {label}
            </Link>
          );
        })}
        <div className="ml-auto flex shrink-0 items-center">
          {token ? (
            <span
              className="px-3 py-2 text-sm font-medium text-text-secondary"
            >
              {userName}
            </span>
          ) : (
            <Link
              aria-current={pathname === "/login" ? "page" : undefined}
              className={`inline-flex min-h-11 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                pathname === "/login"
                  ? "bg-primary-subtle text-primary-subtle-foreground"
                  : "text-text-muted hover:bg-surface-muted hover:text-foreground"
              }`}
              href="/login"
            >
              Log in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
