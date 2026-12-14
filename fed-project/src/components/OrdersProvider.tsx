"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type OrderStatus = "New" | "Processing" | "Completed" | "Cancelled";

export type Customer = {
  id: string;
  name: string;
};

export type Comic = {
  id: string;
  title: string;
  price: number;
};

export type OrderItem = {
  comicId: string;
  title: string;
  quantity: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  customerId: string;
  customer: string;
  date: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
};

type NewOrder = Omit<Order, "id">;

type OrdersContextValue = {
  orders: Order[];
  addOrder: (order: NewOrder) => string;
  updateOrder: (order: Order) => void;
  removeOrder: (orderId: string) => void;
  advanceOrderStatus: (orderId: string) => void;
};

export const customers: Customer[] = [
  { id: "USR001", name: "Alex Morgan" },
  { id: "USR002", name: "Jamie Taylor" },
  { id: "USR003", name: "Riley Jordan" },
];

export const comics: Comic[] = [
  { id: "BOK001", title: "Moonlit City", price: 12.5 },
  { id: "BOK002", title: "The Last Astronaut", price: 9.99 },
  { id: "BOK003", title: "Forest of Echoes", price: 15 },
];

export const orderStatuses: OrderStatus[] = [
  "New",
  "Processing",
  "Completed",
  "Cancelled",
];

export function calculateTotal(items: OrderItem[]) {
  const totalInCents = items.reduce(
    (total, item) =>
      total + Math.round(item.quantity * item.unitPrice * 100),
    0,
  );
  return totalInCents / 100;
}

export function getNextOrderStatus(
  status: OrderStatus,
): OrderStatus | undefined {
  if (status === "New") {
    return "Processing";
  }
  if (status === "Processing") {
    return "Completed";
  }
  return undefined;
}

const initialOrders: Order[] = [
  {
    id: "ORD001",
    customerId: "USR001",
    customer: "Alex Morgan",
    date: "2026-11-20",
    items: [
      {
        comicId: "BOK001",
        title: "Moonlit City",
        quantity: 1,
        unitPrice: 12.5,
      },
      {
        comicId: "BOK002",
        title: "The Last Astronaut",
        quantity: 2,
        unitPrice: 9.99,
      },
    ],
    total: 32.48,
    status: "Processing",
  },
  {
    id: "ORD002",
    customerId: "USR002",
    customer: "Jamie Taylor",
    date: "2026-11-21",
    items: [
      {
        comicId: "BOK003",
        title: "Forest of Echoes",
        quantity: 1,
        unitPrice: 15,
      },
    ],
    total: 15,
    status: "Completed",
  },
];

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState(initialOrders);

  function addOrder(order: NewOrder) {
    const nextOrderNumber =
      Math.max(
        0,
        ...orders.map((item) => Number(item.id.match(/\d+$/)?.[0] ?? 0)),
      ) + 1;
    const id = `ORD${String(nextOrderNumber).padStart(3, "0")}`;

    setOrders((currentOrders) => [...currentOrders, { ...order, id }]);
    return id;
  }

  function updateOrder(updatedOrder: Order) {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === updatedOrder.id ? updatedOrder : order,
      ),
    );
  }

  function removeOrder(orderId: string) {
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order.id !== orderId),
    );
  }

  function advanceOrderStatus(orderId: string) {
    setOrders((currentOrders) =>
      currentOrders.map((order) => {
        if (order.id !== orderId) {
          return order;
        }

        const nextStatus = getNextOrderStatus(order.status);
        return nextStatus ? { ...order, status: nextStatus } : order;
      }),
    );
  }

  return (
    <OrdersContext.Provider
      value={{ orders, addOrder, updateOrder, removeOrder, advanceOrderStatus }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);

  if (!context) {
    throw new Error("useOrders must be used within an OrdersProvider.");
  }

  return context;
}
