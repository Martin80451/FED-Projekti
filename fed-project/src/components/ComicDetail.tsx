"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useComics } from "@/components/ComicsProvider";
import type { Comic } from "@/lib/comics";
import { PageShell, uiStyles } from "@/components/ui";

type ComicForm = Omit<Comic, "BookId">;

type ComicDetailProps = {
  bookId: number;
};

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
      <PageShell width="content">
          <h1 className="text-3xl font-bold">Comic not found</h1>
          <Link
            className={`${uiStyles.link} mt-4 inline-block`}
            href="/comics"
          >
            Back to comics
          </Link>
      </PageShell>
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
    <PageShell width="content">
        <Link
          className={uiStyles.link}
          href="/comics"
        >
          Back to comics
        </Link>
        <article className={`${uiStyles.panel} mt-6 p-6 sm:p-8`}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className={uiStyles.workspaceLabel}>
                Comic #{comic.BookId}
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {comic.Title}
              </h1>
            </div>
            {!isEditing && (
              <div className="flex gap-2">
                <button
                  className={uiStyles.secondaryButton}
                  onClick={() => openEditor(comic)}
                  type="button"
                >
                  Edit comic
                </button>
                <button
                  aria-label={`Remove ${comic.Title}`}
                  className={uiStyles.dangerButton}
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
              <label className={uiStyles.label}>
                Title
                <input
                  className={uiStyles.field}
                  name="Title"
                  onChange={(event) =>
                    setForm({ ...form, Title: event.target.value })
                  }
                  required
                  value={form.Title}
                />
              </label>
              <label className={uiStyles.label}>
                Authors
                <input
                  className={uiStyles.field}
                  name="Authors"
                  onChange={(event) =>
                    setForm({ ...form, Authors: event.target.value })
                  }
                  required
                  value={form.Authors}
                />
              </label>
              <label className={uiStyles.label}>
                Publisher
                <input
                  className={uiStyles.field}
                  name="Publisher"
                  onChange={(event) =>
                    setForm({ ...form, Publisher: event.target.value })
                  }
                  required
                  value={form.Publisher}
                />
              </label>
              <label className={uiStyles.label}>
                Category
                <input
                  className={uiStyles.field}
                  name="Category"
                  onChange={(event) =>
                    setForm({ ...form, Category: event.target.value })
                  }
                  required
                  value={form.Category}
                />
              </label>
              <label className={uiStyles.label}>
                Publication year
                <input
                  className={uiStyles.field}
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
              <label className={uiStyles.label}>
                Condition
                <input
                  className={uiStyles.field}
                  name="Condition"
                  onChange={(event) =>
                    setForm({ ...form, Condition: event.target.value })
                  }
                  required
                  value={form.Condition}
                />
              </label>
              <label className={uiStyles.label}>
                Price
                <input
                  className={uiStyles.field}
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
                  className={uiStyles.primaryButton}
                  type="submit"
                >
                  Save changes
                </button>
                <button
                  className={uiStyles.secondaryButton}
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
                  <dt className="text-text-subtle">{label}</dt>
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
            <div className="w-full max-w-md rounded-xl bg-surface p-6 shadow-xl">
              <h2
                className="text-lg font-semibold"
                id="remove-confirmation-heading"
              >
                Remove comic?
              </h2>
              <p className="mt-2 text-sm text-text-muted">
                This removes the comic from the in-memory catalogue.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  className={uiStyles.secondaryButton}
                  onClick={() => setIsRemovalPending(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className={uiStyles.dangerAction}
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
    </PageShell>
  );
}
