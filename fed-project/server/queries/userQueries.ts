import { db } from "../generated/db";
import bcrypt from "bcrypt";
import { faker } from "@faker-js/faker";

export async function findUserQuery(email: string, pswrd: string) {
  const user = await db.orm.public.User.where({
    email: email,
  }).first();
  console.log(user);
  if (!user) return null;
  const isValid = await bcrypt.compare(pswrd, user.passwordHash);
  console.log(isValid);
  return isValid ? user : null;
}

export async function createUserQuery(data: {
  name: string;
  email: string;
  password: string;
  repeat_password: string;
  phoneNumber: string;
  _role: string;
}) {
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
