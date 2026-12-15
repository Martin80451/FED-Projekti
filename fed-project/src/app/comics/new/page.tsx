"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useComics } from "@/components/ComicsProvider";
import type { Comic } from "@/lib/comics";
import { PageShell, uiStyles } from "@/components/ui";

type ComicForm = Omit<Comic, "BookId" | "PublicationYear" | "Price"> & {
  Price: string;
};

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
  const [formErrorField, setFormErrorField] = useState<
    "PublicationYear" | "Price" | null
  >(null);

  function clearFormError() {
    setFormError("");
    setFormErrorField(null);
  }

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
      setFormErrorField("PublicationYear");
      return;
    }

    if (
      typeof priceValue !== "string" ||
      priceValue.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setFormError("Enter a valid price of zero or more.");
      setFormErrorField("Price");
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
    <PageShell width="content">
      <Link
        className={uiStyles.link}
        href="/comics"
      >
        Back to comics
      </Link>
      <section className={`${uiStyles.panel} mt-6 p-6 sm:p-8`}>
        <div className="mb-6">
          <p className={uiStyles.workspaceLabel}>
            Employee workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Add a comic
          </h1>
          <p className="mt-2 text-text-muted">
            Enter the details for the new comic.
          </p>
        </div>
        <form
          aria-label="Add comic form"
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={handleSubmit}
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
              onChange={clearFormError}
              aria-describedby={
                formErrorField === "PublicationYear"
                  ? "comic-form-error"
                  : undefined
              }
              aria-invalid={formErrorField === "PublicationYear"}
              required
              type="number"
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
              onChange={(event) => {
                setForm({ ...form, Price: event.target.value });
                clearFormError();
              }}
              aria-describedby={
                formErrorField === "Price" ? "comic-form-error" : undefined
              }
              aria-invalid={formErrorField === "Price"}
              placeholder="0"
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
              Save comic
            </button>
            <Link className={uiStyles.secondaryButton} href="/comics">
              Cancel
            </Link>
          </div>
          {formError && (
            <p
              className="text-sm font-medium text-danger-foreground sm:col-span-2"
              id="comic-form-error"
              role="alert"
            >
              {formError}
            </p>
          )}
        </form>
      </section>
    </PageShell>
  );
}
