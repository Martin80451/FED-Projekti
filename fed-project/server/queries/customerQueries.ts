import { db } from "../generated/db";
import bcrypt from "bcrypt";
import type { Models } from "../generated/schema.d.ts";

type UserData = {
  name: string;
  email: string;
  password: string;
  repeat_password: string;
  phoneNumber: string;
  _role: string;
};

export async function getCustomersQuery(params: Partial<Models.public_User>) {
  const [users, userComicBooks, comicBooks, bookStocks] = await Promise.all([
    db.orm.public.User.where({ ...params, role: "Customer" }).all(),
    db.orm.public.UserComicBook.all(),
    db.orm.public.ComicBook.all(),
    db.orm.public.BookStock.all(),
  ]);
  const bookIdByIsbn = new Map(
    comicBooks.map((comicBook) => [comicBook.isbn, comicBook.bookId]),
  );
  const titleByBookId = new Map(
    bookStocks.map((bookStock) => [bookStock.bookId, bookStock.title]),
  );
  const ownedBooksByUser = new Map<string, string[]>();

  for (const ownedBook of userComicBooks) {
    const bookId = bookIdByIsbn.get(ownedBook.isbn);
    const title = bookId ? titleByBookId.get(bookId) : undefined;
    if (!title) continue;

    const titles = ownedBooksByUser.get(ownedBook.userId) ?? [];
    titles.push(title);
    ownedBooksByUser.set(ownedBook.userId, titles);
  }

  return users.map((user) => ({
    userId: user.userId,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    membershipStatus: user.membershipStatus,
    ownedBooks: ownedBooksByUser.get(user.userId) ?? [],
  }));
}

export async function getCustomerQuery(id: string) {
  const book = await db.orm.public.User.first({ userId: id });
  return book;
}

export async function createCustomerQuery(data: UserData) {
  if (data.password !== data.repeat_password) {
    throw new Error("Passwords do not match.");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const [firstName, lastName] = data.name.split(" ");
  const user = await db.orm.public.User.create({
    firstName: firstName,
    lastName: lastName,
    email: data.email,
    phoneNumber: data.phoneNumber,
    passwordHash: hashedPassword,
    role: data._role,
    membershipStatus: "Inactive",
  });
  const { passwordHash, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function modifyCustomerQuery(data: Partial<UserData>, id: string) {
  const modifiedUser = db.orm.public.User.where({
    userId: id,
  }).update({ ...data });
  return modifiedUser;
}

export async function deleteCustomerQuery(id: string) {
  const deletedUser = db.orm.public.User.where({ userId: id }).delete();
  return deletedUser;
}
