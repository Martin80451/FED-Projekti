"use client";

import { useMemo, useState, type FormEvent } from "react";

type OrderStatus = "New" | "Processing" | "Completed" | "Cancelled";

type Customer = {
  id: string;
  name: string;
};

type Comic = {
  id: string;
  title: string;
  price: number;
};

type OrderItem = {
  comicId: string;
  title: string;
  quantity: number;
  unitPrice: number;
};

type Order = {
  id: string;
  customerId: string;
  customer: string;
  date: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
};

const customers: Customer[] = [
  { id: "USR001", name: "Alex Morgan" },
  { id: "USR002", name: "Jamie Taylor" },
  { id: "USR003", name: "Riley Jordan" },
];

const comics: Comic[] = [
  { id: "BOK001", title: "Moonlit City", price: 12.5 },
  { id: "BOK002", title: "The Last Astronaut", price: 9.99 },
  { id: "BOK003", title: "Forest of Echoes", price: 15 },
];

const orderStatuses: OrderStatus[] = [
  "New",
  "Processing",
  "Completed",
  "Cancelled",
];

function calculateTotal(items: OrderItem[]) {
  const totalInCents = items.reduce(
    (total, item) =>
      total + Math.round(item.quantity * item.unitPrice * 100),
    0,
  );
  return totalInCents / 100;
}

const initialOrders: Order[] = [
  {
    id: "ORD001",
    customerId: "USR001",
    customer: "Alex Morgan",
    date: "2026-11-20",
    items: [
      {
        comicId: "BOK001",
        title: "Moonlit City",
        quantity: 1,
        unitPrice: 12.5,
      },
      {
        comicId: "BOK002",
        title: "The Last Astronaut",
        quantity: 2,
        unitPrice: 9.99,
      },
    ],
    total: 32.48,
    status: "Processing",
  },
  {
    id: "ORD002",
    customerId: "USR002",
    customer: "Jamie Taylor",
    date: "2026-11-21",
    items: [
      {
        comicId: "BOK003",
        title: "Forest of Echoes",
        quantity: 1,
        unitPrice: 15,
      },
    ],
    total: 15,
    status: "Completed",
  },
];

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export default function OrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [formError, setFormError] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState<OrderStatus>("New");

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
  const selectedOrder = orders.find((order) => order.id === selectedOrderId);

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

    const nextOrderNumber =
      Math.max(
        0,
        ...orders.map((order) => Number(order.id.match(/\d+$/)?.[0] ?? 0)),
      ) + 1;
    const newOrder: Order = {
      id: `ORD${String(nextOrderNumber).padStart(3, "0")}`,
      customerId: selectedCustomer.id,
      customer: selectedCustomer.name,
      date: new Date().toISOString().slice(0, 10),
      items: orderItems,
      total: calculateTotal(orderItems),
      status: "New",
    };

    setOrders((currentOrders) => [...currentOrders, newOrder]);
    setSelectedOrderId(newOrder.id);
    setStatusDraft(newOrder.status);
    closeCreateForm();
  }

  function selectOrder(order: Order) {
    setSelectedOrderId(order.id);
    setStatusDraft(order.status);
  }

  function updateOrderStatus() {
    if (!selectedOrder) {
      return;
    }

    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === selectedOrder.id
          ? { ...order, status: statusDraft }
          : order,
      ),
    );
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
                Orders
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Create customer orders and manage their status.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Employee
              </span>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            Sample customers, comics, and orders are stored in this page only
            and reset when you reload. Backend and role authorization are not
            connected yet.
          </p>
        </div>

        <div className="mb-5 flex justify-end">
          <button
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            onClick={openCreateForm}
            type="button"
          >
            Create order
          </button>
        </div>

        {isFormOpen && (
          <section
            aria-labelledby="create-order-heading"
            className="mb-5 rounded-xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900 dark:bg-zinc-900"
          >
            <h2 className="mb-4 text-lg font-semibold" id="create-order-heading">
              Create an order
            </h2>
            <form
              aria-label="Create order form"
              className="space-y-5"
              onSubmit={handleCreateOrder}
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
                  <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-zinc-200 bg-zinc-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                    <span>Comic book</span>
                    <span>Unit price</span>
                    <span>Quantity</span>
                  </div>
                  {comics.map((comic) => (
                    <div
                      className="grid grid-cols-[1fr_auto_6rem] items-center gap-4 border-b border-zinc-100 px-4 py-3 last:border-b-0 dark:border-zinc-800"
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

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-lg font-semibold">
                  Order total:{" "}
                  <output aria-label="Order total">{orderTotal.toFixed(2)}</output>
                </p>
                <div className="flex gap-2">
                  <button
                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    type="submit"
                  >
                    Save order
                  </button>
                  <button
                    className={secondaryButtonClassName}
                    onClick={closeCreateForm}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              {formError && (
                <p className="text-sm font-medium text-red-700 dark:text-red-300" role="alert">
                  {formError}
                </p>
              )}
            </form>
          </section>
        )}

        {selectedOrder && (
          <section
            aria-labelledby="selected-order-heading"
            className="mb-5 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  Order details · {selectedOrder.id}
                </p>
                <h2
                  className="mt-1 text-xl font-semibold"
                  id="selected-order-heading"
                >
                  Order {selectedOrder.id}
                </h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {selectedOrder.customer} · {selectedOrder.date}
                </p>
              </div>
              <button
                aria-label="Close order details"
                className={secondaryButtonClassName}
                onClick={() => setSelectedOrderId(null)}
                type="button"
              >
                Close
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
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
                  {selectedOrder.items.map((item) => (
                    <tr key={item.comicId}>
                      <th
                        className="py-3 pr-4 font-medium"
                        scope="row"
                      >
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
                      {selectedOrder.total.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-zinc-200 pt-5 dark:border-zinc-800 sm:flex-row sm:items-end">
              <label className={`${labelClassName} sm:max-w-xs`}>
                Order status
                <select
                  className={fieldClassName}
                  onChange={(event) => {
                    const nextStatus = orderStatuses.find(
                      (status) => status === event.target.value,
                    );
                    if (nextStatus) {
                      setStatusDraft(nextStatus);
                    }
                  }}
                  value={statusDraft}
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                onClick={updateOrderStatus}
                type="button"
              >
                Update status
              </button>
            </div>
          </section>
        )}

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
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
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {orders.length > 0 ? (
                  orders.map((order) => (
                    <tr
                      className="text-zinc-700 dark:text-zinc-300"
                      key={order.id}
                    >
                      <th
                        className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100"
                        scope="row"
                      >
                        <button
                          className="text-left hover:text-indigo-600 hover:underline dark:hover:text-indigo-400"
                          onClick={() => selectOrder(order)}
                          type="button"
                        >
                          {order.id}
                        </button>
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
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        No orders to display
                      </p>
                      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                        Create an order to see it in this list.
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
