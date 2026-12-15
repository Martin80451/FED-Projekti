"use client";

import Link from "next/link";
import { useComics } from "@/components/ComicsProvider";
import { useCustomers } from "@/components/CustomersProvider";
import { PageShell, uiStyles } from "@/components/ui";

const workspaceLinks = [
  {
    href: "/comics",
    title: "Comic catalogue",
    description: "Browse, add, and update the store catalogue.",
    icon: "C",
  },
  {
    href: "/customers",
    title: "Customer accounts",
    description: "Manage customer details and memberships.",
    icon: "U",
  },
  {
    href: "/orders",
    title: "Orders",
    description: "Review current orders and update their status.",
    icon: "O",
  },
] as const;

export default function Home() {
  const { comics, isLoading: comicsLoading } = useComics();
  const { customers, isLoading: customersLoading } = useCustomers();

  return (
    <PageShell ariaLabel="Employee dashboard">
      <section className="overflow-hidden rounded-2xl border border-primary-border bg-primary-subtle">
        <div className="px-6 py-10 sm:px-10 sm:py-12">
          <span className={uiStyles.workspaceBadge}>Employee workspace</span>
          <h1 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Welcome back, Alex
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-text-secondary">
            Keep the catalogue, customer accounts, and daily orders moving from
            one place.
          </p>
        </div>
      </section>

      <section aria-labelledby="overview-heading" className="mt-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Today
            </p>
            <h2
              className="mt-1 text-xl font-semibold tracking-tight"
              id="overview-heading"
            >
              Workspace overview
            </h2>
          </div>
          <p className="text-sm text-text-subtle">Live store data</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <article className={uiStyles.panel}>
            <div className="p-5">
              <p className="text-sm font-medium text-text-muted">
                Comic titles
              </p>
              <p className="mt-2 text-3xl font-bold">
                {comicsLoading ? "…" : comics.length}
              </p>
              <Link
                className={`${uiStyles.link} mt-4 inline-block`}
                href="/comics"
              >
                View catalogue
              </Link>
            </div>
          </article>
          <article className={uiStyles.panel}>
            <div className="p-5">
              <p className="text-sm font-medium text-text-muted">
                Customer accounts
              </p>
              <p className="mt-2 text-3xl font-bold">
                {customersLoading ? "…" : customers.length}
              </p>
              <Link
                className={`${uiStyles.link} mt-4 inline-block`}
                href="/customers"
              >
                View customers
              </Link>
            </div>
          </article>
        </div>
      </section>

      <section aria-labelledby="quick-links-heading" className="mt-10">
        <h2
          className="text-xl font-semibold tracking-tight"
          id="quick-links-heading"
        >
          Quick links
        </h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {workspaceLinks.map(({ href, title, description, icon }) => (
            <Link
              className="group rounded-xl border border-border bg-surface p-5 shadow-sm transition-colors hover:border-primary-border hover:bg-primary-subtle"
              href={href}
              key={href}
            >
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-lg bg-primary-subtle text-sm font-bold text-primary-subtle-foreground group-hover:bg-surface"
              >
                {icon}
              </span>
              <h3 className="mt-5 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-text-muted">
                {description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
