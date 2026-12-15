import { db } from "../generated/db";
import type { Models } from "../generated/schema.d.ts";

type Status = NonNullable<Models.public_Order["status"]>;
type OrderLineInput = { bookId: string; quantity: number };
type OrderInput = { userId: string; items: OrderLineInput[] };
type DatabaseClient = Pick<typeof db, "orm">;

function orderError(message: string, statusCode: number) {
  return Object.assign(new Error(message), { statusCode });
}

function validateOrderInput(data: OrderInput) {
  if (
    !data ||
    typeof data.userId !== "string" ||
    !data.userId.trim() ||
    !Array.isArray(data.items) ||
    data.items.length === 0
  ) {
    throw orderError("A customer and at least one comic are required.", 400);
  }

  const bookIds = new Set<string>();
  for (const item of data.items) {
    if (
      !item ||
      typeof item.bookId !== "string" ||
      !item.bookId.trim() ||
      bookIds.has(item.bookId) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      throw orderError("Comic quantities must be whole numbers between 1 and 99.", 400);
    }
    bookIds.add(item.bookId);
  }
}

async function getOrderItemAllocations(
  client: DatabaseClient,
  orderLines: OrderLineInput[],
  orderId?: string,
) {
  const [comicBooks, orderItems, bookStocks] = await Promise.all([
    client.orm.public.ComicBook.all(),
    client.orm.public.OrderItem.all(),
    client.orm.public.BookStock.all(),
  ]);
  const currentOrderItems = orderItems.filter(
    (item) => item.orderId === orderId,
  );
  const reservedIsbns = new Set(
    orderItems
      .filter((item) => item.orderId !== orderId)
      .map((item) => item.isbn),
  );
  const allocations: { isbn: string; unitPrice: number }[] = [];

  for (const line of orderLines) {
    const stock = bookStocks.find((item) => item.bookId === line.bookId);
    if (!stock) {
      throw orderError(`Comic ${line.bookId} was not found.`, 404);
    }

    const currentCopies = currentOrderItems
      .filter((item) => {
        const comic = comicBooks.find((book) => book.isbn === item.isbn);
        return comic?.bookId === line.bookId;
      })
      .map((item) => item.isbn);
    const availableCopies = comicBooks
      .filter(
        (comic) =>
          comic.bookId === line.bookId &&
          comic.status === "Available" &&
          !reservedIsbns.has(comic.isbn),
      )
      .map((comic) => comic.isbn);
    const selectedCopies = [...currentCopies, ...availableCopies].slice(
      0,
      line.quantity,
    );

    if (selectedCopies.length < line.quantity) {
      throw orderError(`Not enough available copies of ${stock.title}.`, 409);
    }

    allocations.push(
      ...selectedCopies.map((isbn) => ({ isbn, unitPrice: stock.price })),
    );
  }

  return allocations;
}

async function validateCustomer(client: DatabaseClient, userId: string) {
  const customer = await client.orm.public.User.first({ userId });
  if (!customer || customer.role !== "Customer") {
    throw orderError("Customer not found.", 404);
  }
}

export async function createOrderQuery(data: OrderInput) {
  validateOrderInput(data);

  return db.transaction(async (tx) => {
    await validateCustomer(tx, data.userId);
    const allocations = await getOrderItemAllocations(tx, data.items);
    const totalPrice =
      Math.round(
        allocations.reduce((total, item) => total + item.unitPrice, 0) * 100,
      ) / 100;
    const order = await tx.orm.public.Order.create({
      userId: data.userId,
      price: totalPrice,
      status: "New",
    });

    for (const item of allocations) {
      await tx.orm.public.OrderItem.create({
        orderId: order.orderId,
        ...item,
      });
    }

    return order;
  });
}

export async function getAllOrdersQuery() {
  const [orders, users, orderItems, comicBooks, bookStocks] = await Promise.all([
    db.orm.public.Order.all(),
    db.orm.public.User.all(),
    db.orm.public.OrderItem.all(),
    db.orm.public.ComicBook.all(),
    db.orm.public.BookStock.all(),
  ]);

  return orders.map((order) => {
    const user = users.find((item) => item.userId === order.userId);
    const itemsByComic = new Map<
      string,
      { bookId: string; title: string; quantity: number; unitPrice: number }
    >();

    for (const orderItem of orderItems.filter(
      (item) => item.orderId === order.orderId,
    )) {
      const comic = comicBooks.find((item) => item.isbn === orderItem.isbn);
      const stock = comic && bookStocks.find((item) => item.bookId === comic.bookId);
      if (!comic || !stock) continue;

      const existing = itemsByComic.get(stock.bookId);
      if (existing) {
        existing.quantity += 1;
      } else {
        itemsByComic.set(stock.bookId, {
          bookId: stock.bookId,
          title: stock.title,
          quantity: 1,
          unitPrice: orderItem.unitPrice,
        });
      }
    }

    return {
      orderId: order.orderId,
      userId: order.userId,
      customer: `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim(),
      date: order.date,
      items: [...itemsByComic.values()],
      price: order.price,
      status: order.status ?? "New",
    };
  });
}

export async function getOrderQuery(id: string) {
  const orders = await getAllOrdersQuery();
  return orders.find((order) => order.orderId === id);
}

export async function modifyOrderStatusQuery(id: string, status: Status) {
  return db.orm.public.Order.where({ orderId: id }).update({ status });
}
