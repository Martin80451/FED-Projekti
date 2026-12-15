import { db } from "../generated/db";
import type { Models } from "../generated/schema.d.ts";
import { faker } from "@faker-js/faker";

type ComicBookCreationData = {
  condition: string;
  publisher: string;
  publicationYear: string;
  language: string;
  status: string;
  bookId: string;
  format: string;
};

export async function getComicBooksQuery(
  params: Partial<Models.public_ComicBook>,
) {
  const [comicBooks, bookStock, comicBookAuthors, authors] =
    await Promise.all([
      db.orm.public.ComicBook.where({ ...params }).all(),
      db.orm.public.BookStock.all(),
      db.orm.public.ComicBookAuthor.all(),
      db.orm.public.Author.all(),
    ]);

  return comicBooks.map((comicBook) => {
    const stock = bookStock.find(
      (book) => book.bookId === comicBook.bookId,
    );
    const authorIds = comicBookAuthors
      .filter((relation) => relation.bookId === comicBook.bookId)
      .map((relation) => relation.authorId);
    const authorNames = authors
      .filter((author) => authorIds.includes(author.authorId))
      .map((author) => `${author.firstName} ${author.lastName}`);

    return {
      ...comicBook,
      category: stock?.category ?? "",
      price: stock?.price ?? 0,
      title: stock?.title ?? "",
      publicationYear: stock?.publicationYear ?? null,
      authors: authorNames.join(", "),
    };
  });
}

export async function getComicBookQuery(id: string) {
  const book = await db.orm.public.ComicBook.first({ isbn: id });
  return book;
}

export async function addComicBookQuery(data: ComicBookCreationData) {
  const isbn = faker.commerce.isbn();
  const dataWithIsbn = { isbn, ...data };
  const addedBook = db.orm.public.ComicBook.create(dataWithIsbn);
  return addedBook;
}

export async function modifyComicBookQuery(
  data: Partial<ComicBookCreationData>,
  id: string,
) {
  const modifiedBook = db.orm.public.ComicBook.where({
    isbn: id,
  }).update({ ...data });
  return modifiedBook;
}

export async function deleteComicBookQuery(id: string) {
  const deletedBook = db.orm.public.ComicBook.where({ isbn: id }).delete();
  return deletedBook;
}
