"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useComics } from "@/components/ComicsProvider";
import { PageShell, uiStyles } from "@/components/ui";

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
    <PageShell>
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Employee workspace
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Comics
              </h1>
              <p className="mt-2 text-text-muted">
                Browse and manage the comic catalogue.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={uiStyles.workspaceBadge}>
                Employee
              </span>
              <p className="text-sm text-text-subtle">
                {visibleComics.length} of {comics.length}{" "}
                {comics.length === 1 ? "comic" : "comics"}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-text-subtle">
            Sample catalogue data is stored in this workspace and resets when
            you reload. Backend and role authorization are not connected yet.
          </p>
        </div>

        <section
          aria-label="Comic filters"
          className="mb-5 grid gap-4 rounded-xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <label className={uiStyles.label}>
            Search comics
            <input
              className={uiStyles.field}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Title, author, or publisher"
              type="search"
              value={search}
            />
          </label>
          <label className={uiStyles.label}>
            Category
            <select
              className={uiStyles.field}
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
          <label className={uiStyles.label}>
            Condition
            <select
              className={uiStyles.field}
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
              className={`${uiStyles.primaryButton} w-full text-center`}
              href="/comics/new"
            >
              Add comic
            </Link>
          </div>
        </section>

        <div className={uiStyles.tablePanel}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wide text-text-subtle">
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
              <tbody className="divide-y divide-border-subtle">
                {visibleComics.length > 0 ? (
                  visibleComics.map((comic) => (
                    <tr
                      className="text-text-secondary"
                      key={comic.BookId}
                    >
                      <th
                        className="px-6 py-4 font-medium text-foreground"
                        scope="row"
                      >
                        <Link
                          className="text-left hover:text-primary hover:underline"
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
                      <p className="font-medium text-foreground">
                        No comics match these filters
                      </p>
                      <p className="mt-1 text-text-subtle">
                        Try changing your search or filter selections.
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
