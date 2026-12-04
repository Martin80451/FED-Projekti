type Order = {
  id: string;
  customer: string;
  total: number;
  status: string;
  date: string;
  OrderedItems: string[];
};

const orders: Order[] = [
  {
    id: "1",
    customer: "Matti Teikäläine",
    total: 24.5,
    status: "New",
    date: "2026-11-01",
    OrderedItems: ["Book C", "Book D", "Book E"],
  },
  {
    id: "2",
    customer: "Maija Ampiaine",
    total: 12.0,
    status: "Completed",
    date: "2026-10-28",
    OrderedItems: ["Book A", "Book B"],
  },
];

export default function OrdersPage() {
  return (
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
            Management
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Orders
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Browse all orders in your collection.
              </p>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Order ID
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Customer
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Total
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Status
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Owned books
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
                        {order.id}
                      </th>
                      <td className="px-6 py-4">{order.customer}</td>
                      <td className="px-6 py-4">{order.total}</td>
                      <td className="px-6 py-4">{order.status}</td>
                      <td className="px-6 py-4">
                        {order.OrderedItems.length > 0
                          ? order.OrderedItems.join(", ")
                          : "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-16 text-center" colSpan={5}>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        No orders to display
                      </p>
                      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                        Order records will appear here when the collection is
                        connected.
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
