import { db } from "@/../../server/generated/db";
import bcrypt from "bcrypt";
import type { Models } from "@/../../server/generated/schema.d.ts";

type Status = "New" | "Processing" | "Cancelled" | "Completed";
type OrderData = { userId: string; orderItems: Models.public_OrderItem[] };

export async function createOrderQuery(data: OrderData) {
  let totalPrice = 0;
  for (const item of data.orderItems) {
    totalPrice += item.unitPrice;
  }

  const order = await db.orm.public.Order.create({
    userId: data.userId,
    items: (items) => items.create(data.orderItems),
    price: totalPrice,
  });
  return order;
}

export async function getAllOrdersQuery(params: Partial<Models.public_Order>) {
  const books = await db.orm.public.Order.where({ ...params }).all();
  return books;
}

export async function getOrderQuery(id: string) {
  const book = await db.orm.public.Order.first({ orderId: id });
  return book;
}

export async function modifyOrderStatusQuery(id: string, status: Status) {
  const modifiedOrder = db.orm.public.Order.where({ orderId: id }).update({
    status: status,
  });
  return modifiedOrder;
}
