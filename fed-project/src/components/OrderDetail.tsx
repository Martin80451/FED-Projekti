"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  calculateTotal,
  comics,
  customers,
  getNextOrderStatus,
  useOrders,
  type Order,
} from "@/components/OrdersProvider";

type OrderDetailProps = {
  orderId: string;
};

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export default function OrderDetail({ orderId }: OrderDetailProps) {
  const { orders, updateOrder, removeOrder, advanceOrderStatus } = useOrders();
  const router = useRouter();
  const order = orders.find((item) => item.id === orderId);
  const [isEditing, setIsEditing] = useState(false);
  const [isRemovalPending, setIsRemovalPending] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [formError, setFormError] = useState("");

  if (!order) {
    return (
      <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold">Order not found</h1>
          <Link
            className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            href="/orders"
          >
            Back to orders
          </Link>
        </div>
      </main>
    );
  }

  const activeOrder = order;
  const nextStatus = getNextOrderStatus(activeOrder.status);

  function openEditor(currentOrder: Order) {
    setCustomerId(currentOrder.customerId);
    setQuantities(
      Object.fromEntries(
        currentOrder.items.map((item) => [item.comicId, item.quantity]),
      ),
    );
    setFormError("");
    setIsEditing(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const selectedCustomer = customers.find(
      (customer) => customer.id === String(formData.get("customerId") ?? ""),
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

    const items = comics
      .map((comic) => ({
        comicId: comic.id,
        title: comic.title,
        quantity: quantities[comic.id] ?? 0,
        unitPrice: comic.price,
      }))
      .filter((item) => item.quantity > 0);

    if (items.length === 0) {
      setFormError("Add at least one comic book to the order.");
      return;
    }

    updateOrder({
      ...activeOrder,
      customerId: selectedCustomer.id,
      customer: selectedCustomer.name,
      items,
      total: calculateTotal(items),
    });
    setIsEditing(false);
  }

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <Link
          className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          href="/orders"
        >
          Back to orders
        </Link>
        <article className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                Order · {activeOrder.id}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Order {activeOrder.id}
              </h1>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {activeOrder.customer} · {activeOrder.date}
              </p>
            </div>
            {!isEditing && (
              <div className="flex flex-wrap gap-2">
                <button
                  className={secondaryButtonClassName}
                  onClick={() => openEditor(activeOrder)}
                  type="button"
                >
                  Edit order
                </button>
                <button
                  aria-label={`Remove order ${activeOrder.id}`}
                  className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                  onClick={() => setIsRemovalPending(true)}
                  type="button"
                >
                  Remove order
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <form
              aria-label="Edit order form"
              className="mt-8 space-y-5"
              onSubmit={handleSubmit}
            >
              <label className={labelClassName}>
                Customer
                <select
                  className={fieldClassName}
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
                <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
                  {comics.map((comic) => (
                    <div
                      className="grid grid-cols-[1fr_6rem] items-center gap-4 border-b border-zinc-100 px-4 py-3 last:border-b-0 dark:border-zinc-800"
                      key={comic.id}
                    >
                      <label
                        className="text-sm font-medium"
                        htmlFor={`quantity-${comic.id}`}
                      >
                        {comic.title}
                      </label>
                      <input
                        className={fieldClassName}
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
              <p className="text-lg font-semibold">
                Order total:{" "}
                {calculateTotal(
                  comics
                    .map((comic) => ({
                      comicId: comic.id,
                      title: comic.title,
                      quantity: quantities[comic.id] ?? 0,
                      unitPrice: comic.price,
                    }))
                    .filter((item) => item.quantity > 0),
                ).toFixed(2)}
              </p>
              {formError && (
                <p className="text-sm font-medium text-red-700 dark:text-red-300" role="alert">
                  {formError}
                </p>
              )}
              <div className="flex gap-2">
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
            <>
              <dl className="mt-8 grid gap-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">Customer</dt>
                  <dd className="mt-1 font-medium">{activeOrder.customer}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">Status</dt>
                  <dd className="mt-1 font-medium">{activeOrder.status}</dd>
                </div>
              </dl>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead className="border-b border-zinc-200 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                    <tr>
                      <th className="py-3 pr-4 font-semibold" scope="col">
                        Comic book
                      </th>
                      <th className="px-4 py-3 text-right font-semibold" scope="col">
                        Quantity
                      </th>
                      <th className="px-4 py-3 text-right font-semibold" scope="col">
                        Unit price
                      </th>
                      <th className="py-3 pl-4 text-right font-semibold" scope="col">
                        Subtotal
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {activeOrder.items.map((item) => (
                      <tr key={item.comicId}>
                        <th className="py-3 pr-4 font-medium" scope="row">
                          {item.title}
                        </th>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {item.unitPrice.toFixed(2)}
                        </td>
                        <td className="py-3 pl-4 text-right tabular-nums">
                          {(item.quantity * item.unitPrice).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th className="pt-4 text-right font-semibold" colSpan={3}>
                        Total
                      </th>
                      <td className="pt-4 pl-4 text-right font-semibold tabular-nums">
                        {activeOrder.total.toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="mt-6 border-t border-zinc-200 pt-5 dark:border-zinc-800">
                <button
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!nextStatus}
                  onClick={() => advanceOrderStatus(activeOrder.id)}
                  type="button"
                >
                  {nextStatus ? `Advance status to ${nextStatus}` : "No further status"}
                </button>
              </div>
            </>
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
                Remove order?
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                This removes the order from the in-memory order list.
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
                    removeOrder(activeOrder.id);
                    router.push("/orders");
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
