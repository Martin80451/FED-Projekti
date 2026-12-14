"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCustomers } from "@/components/CustomersProvider";
import { PageShell, uiStyles } from "@/components/ui";

export default function CustomersPage() {
  const { customers } = useCustomers();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const membershipStatuses = useMemo(
    () =>
      [...new Set(customers.map((customer) => customer.MembershipStatus))].sort(),
    [customers],
  );
  const visibleCustomers = customers.filter((customer) => {
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch =
      !query ||
      [customer.UserId, customer.Name, customer.Email].some((value) =>
        value.toLocaleLowerCase().includes(query),
      );

    return (
      matchesSearch &&
      (!statusFilter || customer.MembershipStatus === statusFilter)
    );
  });

  return (
    <PageShell>
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Employee workspace
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Customers
              </h1>
              <p className="mt-2 text-text-muted">
                Browse and manage customer accounts.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={uiStyles.workspaceBadge}>
                Employee
              </span>
              <p className="text-sm text-text-subtle">
                {visibleCustomers.length} of {customers.length}{" "}
                {customers.length === 1 ? "customer" : "customers"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-text-subtle">
            Sample customer data is stored in this workspace only and resets
            when you reload. Backend and role authorization are not connected
            yet.
          </p>
        </div>

        <section
          aria-label="Customer filters"
          className="mb-5 grid gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-3"
        >
          <label className={uiStyles.label}>
            Search customers
            <input
              className={uiStyles.field}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name, email, or customer ID"
              type="search"
              value={search}
            />
          </label>
          <label className={uiStyles.label}>
            Membership status
            <select
              className={uiStyles.field}
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              <option value="">All statuses</option>
              {membershipStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <Link
              className={`${uiStyles.primaryButton} w-full text-center`}
              href="/customers/new"
            >
              Add customer
            </Link>
          </div>
        </section>

        <div className={uiStyles.tablePanel}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wide text-text-subtle">
                <tr>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Customer ID
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Name
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Email
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Role
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Membership status
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Owned books
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {visibleCustomers.length > 0 ? (
                  visibleCustomers.map((customer) => (
                    <tr
                      className="text-text-secondary"
                      key={customer.UserId}
                    >
                      <td className="px-6 py-4">{customer.UserId}</td>
                      <th
                        className="px-6 py-4 font-medium text-foreground"
                        scope="row"
                      >
                        <Link
                          className="text-left hover:text-primary hover:underline"
                          href={`/customers/${customer.UserId}`}
                        >
                          {customer.Name}
                        </Link>
                      </th>
                      <td className="px-6 py-4">{customer.Email}</td>
                      <td className="px-6 py-4">{customer.Role}</td>
                      <td className="px-6 py-4">
                        {customer.MembershipStatus}
                      </td>
                      <td className="px-6 py-4">
                        {customer.OwnedBooks.length > 0
                          ? customer.OwnedBooks.join(", ")
                          : "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-16 text-center" colSpan={6}>
                      <p className="font-medium text-foreground">
                        No customers match these filters
                      </p>
                      <p className="mt-1 text-text-subtle">
                        Try changing your search or membership status.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
    </PageShell>
  );
}
