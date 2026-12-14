"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCustomers, type Customer } from "@/components/CustomersProvider";

type CustomerForm = Omit<Customer, "UserId" | "Role" | "OwnedBooks"> & {
  OwnedBooks: string;
};

type CustomerDetailProps = {
  userId: string;
};

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export default function CustomerDetail({ userId }: CustomerDetailProps) {
  const { customers, updateCustomer, removeCustomer } = useCustomers();
  const router = useRouter();
  const customer = customers.find((item) => item.UserId === userId);
  const [isEditing, setIsEditing] = useState(false);
  const [isRemovalPending, setIsRemovalPending] = useState(false);
  const [form, setForm] = useState<CustomerForm>({
    Name: "",
    Email: "",
    MembershipStatus: "Active",
    OwnedBooks: "",
  });

  if (!customer) {
    return (
      <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold">Customer not found</h1>
          <Link
            className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            href="/customers"
          >
            Back to customers
          </Link>
        </div>
      </main>
    );
  }

  const activeCustomer = customer;

  function openEditor(currentCustomer: Customer) {
    setForm({
      Name: currentCustomer.Name,
      Email: currentCustomer.Email,
      MembershipStatus: currentCustomer.MembershipStatus,
      OwnedBooks: currentCustomer.OwnedBooks.join(", "),
    });
    setIsEditing(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateCustomer({
      UserId: activeCustomer.UserId,
      Name: String(formData.get("Name")).trim(),
      Email: String(formData.get("Email")).trim(),
      Role: activeCustomer.Role,
      MembershipStatus: String(formData.get("MembershipStatus")),
      OwnedBooks: String(formData.get("OwnedBooks"))
        .split(",")
        .map((book) => book.trim())
        .filter(Boolean),
    });
    setIsEditing(false);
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
        <article className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                Customer · {activeCustomer.UserId}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {activeCustomer.Name}
              </h1>
            </div>
            {!isEditing && (
              <div className="flex gap-2">
                <button
                  className={secondaryButtonClassName}
                  onClick={() => openEditor(activeCustomer)}
                  type="button"
                >
                  Edit customer
                </button>
                <button
                  aria-label={`Remove ${activeCustomer.Name}`}
                  className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                  onClick={() => setIsRemovalPending(true)}
                  type="button"
                >
                  Remove customer
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <form
              aria-label="Edit customer form"
              className="mt-8 grid gap-4 sm:grid-cols-2"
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
              <div className="flex items-end gap-2 sm:col-span-2">
                <button
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  type="submit"
                >
                  Save changes
                </button>
                <button
                  className={secondaryButtonClassName}
                  onClick={() => setIsEditing(false)}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-8 grid gap-5 text-sm sm:grid-cols-2">
              {[
                ["Email", activeCustomer.Email],
                ["Role", activeCustomer.Role],
                ["Membership status", activeCustomer.MembershipStatus],
                [
                  "Owned books",
                  activeCustomer.OwnedBooks.length > 0
                    ? activeCustomer.OwnedBooks.join(", ")
                    : "None",
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </article>
        {isRemovalPending && (
          <div
            aria-labelledby="remove-confirmation-heading"
            aria-modal="true"
            className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-6"
            role="alertdialog"
          >
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900">
              <h2
                className="text-lg font-semibold"
                id="remove-confirmation-heading"
              >
                Remove customer?
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                This removes the customer from the in-memory clientele.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  className={secondaryButtonClassName}
                  onClick={() => setIsRemovalPending(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  onClick={() => {
                    removeCustomer(activeCustomer.UserId);
                    router.push("/customers");
                  }}
                  type="button"
                >
                  Confirm remove
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
