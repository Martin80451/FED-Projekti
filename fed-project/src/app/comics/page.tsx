"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useComics } from "@/components/ComicsProvider";

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName = "block text-sm font-medium text-zinc-700 dark:text-zinc-300";

export default function ComicsPage() {
  const { comics } = useComics();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [conditionFilter, setConditionFilter] = useState("");

  const categories = useMemo(
    () => [...new Set(comics.map((comic) => comic.Category))].sort(),
    [comics],
  );
  const conditions = useMemo(
    () => [...new Set(comics.map((comic) => comic.Condition))].sort(),
    [comics],
  );
  const visibleComics = comics.filter((comic) => {
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch =
      !query ||
      [comic.Title, comic.Authors, comic.Publisher].some((value) =>
        value.toLocaleLowerCase().includes(query),
      );

    return (
      matchesSearch &&
      (!categoryFilter || comic.Category === categoryFilter) &&
      (!conditionFilter || comic.Condition === conditionFilter)
    );
  });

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
                Comics
              </h1>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                Browse and manage the comic catalogue.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Employee
              </span>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {visibleComics.length} of {comics.length}{" "}
                {comics.length === 1 ? "comic" : "comics"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            Sample catalogue data is stored in this workspace and resets when
            you reload. Backend and role authorization are not connected yet.
          </p>
        </div>

        <section
          aria-label="Comic filters"
          className="mb-5 grid gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:grid-cols-2 lg:grid-cols-4"
        >
          <label className={labelClassName}>
            Search comics
            <input
              className={fieldClassName}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Title, author, or publisher"
              type="search"
              value={search}
            />
          </label>
          <label className={labelClassName}>
            Category
            <select
              className={fieldClassName}
              onChange={(event) => setCategoryFilter(event.target.value)}
              value={categoryFilter}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClassName}>
            Condition
            <select
              className={fieldClassName}
              onChange={(event) => setConditionFilter(event.target.value)}
              value={conditionFilter}
            >
              <option value="">All conditions</option>
              {conditions.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <Link
              className="w-full rounded-md bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700"
              href="/comics/new"
            >
              Add comic
            </Link>
          </div>
        </section>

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
                  <th className="px-6 py-4 text-right font-semibold" scope="col">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {visibleComics.length > 0 ? (
                  visibleComics.map((comic) => (
                    <tr
                      className="text-zinc-700 dark:text-zinc-300"
                      key={comic.BookId}
                    >
                      <th
                        className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100"
                        scope="row"
                      >
                        <Link
                          className="text-left hover:text-indigo-600 hover:underline dark:hover:text-indigo-400"
                          href={`/comics/${comic.BookId}`}
                        >
                          {comic.Title}
                        </Link>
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
                        No comics match these filters
                      </p>
                      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                        Try changing your search or filter selections.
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
