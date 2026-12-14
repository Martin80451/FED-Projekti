"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();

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
              className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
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
      </nav>
    </header>
  );
}
