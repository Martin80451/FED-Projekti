"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/components/AuthProvider";
import fetchHandler from "@/utils/fetchHandler";

export type OrderStatus = "New" | "Processing" | "Completed" | "Cancelled";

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

type BackendOrder = {
  orderId: string;
  userId: string;
  customer: string;
  date: string;
  items: {
    bookId: string;
    title: string;
    quantity: number;
    unitPrice: number;
  }[];
  price: number;
  status: string | null;
};

type OrdersContextValue = {
  orders: Order[];
  isLoading: boolean;
  error: Error | null;
  addOrder: (order: NewOrder) => Promise<string>;
  cancelOrder: (orderId: string) => Promise<void>;
  advanceOrderStatus: (orderId: string) => Promise<void>;
};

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

const OrdersContext = createContext<OrdersContextValue | null>(null);

function mapBackendOrder(order: BackendOrder): Order {
  return {
    id: order.orderId,
    customerId: order.userId,
    customer: order.customer,
    date: order.date,
    items: order.items.map((item) => ({
      comicId: item.bookId,
      title: item.title,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
    total: order.price,
    status:
      order.status === "Processing" ||
      order.status === "Completed" ||
      order.status === "Cancelled"
        ? order.status
        : "New",
  };
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadedToken, setLoadedToken] = useState("");
  const [error, setError] = useState<Error | null>(null);
  const isLoading = Boolean(token) && loadedToken !== token;

  async function loadOrders() {
    const response = await fetchHandler<{ data: BackendOrder[] }>("/api/orders", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    });
    setOrders(response.data.map(mapBackendOrder));
    setError(null);
  }

  useEffect(() => {
    if (!token) {
      return;
    }

    const controller = new AbortController();
    fetchHandler<{ data: BackendOrder[] }>("/api/orders", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        setOrders(response.data.map(mapBackendOrder));
        setError(null);
      })
      .catch((fetchError: unknown) => {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }
        setError(
          fetchError instanceof Error
            ? fetchError
            : new Error("Failed to load orders."),
        );
      })
      .finally(() => setLoadedToken(token));

    return () => controller.abort();
  }, [token]);

  async function refreshAfterMutation() {
    if (token) {
      await loadOrders();
    }
  }

  async function addOrder(order: NewOrder) {
    if (!token) {
      const nextOrderNumber =
        Math.max(
          0,
          ...orders.map((item) => Number(item.id.match(/\d+$/)?.[0] ?? 0)),
        ) + 1;
      const id = `ORD${String(nextOrderNumber).padStart(3, "0")}`;
      setOrders((currentOrders) => [...currentOrders, { ...order, id }]);
      return id;
    }

    try {
      const response = await fetchHandler<{ data: { orderId: string } }>(
        "/api/orders",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: order.customerId,
            items: order.items.map((item) => ({
              bookId: item.comicId,
              quantity: item.quantity,
            })),
          }),
        },
      );
      await refreshAfterMutation();
      return response.data.orderId;
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError
          : new Error("Failed to create order."),
      );
      throw mutationError;
    }
  }

  async function cancelOrder(orderId: string) {
    if (!token) {
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId ? { ...order, status: "Cancelled" } : order,
        ),
      );
      return;
    }

    try {
      await fetchHandler(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "Cancelled" }),
      });
      await refreshAfterMutation();
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError
          : new Error("Failed to cancel order."),
      );
      throw mutationError;
    }
  }

  async function advanceOrderStatus(orderId: string) {
    const order = orders.find((item) => item.id === orderId);
    const nextStatus = order && getNextOrderStatus(order.status);
    if (!order || !nextStatus) return;

    if (!token) {
      setOrders((currentOrders) =>
        currentOrders.map((item) =>
          item.id === orderId ? { ...item, status: nextStatus } : item,
        ),
      );
      return;
    }

    try {
      await fetchHandler(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      await refreshAfterMutation();
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? mutationError
          : new Error("Failed to update order status."),
      );
      throw mutationError;
    }
  }

  return (
    <OrdersContext.Provider
      value={{
        orders,
        isLoading,
        error,
        addOrder,
        cancelOrder,
        advanceOrderStatus,
      }}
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
