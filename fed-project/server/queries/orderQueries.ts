import { db } from "@/../../server/generated/db";
import bcrypt from "bcrypt";
import type { Models } from "@/../../server/generated/schema.d.ts";

type Status = "New" | "Processing" | "Cancelled" | "Completed";

// export async function createOrderQueries(data: UserData) {
//   if (data.password !== data.repeat_password) {
//     throw new Error("Passwords do not match.");
//   }

//   const hashedPassword = await bcrypt.hash(data.password, 10);
//   const [firstName, lastName] = data.name.split(" ");
//   const user = await db.orm.public.User.create({
//     firstName: firstName,
//     lastName: lastName,
//     email: data.email,
//     phoneNumber: data.phoneNumber,
//     passwordHash: hashedPassword,
//     role: data._role,
//     membershipStatus: "Inactive",
//   });
//   const { passwordHash, ...userWithoutPassword } = user;
//   return userWithoutPassword;
// }

export async function getAllOrders(params: Partial<Models.public_Order>) {
  const books = await db.orm.public.Order.where({ ...params }).all();
  return books;
}

export async function getOrder(id: string) {
  const book = await db.orm.public.Order.first({ orderId: id });
  return book;
}

export async function modifyOrderStatus(id: string, status: Status) {
  const modifiedOrder = db.orm.public.Order.where({ orderId: id }).update({
    status: status,
  });
  return modifiedOrder;
}
