"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCustomers, type Customer } from "@/components/CustomersProvider";

type CustomerForm = Omit<Customer, "UserId" | "Role" | "OwnedBooks"> & {
  OwnedBooks: string;
};

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export default function NewCustomerPage() {
  const { addCustomer } = useCustomers();
  const router = useRouter();
  const [form, setForm] = useState<CustomerForm>({
    Name: "",
    Email: "",
    MembershipStatus: "Active",
    OwnedBooks: "",
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    addCustomer({
      Name: String(formData.get("Name")).trim(),
      Email: String(formData.get("Email")).trim(),
      Role: "Customer",
      MembershipStatus: String(formData.get("MembershipStatus")),
      OwnedBooks: String(formData.get("OwnedBooks"))
        .split(",")
        .map((book) => book.trim())
        .filter(Boolean),
    });
    router.push("/customers");
  }

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <Link
          className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          href="/customers"
        >
          Back to customers
        </Link>
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              Employee workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Add a customer
            </h1>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              Enter the details for the new customer.
            </p>
          </div>
          <form
            aria-label="Add customer form"
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={handleSubmit}
          >
            <label className={labelClassName}>
              Name
              <input
                autoComplete="name"
                className={fieldClassName}
                name="Name"
                onChange={(event) =>
                  setForm({ ...form, Name: event.target.value })
                }
                required
                value={form.Name}
              />
            </label>
            <label className={labelClassName}>
              Email
              <input
                autoComplete="email"
                className={fieldClassName}
                name="Email"
                onChange={(event) =>
                  setForm({ ...form, Email: event.target.value })
                }
                required
                type="email"
                value={form.Email}
              />
            </label>
            <label className={labelClassName}>
              Membership status
              <select
                className={fieldClassName}
                name="MembershipStatus"
                onChange={(event) =>
                  setForm({ ...form, MembershipStatus: event.target.value })
                }
                value={form.MembershipStatus}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
            <label className={labelClassName}>
              Owned books
              <textarea
                className={fieldClassName}
                name="OwnedBooks"
                onChange={(event) =>
                  setForm({ ...form, OwnedBooks: event.target.value })
                }
                placeholder="Separate titles with commas"
                rows={3}
                value={form.OwnedBooks}
              />
            </label>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 sm:col-span-2">
              New accounts are assigned the Customer role.
            </p>
            <div className="flex items-end gap-2 sm:col-span-2">
              <button
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                type="submit"
              >
                Save customer
              </button>
              <Link className={secondaryButtonClassName} href="/customers">
                Cancel
              </Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
