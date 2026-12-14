import fetchHandler from "@/utils/fetchHandler";

type Comic = {
  BookId: number;
  Category: string;
  Price: number;
  Title: string;
  Authors: string;
  Publisher: string;
  PublicationYear: number;
  Condition: string;
};

// const comics: Comic[] = [];

export default async function ComicsPage() {
  const comics = await fetchHandler<Comic[]>("/api/comics", { method: "GET" });
  console.log(comics);
  return (
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
            Collection
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Comics
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Browse all comics in your collection.
              </p>
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {comics.length} {comics.length === 1 ? "comic" : "comics"}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Title
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Authors
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Publisher
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Category
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Publication year
                  </th>
                  <th className="px-6 py-4 font-semibold" scope="col">
                    Condition
                  </th>
                  <th
                    className="px-6 py-4 text-right font-semibold"
                    scope="col"
                  >
                    Price
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {comics.length > 0 ? (
                  comics.map((comic) => (
                    <tr
                      className="text-zinc-700 dark:text-zinc-300"
                      key={comic.BookId}
                    >
                      <th
                        className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100"
                        scope="row"
                      >
                        {comic.Title}
                      </th>
                      <td className="px-6 py-4">{comic.Authors}</td>
                      <td className="px-6 py-4">{comic.Publisher}</td>
                      <td className="px-6 py-4">{comic.Category}</td>
                      <td className="px-6 py-4">{comic.PublicationYear}</td>
                      <td className="px-6 py-4">{comic.Condition}</td>
                      <td className="px-6 py-4 text-right tabular-nums">
                        {comic.Price.toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-16 text-center" colSpan={7}>
                      <p className="font-medium text-zinc-900 dark:text-zinc-100">
                        No comics to display
                      </p>
                      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                        Comics will appear here when the collection is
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
