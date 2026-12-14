"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useComics } from "@/components/ComicsProvider";
import type { Comic } from "@/lib/comics";

type ComicForm = Omit<Comic, "BookId" | "PublicationYear" | "Price"> & {
  Price: string;
};

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

export default function NewComicPage() {
  const { addComic } = useComics();
  const router = useRouter();
  const [form, setForm] = useState<ComicForm>({
    Title: "",
    Authors: "",
    Publisher: "",
    Category: "",
    Condition: "",
    Price: "",
  });
  const [formError, setFormError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const publicationYearValue = formData.get("PublicationYear");
    const priceValue = formData.get("Price");
    const publicationYear = Number(publicationYearValue);
    const price = Number(priceValue);

    if (
      typeof publicationYearValue !== "string" ||
      publicationYearValue.trim() === "" ||
      !Number.isInteger(publicationYear) ||
      publicationYear < 1 ||
      publicationYear > 9999
    ) {
      setFormError("Enter a whole publication year between 1 and 9999.");
      return;
    }

    if (
      typeof priceValue !== "string" ||
      priceValue.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setFormError("Enter a valid price of zero or more.");
      return;
    }

    const newComic: Omit<Comic, "BookId"> = {
      Title: String(formData.get("Title")).trim(),
      Authors: String(formData.get("Authors")).trim(),
      Publisher: String(formData.get("Publisher")).trim(),
      Category: String(formData.get("Category")).trim(),
      PublicationYear: publicationYear,
      Condition: String(formData.get("Condition")).trim(),
      Price: price,
    };

    addComic(newComic);
    router.push("/comics");
  }

  return (
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <div className="mx-auto max-w-3xl">
        <Link
          className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          href="/comics"
        >
          Back to comics
        </Link>
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
              Employee workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Add a comic
            </h1>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              Enter the details for the new comic.
            </p>
          </div>
          <form
            aria-label="Add comic form"
            className="grid gap-4 sm:grid-cols-2"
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
                onChange={() => setFormError("")}
                required
                type="number"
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
                onChange={(event) => {
                  setForm({ ...form, Price: event.target.value });
                  setFormError("");
                }}
                placeholder="0"
                required
                step="0.01"
                type="number"
                value={form.Price}
              />
            </label>
            <div className="flex items-end gap-2 sm:col-span-2">
              <button
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                type="submit"
              >
                Save comic
              </button>
              <Link className={secondaryButtonClassName} href="/comics">
                Cancel
              </Link>
            </div>
            {formError && (
              <p
                className="text-sm font-medium text-red-700 dark:text-red-300 sm:col-span-2"
                role="alert"
              >
                {formError}
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
