"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCustomers, type Customer } from "@/components/CustomersProvider";
import { PageShell, uiStyles } from "@/components/ui";

type CustomerForm = Omit<Customer, "UserId" | "Role" | "OwnedBooks"> & {
  OwnedBooks: string;
};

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
    <PageShell width="content">
        <Link
          className={uiStyles.link}
          href="/customers"
        >
          Back to customers
        </Link>
        <section className={`${uiStyles.panel} mt-6 p-6 sm:p-8`}>
          <div className="mb-6">
            <p className={uiStyles.workspaceLabel}>
              Employee workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Add a customer
            </h1>
            <p className="mt-2 text-text-muted">
              Enter the details for the new customer.
            </p>
          </div>
          <form
            aria-label="Add customer form"
            className="grid gap-4 sm:grid-cols-2"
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
            <p className="text-sm text-text-subtle sm:col-span-2">
              New accounts are assigned the Customer role.
            </p>
            <div className="flex items-end gap-2 sm:col-span-2">
              <button
                className={uiStyles.primaryButton}
                type="submit"
              >
                Save customer
              </button>
              <Link className={uiStyles.secondaryButton} href="/customers">
                Cancel
              </Link>
            </div>
          </form>
        </section>
    </PageShell>
  );
}
