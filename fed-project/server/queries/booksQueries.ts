import { db } from "@/../../server/generated/db";
import type { Models } from "@/../../server/generated/schema.d.ts";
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
  const books = await db.orm.public.ComicBook.where({ ...params }).all();
  return books;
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
