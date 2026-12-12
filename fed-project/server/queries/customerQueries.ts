import { db } from "@/../../server/generated/db";
import bcrypt from "bcrypt";
import type { Models } from "@/../../server/generated/schema.d.ts";

type UserData = {
  name: string;
  email: string;
  password: string;
  repeat_password: string;
  phoneNumber: string;
  _role: string;
};

export async function getCustomersQuery(params: Partial<Models.public_User>) {
  const books = await db.orm.public.User.where({ ...params }).all();
  return books;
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
