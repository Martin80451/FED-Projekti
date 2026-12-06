import db from "@/../../server/data/createDatabase";
import { faker } from "@faker-js/faker";
import bcrypt from "bcrypt";

export async function findUser(email: string, pswrd: string) {
  const loginQuery = db.prepare("SELECT * FROM Users WHERE Email = (?)");
  const user = loginQuery.get(email);
  if (!user) return null;
  const isValid = await bcrypt.compare(user.password, pswrd);
  return isValid ? user : null;
}

export async function createUser(data: {
  name: string;
  email: string;
  password: string;
  repeat_password: string;
  phoneNumber: string;
}) {
  if (data.password !== data.repeat_password) {
    throw new Error("Passwords do not match.");
  }
  const hashedPassword = await bcrypt.hash(data.password, 10);
  const uuid = faker.string.uuid({ version: 7 });
  const [firstName, lastName] = data.name.split(" ");
  const registerQuery = db.prepare(
    "INSERT INTO Users VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  const user = registerQuery.get(
    uuid,
    firstName,
    lastName,
    data.email,
    data.phoneNumber,
    hashedPassword,
    "Employee",
    "N/A",
  );

  const { PasswordHash, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export default { createUser, findUser };
