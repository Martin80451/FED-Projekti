"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCustomers } from "@/components/CustomersProvider";

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";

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
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
            Employee workspace
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Customers
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Browse and manage customer accounts.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Employee
              </span>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {visibleCustomers.length} of {customers.length}{" "}
                {customers.length === 1 ? "customer" : "customers"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            Sample customer data is stored in this workspace only and resets
            when you reload. Backend and role authorization are not connected
            yet.
          </p>
        </div>

        <section
          aria-label="Customer filters"
          className="mb-5 grid gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:grid-cols-3"
        >
          <label className={labelClassName}>
            Search customers
            <input
              className={fieldClassName}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name, email, or customer ID"
              type="search"
              value={search}
            />
          </label>
          <label className={labelClassName}>
            Membership status
            <select
              className={fieldClassName}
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
              className="w-full rounded-md bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700"
              href="/customers/new"
            >
              Add customer
            </Link>
          </div>
        </section>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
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
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {visibleCustomers.length > 0 ? (
                  visibleCustomers.map((customer) => (
                    <tr
                      className="text-zinc-700 dark:text-zinc-300"
                      key={customer.UserId}
                    >
                      <td className="px-6 py-4">{customer.UserId}</td>
                      <th
                        className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100"
                        scope="row"
                      >
                        <Link
                          className="text-left hover:text-indigo-600 hover:underline dark:hover:text-indigo-400"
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
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        No customers match these filters
                      </p>
                      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                        Try changing your search or membership status.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
