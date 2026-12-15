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

export type Customer = {
  UserId: string;
  Name: string;
  Role: string;
  Email: string;
  MembershipStatus: string;
  OwnedBooks: string[];
};

type NewCustomer = Omit<Customer, "UserId">;

type BackendCustomer = {
  userId: string;
  firstName: string;
  lastName: string;
  role: string;
  email: string;
  membershipStatus: string;
  ownedBooks?: string[];
};

type CustomersContextValue = {
  customers: Customer[];
  isLoading: boolean;
  error: Error | null;
  addCustomer: (customer: NewCustomer) => void;
  updateCustomer: (customer: Customer) => void;
  removeCustomer: (userId: string) => void;
};

const CustomersContext = createContext<CustomersContextValue | null>(null);

export function CustomersProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    fetchHandler<{ data: BackendCustomer[] }>("/api/customers", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        setCustomers(
          response.data.map((customer) => ({
            UserId: customer.userId,
            Name: `${customer.firstName} ${customer.lastName}`.trim(),
            Role: customer.role,
            Email: customer.email,
            MembershipStatus: customer.membershipStatus,
            OwnedBooks: Array.isArray(customer.ownedBooks)
              ? customer.ownedBooks
              : [],
          })),
        );
        setError(null);
      })
      .catch((fetchError: unknown) => {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }
        setError(
          fetchError instanceof Error
            ? fetchError
            : new Error("Failed to load customers."),
        );
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [token]);

  function addCustomer(customer: NewCustomer) {
    const nextUserNumber =
      Math.max(
        0,
        ...customers.map((item) =>
          Number(item.UserId.match(/\d+$/)?.[0] ?? 0),
        ),
      ) + 1;
    const newCustomer = {
      ...customer,
      UserId: `USR${String(nextUserNumber).padStart(3, "0")}`,
    };

    setCustomers((currentCustomers) => [...currentCustomers, newCustomer]);
  }

  function updateCustomer(updatedCustomer: Customer) {
    setCustomers((currentCustomers) =>
      currentCustomers.map((customer) =>
        customer.UserId === updatedCustomer.UserId
          ? updatedCustomer
          : customer,
      ),
    );
  }

  function removeCustomer(userId: string) {
    setCustomers((currentCustomers) =>
      currentCustomers.filter((customer) => customer.UserId !== userId),
    );
  }

  return (
    <CustomersContext.Provider
      value={{
        customers,
        isLoading,
        error,
        addCustomer,
        updateCustomer,
        removeCustomer,
      }}
    >
      {children}
    </CustomersContext.Provider>
  );
}

export function useCustomers() {
  const context = useContext(CustomersContext);

  if (!context) {
    throw new Error("useCustomers must be used within a CustomersProvider.");
  }

  return context;
}
