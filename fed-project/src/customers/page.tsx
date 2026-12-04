export default function CustomersPage() {
  return (
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
          Management
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Customers
        </h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Customer records will appear here when the collection is connected.
        </p>
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <p className="font-medium">Customer list coming soon</p>
        </div>
      </div>
    </main>
  );
}