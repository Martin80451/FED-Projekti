"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCustomers, type Customer } from "@/components/CustomersProvider";
import { PageShell, uiStyles } from "@/components/ui";

type CustomerForm = Omit<Customer, "UserId" | "Role" | "OwnedBooks"> & {
  OwnedBooks: string;
};

type CustomerDetailProps = {
  userId: string;
};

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
      <PageShell width="content">
          <h1 className="text-3xl font-bold">Customer not found</h1>
          <Link
            className={`${uiStyles.link} mt-4 inline-block`}
            href="/customers"
          >
            Back to customers
          </Link>
      </PageShell>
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
    <PageShell width="content">
        <Link
          className={uiStyles.link}
          href="/customers"
        >
          Back to customers
        </Link>
        <article className={`${uiStyles.panel} mt-6 p-6 sm:p-8`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className={uiStyles.workspaceLabel}>
                Customer · {activeCustomer.UserId}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {activeCustomer.Name}
              </h1>
            </div>
            {!isEditing && (
              <div className="flex gap-2">
                <button
                  className={uiStyles.secondaryButton}
                  onClick={() => openEditor(activeCustomer)}
                  type="button"
                >
                  Edit customer
                </button>
                <button
                  aria-label={`Remove ${activeCustomer.Name}`}
                  className={uiStyles.dangerButton}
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
              <label className={uiStyles.label}>
                Name
                <input
                  autoComplete="name"
                  className={uiStyles.field}
                  name="Name"
                  onChange={(event) =>
                    setForm({ ...form, Name: event.target.value })
                  }
                  required
                  value={form.Name}
                />
              </label>
              <label className={uiStyles.label}>
                Email
                <input
                  autoComplete="email"
                  className={uiStyles.field}
                  name="Email"
                  onChange={(event) =>
                    setForm({ ...form, Email: event.target.value })
                  }
                  required
                  type="email"
                  value={form.Email}
                />
              </label>
              <label className={uiStyles.label}>
                Membership status
                <select
                  className={uiStyles.field}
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
              <label className={uiStyles.label}>
                Owned books
                <textarea
                  className={uiStyles.field}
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
                  className={uiStyles.primaryButton}
                  type="submit"
                >
                  Save changes
                </button>
                <button
                  className={uiStyles.secondaryButton}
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
                  <dt className="text-text-subtle">{label}</dt>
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
            <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
              <h2
                className="text-lg font-semibold"
                id="remove-confirmation-heading"
              >
                Remove customer?
              </h2>
              <p className="mt-2 text-sm text-text-muted">
                This removes the customer from the in-memory clientele.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  className={uiStyles.secondaryButton}
                  onClick={() => setIsRemovalPending(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className={uiStyles.dangerAction}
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
    </PageShell>
  );
}
