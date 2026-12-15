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

export const initialCustomers: Customer[] = [
  {
    UserId: "USR001",
    Name: "Alex Morgan",
    Role: "Customer",
    Email: "alex.morgan@example.com",
    MembershipStatus: "Active",
    OwnedBooks: ["Moonlit City", "Forest of Echoes"],
  },
  {
    UserId: "USR002",
    Name: "Jamie Taylor",
    Role: "Customer",
    Email: "jamie.taylor@example.com",
    MembershipStatus: "Active",
    OwnedBooks: ["The Last Astronaut"],
  },
  {
    UserId: "USR003",
    Name: "Riley Jordan",
    Role: "Customer",
    Email: "riley.jordan@example.com",
    MembershipStatus: "Inactive",
    OwnedBooks: [],
  },
];

export function CustomersProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [isLoading, setIsLoading] = useState(Boolean(token));
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);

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
