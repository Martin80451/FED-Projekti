"use client";

import { useMemo, useState, type FormEvent } from "react";

type Customer = {
  UserId: string;
  Name: string;
  Role: string;
  Email: string;
  MembershipStatus: string;
  OwnedBooks: string[];
};

type CustomerForm = Omit<Customer, "UserId" | "Role" | "OwnedBooks"> & {
  OwnedBooks: string;
};

const initialCustomers: Customer[] = [
  {
    UserId: "USR001",
    Name: "Alex Morgan",
    Role: "Customer",
    Email: "alex.morgan@example.com",
    MembershipStatus: "Active",
    OwnedBooks: ["Moonlit City", "The Last Astronaut"],
  },
  {
    UserId: "USR002",
    Name: "Jamie Taylor",
    Role: "Customer",
    Email: "jamie.taylor@example.com",
    MembershipStatus: "Active",
    OwnedBooks: ["Forest of Echoes"],
  },
  {
    UserId: "USR003",
    Name: "Riley Jordan",
    Role: "Customer",
    Email: "riley.jordan@example.com",
    MembershipStatus: "Inactive",
    OwnedBooks: [],
  },
];

const emptyCustomerForm: CustomerForm = {
  Name: "",
  Email: "",
  MembershipStatus: "Active",
  OwnedBooks: "",
};

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export default function CustomersPage() {
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  );
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(
    null,
  );
  const [form, setForm] = useState<CustomerForm>(emptyCustomerForm);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingRemovalId, setPendingRemovalId] = useState<string | null>(null);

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
  const selectedCustomer = customers.find(
    (customer) => customer.UserId === selectedCustomerId,
  );

  function openCreateForm() {
    setEditingCustomerId(null);
    setForm({ ...emptyCustomerForm });
    setIsFormOpen(true);
  }

  function openEditForm(customer: Customer) {
    setEditingCustomerId(customer.UserId);
    setForm({
      Name: customer.Name,
      Email: customer.Email,
      MembershipStatus: customer.MembershipStatus,
      OwnedBooks: customer.OwnedBooks.join(", "),
    });
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingCustomerId(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const customerForm: CustomerForm = {
      Name: String(formData.get("Name")).trim(),
      Email: String(formData.get("Email")).trim(),
      MembershipStatus: String(formData.get("MembershipStatus")),
      OwnedBooks: String(formData.get("OwnedBooks")),
    };
    const customerData: Omit<Customer, "UserId"> = {
      Name: customerForm.Name,
      Email: customerForm.Email,
      Role: "Customer",
      MembershipStatus: customerForm.MembershipStatus,
      OwnedBooks: customerForm.OwnedBooks.split(",")
        .map((book) => book.trim())
        .filter(Boolean),
    };

    if (editingCustomerId === null) {
      const nextUserNumber =
        Math.max(
          0,
          ...customers.map((customer) =>
            Number(customer.UserId.match(/\d+$/)?.[0] ?? 0),
          ),
        ) + 1;
      const newCustomer = {
        ...customerData,
        UserId: `USR${String(nextUserNumber).padStart(3, "0")}`,
      };
      setCustomers((currentCustomers) => [...currentCustomers, newCustomer]);
      setSelectedCustomerId(newCustomer.UserId);
    } else {
      setCustomers((currentCustomers) =>
        currentCustomers.map((customer) =>
          customer.UserId === editingCustomerId
            ? { ...customerData, UserId: editingCustomerId }
            : customer,
        ),
      );
    }

    closeForm();
  }

  function removeCustomer(customerId: string) {
    setCustomers((currentCustomers) =>
      currentCustomers.filter((customer) => customer.UserId !== customerId),
    );
    if (selectedCustomerId === customerId) {
      setSelectedCustomerId(null);
    }
    setPendingRemovalId(null);
  }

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
            Sample customer data is stored in this page only and resets when
            you reload. Backend and role authorization are not connected yet.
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
            <button
              className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              onClick={openCreateForm}
              type="button"
            >
              Add customer
            </button>
          </div>
        </section>

        {isFormOpen && (
          <section
            aria-labelledby="customer-form-heading"
            className="mb-5 rounded-xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900 dark:bg-zinc-900"
          >
            <h2
              className="mb-4 text-lg font-semibold"
              id="customer-form-heading"
            >
              {editingCustomerId === null ? "Add a customer" : "Edit customer"}
            </h2>
            <form
              aria-label={
                editingCustomerId === null
                  ? "Add customer form"
                  : "Edit customer form"
              }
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
                <button
                  className={secondaryButtonClassName}
                  onClick={closeForm}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {selectedCustomer && (
          <section
            aria-labelledby="selected-customer-heading"
            className="mb-5 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  Selected customer · {selectedCustomer.UserId}
                </p>
                <h2
                  className="mt-1 text-xl font-semibold"
                  id="selected-customer-heading"
                >
                  {selectedCustomer.Name}
                </h2>
              </div>
              <button
                aria-label="Close customer details"
                className={secondaryButtonClassName}
                onClick={() => setSelectedCustomerId(null)}
                type="button"
              >
                Close
              </button>
            </div>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Email", selectedCustomer.Email],
                ["Role", selectedCustomer.Role],
                ["Membership status", selectedCustomer.MembershipStatus],
                [
                  "Owned books",
                  selectedCustomer.OwnedBooks.length > 0
                    ? selectedCustomer.OwnedBooks.join(", ")
                    : "None",
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-sm">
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
                  <th className="px-6 py-4 text-right font-semibold" scope="col">
                    Actions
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
                        <button
                          className="text-left hover:text-indigo-600 hover:underline dark:hover:text-indigo-400"
                          onClick={() =>
                            setSelectedCustomerId(customer.UserId)
                          }
                          type="button"
                        >
                          {customer.Name}
                        </button>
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
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            aria-label={`Edit ${customer.Name}`}
                            className={secondaryButtonClassName}
                            onClick={() => openEditForm(customer)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            aria-label={`Remove ${customer.Name}`}
                            className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                            onClick={() =>
                              setPendingRemovalId(customer.UserId)
                            }
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-16 text-center" colSpan={7}>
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

        {pendingRemovalId !== null && (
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
                  onClick={() => setPendingRemovalId(null)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  onClick={() => removeCustomer(pendingRemovalId)}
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
