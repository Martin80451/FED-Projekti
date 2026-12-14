"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  calculateTotal,
  comics,
  customers,
  useOrders,
} from "@/components/OrdersProvider";
import { PageShell, uiStyles } from "@/components/ui";

export default function OrdersPage() {
  const { orders, addOrder } = useOrders();
  const router = useRouter();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [formError, setFormError] = useState("");

  const selectedItems = useMemo(
    () =>
      comics
        .map((comic) => ({
          comicId: comic.id,
          title: comic.title,
          quantity: quantities[comic.id] ?? 0,
          unitPrice: comic.price,
        }))
        .filter((item) => item.quantity > 0),
    [quantities],
  );
  const orderTotal = calculateTotal(selectedItems);

  function openCreateForm() {
    setCustomerId("");
    setQuantities({});
    setFormError("");
    setIsFormOpen(true);
  }

  function closeCreateForm() {
    setIsFormOpen(false);
    setFormError("");
  }

  function handleCreateOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const selectedCustomerId = String(formData.get("customerId") ?? "");
    const selectedCustomer = customers.find(
      (customer) => customer.id === selectedCustomerId,
    );
    const hasInvalidQuantity = comics.some((comic) => {
      const quantity = quantities[comic.id] ?? 0;
      return !Number.isSafeInteger(quantity) || quantity < 0 || quantity > 99;
    });

    if (!selectedCustomer) {
      setFormError("Select a customer for this order.");
      return;
    }

    if (hasInvalidQuantity) {
      setFormError("Comic quantities must be whole numbers between zero and 99.");
      return;
    }

    const orderItems = selectedItems;
    if (orderItems.length === 0) {
      setFormError("Add at least one comic book to the order.");
      return;
    }

    const newOrderId = addOrder({
      customerId: selectedCustomer.id,
      customer: selectedCustomer.name,
      date: new Date().toISOString().slice(0, 10),
      items: orderItems,
      total: calculateTotal(orderItems),
      status: "New",
    });

    closeCreateForm();
    router.push(`/orders/${newOrderId}`);
  }

  return (
    <PageShell>
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Employee workspace
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Orders
              </h1>
              <p className="mt-2 text-text-muted">
                Create customer orders and manage their status.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={uiStyles.workspaceBadge}>
                Employee
              </span>
              <p className="text-sm text-text-subtle">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-text-subtle">
            Sample customers, comics, and orders are stored in this page only
            and reset when you reload. Backend and role authorization are not
            connected yet.
          </p>
        </div>

        <div className="mb-5 flex justify-end">
          <button
            className={uiStyles.primaryButton}
            onClick={openCreateForm}
            type="button"
          >
            Create order
          </button>
        </div>

        {isFormOpen && (
          <section
            aria-labelledby="create-order-heading"
            className="mb-5 rounded-xl border border-primary-border bg-surface p-5 shadow-sm"
          >
            <h2 className="mb-4 text-lg font-semibold" id="create-order-heading">
              Create an order
            </h2>
            <form
              aria-label="Create order form"
              className="space-y-5"
              onSubmit={handleCreateOrder}
            >
              <label className={uiStyles.label}>
                Customer
                <select
                  className={uiStyles.field}
                  name="customerId"
                  onChange={(event) => {
                    setCustomerId(event.target.value);
                    setFormError("");
                  }}
                  required
                  value={customerId}
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </label>

              <fieldset>
                <legend className="mb-2 text-sm font-semibold">
                  Comic books and quantities
                </legend>
                <div className="overflow-hidden rounded-lg border border-border">
                  <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-border bg-surface-muted px-4 py-3 text-xs font-semibold uppercase tracking-wide text-text-subtle">
                    <span>Comic book</span>
                    <span>Unit price</span>
                    <span>Quantity</span>
                  </div>
                  {comics.map((comic) => (
                    <div
                      className="grid grid-cols-[1fr_auto_6rem] items-center gap-4 border-b border-border-subtle px-4 py-3 last:border-b-0"
                      key={comic.id}
                    >
                      <span className="text-sm font-medium">{comic.title}</span>
                      <span className="text-sm tabular-nums">
                        {comic.price.toFixed(2)}
                      </span>
                      <label className="sr-only" htmlFor={`quantity-${comic.id}`}>
                        Quantity for {comic.title}
                      </label>
                      <input
                        className={uiStyles.field}
                        id={`quantity-${comic.id}`}
                        max="99"
                        min="0"
                        onChange={(event) => {
                          setQuantities({
                            ...quantities,
                            [comic.id]: Number(event.target.value),
                          });
                          setFormError("");
                        }}
                        type="number"
                        value={quantities[comic.id] ?? 0}
                      />
                    </div>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-lg font-semibold">
                  Order total:{" "}
                  <output aria-label="Order total">{orderTotal.toFixed(2)}</output>
                </p>
                <div className="flex gap-2">
                  <button
                    className={uiStyles.primaryButton}
                    type="submit"
                  >
                    Save order
                  </button>
                  <button
                    className={uiStyles.secondaryButton}
                    onClick={closeCreateForm}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              {formError && (
                <p className="text-sm font-medium text-danger-foreground" role="alert">
                  {formError}
                </p>
              )}
            </form>
          </section>
        )}

        <div className={uiStyles.tablePanel}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wide text-text-subtle">
                <tr>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Order ID
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Customer
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Date
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Comic books
                  </th>
                  <th className="px-6 py-4 text-right font-semibold" scope="col">
                    Total
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {orders.length > 0 ? (
                  orders.map((order) => (
                    <tr
                      className="text-text-secondary"
                      key={order.id}
                    >
                      <th
                        className="px-6 py-4 font-medium text-foreground"
                        scope="row"
                      >
                        <Link
                          className="text-left hover:text-primary hover:underline"
                          href={`/orders/${order.id}`}
                        >
                          {order.id}
                        </Link>
                      </th>
                      <td className="px-6 py-4">{order.customer}</td>
                      <td className="px-6 py-4">{order.date}</td>
                      <td className="px-6 py-4">
                        {order.items.map((item) => item.title).join(", ")}
                      </td>
                      <td className="px-6 py-4 text-right tabular-nums">
                        {order.total.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">{order.status}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-16 text-center" colSpan={6}>
                      <p className="font-medium text-foreground">
                        No orders to display
                      </p>
                      <p className="mt-1 text-text-subtle">
                        Create an order to see it in this list.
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
