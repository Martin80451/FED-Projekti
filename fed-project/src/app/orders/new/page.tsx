"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { useComics } from "@/components/ComicsProvider";
import { useCustomers } from "@/components/CustomersProvider";
import { calculateTotal, useOrders } from "@/components/OrdersProvider";
import { PageShell, uiStyles } from "@/components/ui";

export default function NewOrderPage() {
  const { addOrder } = useOrders();
  const { comics } = useComics();
  const { customers } = useCustomers();
  const router = useRouter();
  const [customerId, setCustomerId] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [formError, setFormError] = useState("");

  const selectedItems = useMemo(
    () =>
      comics
        .map((comic) => ({
          comicId:
            comic.BackendId ?? `BOK${String(comic.BookId).padStart(3, "0")}`,
          title: comic.Title,
          quantity:
            quantities[
              comic.BackendId ?? `BOK${String(comic.BookId).padStart(3, "0")}`
            ] ?? 0,
          unitPrice: comic.Price,
        }))
        .filter((item) => item.quantity > 0),
    [comics, quantities],
  );
  const orderTotal = calculateTotal(selectedItems);

  async function handleCreateOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const selectedCustomerId = String(formData.get("customerId") ?? "");
    const selectedCustomer = customers.find(
      (customer) => customer.UserId === selectedCustomerId,
    );
    const hasInvalidQuantity = comics.some((comic) => {
      const comicId =
        comic.BackendId ?? `BOK${String(comic.BookId).padStart(3, "0")}`;
      const quantity = quantities[comicId] ?? 0;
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

    if (selectedItems.length === 0) {
      setFormError("Add at least one comic book to the order.");
      return;
    }

    try {
      const newOrderId = await addOrder({
        customerId: selectedCustomer.UserId,
        customer: selectedCustomer.Name,
        date: new Date().toISOString().slice(0, 10),
        items: selectedItems,
        total: calculateTotal(selectedItems),
        status: "New",
      });

      router.push(`/orders/${newOrderId}`);
    } catch (createError) {
      setFormError(
        createError instanceof Error
          ? createError.message
          : "Unable to create order.",
      );
    }
  }

  return (
    <PageShell width="content">
      <Link className={uiStyles.link} href="/orders">
        Back to orders
      </Link>
      <section className={`${uiStyles.panel} mt-6 p-6 sm:p-8`}>
        <div className="mb-6">
          <p className={uiStyles.workspaceLabel}>Employee workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Create an order
          </h1>
          <p className="mt-2 text-text-muted">
            Select a customer and the comic books for this order.
          </p>
        </div>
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
                <option key={customer.UserId} value={customer.UserId}>
                  {customer.Name}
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
              {comics.map((comic) => {
                const comicId =
                  comic.BackendId ?? `BOK${String(comic.BookId).padStart(3, "0")}`;
                return (
                  <div
                    className="grid grid-cols-[1fr_auto_6rem] items-center gap-4 border-b border-border-subtle px-4 py-3 last:border-b-0"
                    key={comicId}
                  >
                    <span className="text-sm font-medium">{comic.Title}</span>
                    <span className="text-sm tabular-nums">
                      {comic.Price.toFixed(2)}
                    </span>
                    <label className="sr-only" htmlFor={`quantity-${comicId}`}>
                      Quantity for {comic.Title}
                    </label>
                    <input
                      className={uiStyles.field}
                      id={`quantity-${comicId}`}
                      max="99"
                      min="0"
                      onChange={(event) => {
                        setQuantities({
                          ...quantities,
                          [comicId]: Number(event.target.value),
                        });
                        setFormError("");
                      }}
                      type="number"
                      value={quantities[comicId] ?? 0}
                    />
                  </div>
                );
              })}
            </div>
          </fieldset>
          {formError && (
            <p className="text-sm font-medium text-danger-foreground" role="alert">
              {formError}
            </p>
          )}
          <output
            aria-label="Order total"
            className="block text-lg font-semibold"
          >
            Order total: <span>{orderTotal.toFixed(2)}</span>
          </output>
          <div className="flex gap-2">
            <button className={uiStyles.primaryButton} type="submit">
              Create order
            </button>
            <Link className={uiStyles.secondaryButton} href="/orders">
              Cancel
            </Link>
          </div>
        </form>
      </section>
    </PageShell>
  );
}
