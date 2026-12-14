"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useComics } from "@/components/ComicsProvider";
import type { Comic } from "@/lib/comics";

type ComicForm = Omit<Comic, "BookId">;

type ComicDetailProps = {
  bookId: number;
};

const fieldClassName =
  "mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-900";
const labelClassName =
  "block text-sm font-medium text-zinc-700 dark:text-zinc-300";
const secondaryButtonClassName =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800";

function toComicForm(comic: Comic): ComicForm {
  return {
    Category: comic.Category,
    Price: comic.Price,
    Title: comic.Title,
    Authors: comic.Authors,
    Publisher: comic.Publisher,
    PublicationYear: comic.PublicationYear,
    Condition: comic.Condition,
  };
}

export default function ComicDetail({ bookId }: ComicDetailProps) {
  const { comics, updateComic, removeComic } = useComics();
  const router = useRouter();
  const comic = comics.find((item) => item.BookId === bookId);
  const [isEditing, setIsEditing] = useState(false);
  const [isRemovalPending, setIsRemovalPending] = useState(false);
  const [form, setForm] = useState<ComicForm>({
    Title: "",
    Authors: "",
    Publisher: "",
    Category: "",
    PublicationYear: new Date().getFullYear(),
    Condition: "",
    Price: 0,
  });

  if (!comic) {
    return (
      <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-bold">Comic not found</h1>
          <Link
            className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            href="/comics"
          >
            Back to comics
          </Link>
        </div>
      </main>
    );
  }

  function openEditor(comic: Comic) {
    setForm(toComicForm(comic));
    setIsEditing(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>, comic: Comic) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateComic({
      BookId: comic.BookId,
      Title: String(formData.get("Title")).trim(),
      Authors: String(formData.get("Authors")).trim(),
      Publisher: String(formData.get("Publisher")).trim(),
      Category: String(formData.get("Category")).trim(),
      PublicationYear: Number(formData.get("PublicationYear")),
      Condition: String(formData.get("Condition")).trim(),
      Price: Number(formData.get("Price")),
    });
    setIsEditing(false);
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
        <article className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                Comic #{comic.BookId}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {comic.Title}
              </h1>
            </div>
            {!isEditing && (
              <div className="flex gap-2">
                <button
                  className={secondaryButtonClassName}
                  onClick={() => openEditor(comic)}
                  type="button"
                >
                  Edit comic
                </button>
                <button
                  aria-label={`Remove ${comic.Title}`}
                  className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
                  onClick={() => setIsRemovalPending(true)}
                  type="button"
                >
                  Remove comic
                </button>
              </div>
            )}
          </div>

          {isEditing ? (
            <form
              aria-label="Edit comic form"
              className="mt-8 grid gap-4 sm:grid-cols-2"
              onSubmit={(event) => handleSubmit(event, comic)}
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
              <div className="flex items-end gap-2 sm:col-span-2">
                <button
                  className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  type="submit"
                >
                  Save changes
                </button>
                <button
                  className={secondaryButtonClassName}
                  onClick={() => setIsEditing(false)}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-8 grid gap-5 text-sm sm:grid-cols-2">
              {[
                ["Authors", comic.Authors],
                ["Publisher", comic.Publisher],
                ["Category", comic.Category],
                ["Publication year", String(comic.PublicationYear)],
                ["Condition", comic.Condition],
                ["Price", comic.Price.toFixed(2)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-zinc-500 dark:text-zinc-400">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </article>
        {isRemovalPending && (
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
                  onClick={() => setIsRemovalPending(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                  onClick={() => {
                    removeComic(comic.BookId);
                    router.push("/comics");
                  }}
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
