"use client";

import { useMemo, useState, type FormEvent } from "react";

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

type ComicForm = Omit<Comic, "BookId">;

const initialComics: Comic[] = [
  {
    BookId: 1,
    Category: "Adventure",
    Price: 12.5,
    Title: "Moonlit City",
    Authors: "A. Rivera",
    Publisher: "Northstar Press",
    PublicationYear: 2022,
    Condition: "Very good",
  },
  {
    BookId: 2,
    Category: "Science fiction",
    Price: 9.99,
    Title: "The Last Astronaut",
    Authors: "J. Chen",
    Publisher: "Orbit House",
    PublicationYear: 2020,
    Condition: "Good",
  },
  {
    BookId: 3,
    Category: "Adventure",
    Price: 15,
    Title: "Forest of Echoes",
    Authors: "M. Okafor",
    Publisher: "Northstar Press",
    PublicationYear: 2024,
    Condition: "Like new",
  },
];

const emptyComicForm: ComicForm = {
  Title: "",
  Authors: "",
  Publisher: "",
  Category: "",
  PublicationYear: new Date().getFullYear(),
  Condition: "",
  Price: 0,
};

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName = "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export default function ComicsPage() {
  const [comics, setComics] = useState(initialComics);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [conditionFilter, setConditionFilter] = useState("");
  const [selectedComicId, setSelectedComicId] = useState<number | null>(null);
  const [editingComicId, setEditingComicId] = useState<number | null>(null);
  const [form, setForm] = useState<ComicForm>(emptyComicForm);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingRemovalId, setPendingRemovalId] = useState<number | null>(null);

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
  const selectedComic = comics.find(
    (comic) => comic.BookId === selectedComicId,
  );

  function openCreateForm() {
    setEditingComicId(null);
    setForm({ ...emptyComicForm, PublicationYear: new Date().getFullYear() });
    setIsFormOpen(true);
  }

  function openEditForm(comic: Comic) {
    setEditingComicId(comic.BookId);
    setForm({
      Category: comic.Category,
      Price: comic.Price,
      Title: comic.Title,
      Authors: comic.Authors,
      Publisher: comic.Publisher,
      PublicationYear: comic.PublicationYear,
      Condition: comic.Condition,
    });
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingComicId(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const comicForm: ComicForm = {
      Title: String(formData.get("Title")).trim(),
      Authors: String(formData.get("Authors")).trim(),
      Publisher: String(formData.get("Publisher")).trim(),
      Category: String(formData.get("Category")).trim(),
      PublicationYear: Number(formData.get("PublicationYear")),
      Condition: String(formData.get("Condition")).trim(),
      Price: Number(formData.get("Price")),
    };

    if (editingComicId === null) {
      const newComic = {
        ...comicForm,
        BookId: Math.max(0, ...comics.map((comic) => comic.BookId)) + 1,
      };
      setComics((currentComics) => [...currentComics, newComic]);
      setSelectedComicId(newComic.BookId);
    } else {
      setComics((currentComics) =>
        currentComics.map((comic) =>
          comic.BookId === editingComicId
            ? { ...comicForm, BookId: editingComicId }
            : comic,
        ),
      );
    }

    closeForm();
  }

  function removeComic(comicId: number) {
    setComics((currentComics) =>
      currentComics.filter((comic) => comic.BookId !== comicId),
    );
    if (selectedComicId === comicId) {
      setSelectedComicId(null);
    }
    setPendingRemovalId(null);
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
            Sample catalogue data is stored in this page only and resets when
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
            <button
              className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              onClick={openCreateForm}
              type="button"
            >
              Add comic
            </button>
          </div>
        </section>

        {isFormOpen && (
          <section
            aria-labelledby="comic-form-heading"
            className="mb-5 rounded-xl border border-indigo-200 bg-white p-5 shadow-sm dark:border-indigo-900 dark:bg-zinc-900"
          >
            <h2
              className="mb-4 text-lg font-semibold"
              id="comic-form-heading"
            >
              {editingComicId === null ? "Add a comic" : "Edit comic"}
            </h2>
            <form
              aria-label={
                editingComicId === null ? "Add comic form" : "Edit comic form"
              }
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              onSubmit={handleSubmit}
            >
              <label className={labelClassName}>
                Title
                <input
                  className={fieldClassName}
                  name="Title"
                  onChange={(event) =>
                    setForm({ ...form, Title: event.target.value })
                  }
                  required
                  value={form.Title}
                />
              </label>
              <label className={labelClassName}>
                Authors
                <input
                  className={fieldClassName}
                  name="Authors"
                  onChange={(event) =>
                    setForm({ ...form, Authors: event.target.value })
                  }
                  required
                  value={form.Authors}
                />
              </label>
              <label className={labelClassName}>
                Publisher
                <input
                  className={fieldClassName}
                  name="Publisher"
                  onChange={(event) =>
                    setForm({ ...form, Publisher: event.target.value })
                  }
                  required
                  value={form.Publisher}
                />
              </label>
              <label className={labelClassName}>
                Category
                <input
                  className={fieldClassName}
                  name="Category"
                  onChange={(event) =>
                    setForm({ ...form, Category: event.target.value })
                  }
                  required
                  value={form.Category}
                />
              </label>
              <label className={labelClassName}>
                Publication year
                <input
                  className={fieldClassName}
                  max="9999"
                  min="1"
                  name="PublicationYear"
                  onChange={(event) =>
                    setForm({
                      ...form,
                      PublicationYear: Number(event.target.value),
                    })
                  }
                  required
                  type="number"
                  value={form.PublicationYear}
                />
              </label>
              <label className={labelClassName}>
                Condition
                <input
                  className={fieldClassName}
                  name="Condition"
                  onChange={(event) =>
                    setForm({ ...form, Condition: event.target.value })
                  }
                  required
                  value={form.Condition}
                />
              </label>
              <label className={labelClassName}>
                Price
                <input
                  className={fieldClassName}
                  min="0"
                  name="Price"
                  onChange={(event) =>
                    setForm({ ...form, Price: Number(event.target.value) })
                  }
                  required
                  step="0.01"
                  type="number"
                  value={form.Price}
                />
              </label>
              <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
                <button
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  type="submit"
                >
                  Save comic
                </button>
                <button
                  className={secondaryButtonClassName}
                  onClick={closeForm}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {selectedComic && (
          <section
            aria-labelledby="selected-comic-heading"
            className="mb-5 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  Selected comic · #{selectedComic.BookId}
                </p>
                <h2
                  className="mt-1 text-xl font-semibold"
                  id="selected-comic-heading"
                >
                  {selectedComic.Title}
                </h2>
              </div>
              <button
                aria-label="Close comic details"
                className={secondaryButtonClassName}
                onClick={() => setSelectedComicId(null)}
                type="button"
              >
                Close
              </button>
            </div>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Authors", selectedComic.Authors],
                ["Publisher", selectedComic.Publisher],
                ["Category", selectedComic.Category],
                ["Publication year", String(selectedComic.PublicationYear)],
                ["Condition", selectedComic.Condition],
                ["Price", selectedComic.Price.toFixed(2)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-sm">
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
                  <th className="px-6 py-4 text-right font-semibold" scope="col">
                    Actions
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
                        <button
                          className="text-left hover:text-indigo-600 hover:underline dark:hover:text-indigo-400"
                          onClick={() => setSelectedComicId(comic.BookId)}
                          type="button"
                        >
                          {comic.Title}
                        </button>
                      </th>
                      <td className="px-6 py-4">{comic.Authors}</td>
                      <td className="px-6 py-4">{comic.Publisher}</td>
                      <td className="px-6 py-4">{comic.Category}</td>
                      <td className="px-6 py-4">{comic.PublicationYear}</td>
                      <td className="px-6 py-4">{comic.Condition}</td>
                      <td className="px-6 py-4 text-right tabular-nums">
                        {comic.Price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            aria-label={`Edit ${comic.Title}`}
                            className={secondaryButtonClassName}
                            onClick={() => openEditForm(comic)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            aria-label={`Remove ${comic.Title}`}
                            className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                            onClick={() =>
                              setPendingRemovalId(comic.BookId)
                            }
                            type="button"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-6 py-16 text-center" colSpan={8}>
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

        {pendingRemovalId !== null && (
          <div
            aria-labelledby="remove-confirmation-heading"
            aria-modal="true"
            className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-6"
            role="alertdialog"
          >
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900">
              <h2
                className="text-lg font-semibold"
                id="remove-confirmation-heading"
              >
                Remove comic?
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                This removes the comic from the in-memory catalogue.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  className={secondaryButtonClassName}
                  onClick={() => setPendingRemovalId(null)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  onClick={() => removeComic(pendingRemovalId)}
                  type="button"
                >
                  Confirm remove
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
