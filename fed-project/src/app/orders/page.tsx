"use client";

import Link from "next/link";
import { useOrders } from "@/components/OrdersProvider";
import { PageShell, uiStyles } from "@/components/ui";

export default function OrdersPage() {
  const { orders, isLoading, error } = useOrders();

  return (
    <PageShell>
      {isLoading && (
        <p className="mb-4 text-sm text-text-subtle" role="status">
          Loading orders...
        </p>
      )}
      {error && (
        <p className="mb-4 text-sm text-danger-foreground" role="alert">
          Unable to load or update orders: {error.message}
        </p>
      )}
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
            <span className={uiStyles.workspaceBadge}>Employee</span>
            <p className="text-sm text-text-subtle">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </p>
          </div>
        </div>
      </div>

      <div className="mb-5 flex justify-end">
        <Link className={uiStyles.primaryButton} href="/orders/new">
          Create order
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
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
                  <tr className="text-text-secondary" key={order.id}>
                    <th
                      className="px-6 py-4 font-medium text-foreground"
                      scope="row"
                    >
                      <Link
                        className="text-left text-primary underline underline-offset-2"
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
                  <td className="px-6 py-16 text-center" colSpan={7}>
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
