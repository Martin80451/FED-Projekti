type Customer = {
  UserId: string;
  Name: string;
  Role: string;
  Email: string;
  MembershipStatus: string;
  OwnedBooks: string[]; //add list of books
};

const customers: Customer[] = [];

export default function CustomersPage() {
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
                Customers
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Browse all customers in your collection.
              </p>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {customers.length}{" "}
              {customers.length === 1 ? "customer" : "customers"}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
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
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {customers.length > 0 ? (
                  customers.map((customer) => (
                    <tr
                      className="text-zinc-700 dark:text-zinc-300"
                      key={customer.UserId}
                    >
                      <th
                        className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100"
                        scope="row"
                      >
                        {customer.Name}
                      </th>
                      <td className="px-6 py-4">{customer.Email}</td>
                      <td className="px-6 py-4">{customer.Role}</td>
                      <td className="px-6 py-4">{customer.MembershipStatus}</td>
                      <td className="px-6 py-4">
                        {customer.OwnedBooks.length > 0
                          ? customer.OwnedBooks.join(", ")
                          : "—"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-16 text-center" colSpan={5}>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        No customers to display
                      </p>
                      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                        Customer records will appear here when the collection is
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
