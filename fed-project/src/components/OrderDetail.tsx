"use client";

import Link from "next/link";
import { useState } from "react";
import {
  getNextOrderStatus,
  useOrders,
} from "@/components/OrdersProvider";
import { PageShell, uiStyles } from "@/components/ui";

type OrderDetailProps = {
  orderId: string;
};

export default function OrderDetail({ orderId }: OrderDetailProps) {
  const {
    orders,
    isLoading,
    error,
    cancelOrder,
    advanceOrderStatus,
  } = useOrders();
  const order = orders.find((item) => item.id === orderId);
  const [isCancellationPending, setIsCancellationPending] = useState(false);
  const [actionError, setActionError] = useState("");

  if (!order && isLoading) {
    return (
      <PageShell width="content">
        <p className="text-sm text-text-subtle">Loading order...</p>
      </PageShell>
    );
  }

  if (!order) {
    return (
      <PageShell width="content">
        {error && (
          <p className="mb-4 text-sm text-error" role="alert">
            Unable to load orders: {error.message}
          </p>
        )}
        <h1 className="text-3xl font-bold">Order not found</h1>
        <Link className={`${uiStyles.link} mt-4 inline-block`} href="/orders">
          Back to orders
        </Link>
      </PageShell>
    );
  }

  const activeOrder = order;
  const nextStatus = getNextOrderStatus(activeOrder.status);

  return (
    <PageShell width="content">
      <Link className={uiStyles.link} href="/orders">
        Back to orders
      </Link>
      {error && (
        <p className="mt-4 text-sm text-error" role="alert">
          Unable to complete order action: {error.message}
        </p>
      )}
      {actionError && (
        <p className="mt-4 text-sm text-error" role="alert">
          {actionError}
        </p>
      )}
      <article className={`${uiStyles.panel} mt-6 p-6 sm:p-8`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className={uiStyles.workspaceLabel}>Order · {activeOrder.id}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Order {activeOrder.id}
            </h1>
            <p className="mt-2 text-sm text-text-muted">
              {activeOrder.customer} · {activeOrder.date}
            </p>
          </div>
          {activeOrder.status !== "Completed" &&
            activeOrder.status !== "Cancelled" && (
              <button
                aria-label={`Cancel order ${activeOrder.id}`}
                className={uiStyles.dangerButton}
                onClick={() => setIsCancellationPending(true)}
                type="button"
              >
                Cancel order
              </button>
            )}
        </div>

        <dl className="mt-8 grid gap-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-text-subtle">Customer</dt>
            <dd className="mt-1 font-medium">{activeOrder.customer}</dd>
          </div>
          <div>
            <dt className="text-text-subtle">Status</dt>
            <dd className="mt-1 font-medium">{activeOrder.status}</dd>
          </div>
        </dl>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wide text-text-subtle">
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
            <tbody className="divide-y divide-border-subtle">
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
        <div className="mt-6 border-t border-border pt-5">
          <button
            className={uiStyles.primaryButton}
            disabled={!nextStatus}
            onClick={() => {
              void advanceOrderStatus(activeOrder.id).catch(
                (statusError: unknown) =>
                  setActionError(
                    statusError instanceof Error
                      ? statusError.message
                      : "Unable to update order status.",
                  ),
              );
            }}
            type="button"
          >
            {nextStatus ? `Advance status to ${nextStatus}` : "No further status"}
          </button>
        </div>
      </article>
      {isCancellationPending && (
        <div
          aria-labelledby="cancel-confirmation-heading"
          aria-modal="true"
          className="fixed inset-0 z-10 flex items-center justify-center bg-overlay p-6"
          role="alertdialog"
        >
          <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
            <h2
              className="text-lg font-semibold"
              id="cancel-confirmation-heading"
            >
              Cancel order?
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              The order will remain in the list with a Cancelled status.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                className={uiStyles.secondaryButton}
                onClick={() => setIsCancellationPending(false)}
                type="button"
              >
                Go back
              </button>
              <button
                className={uiStyles.dangerAction}
                onClick={async () => {
                  try {
                    await cancelOrder(activeOrder.id);
                    setIsCancellationPending(false);
                  } catch (cancelError) {
                    setActionError(
                      cancelError instanceof Error
                        ? cancelError.message
                        : "Unable to cancel order.",
                    );
                  }
                }}
                type="button"
              >
                Confirm cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
