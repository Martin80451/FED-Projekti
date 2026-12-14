"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type Customer = {
  UserId: string;
  Name: string;
  Role: string;
  Email: string;
  MembershipStatus: string;
  OwnedBooks: string[];
};

type NewCustomer = Omit<Customer, "UserId">;

type CustomersContextValue = {
  customers: Customer[];
  addCustomer: (customer: NewCustomer) => void;
  updateCustomer: (customer: Customer) => void;
  removeCustomer: (userId: string) => void;
};

const initialCustomers: Customer[] = [
  {
    UserId: "USR001",
    Name: "Alex Morgan",
    Role: "Customer",
    Email: "alex.morgan@example.com",
    MembershipStatus: "Active",
    OwnedBooks: ["Moonlit City", "The Last Astronaut"],
  },
  {
    UserId: "USR002",
    Name: "Jamie Taylor",
    Role: "Customer",
    Email: "jamie.taylor@example.com",
    MembershipStatus: "Active",
    OwnedBooks: ["Forest of Echoes"],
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

const CustomersContext = createContext<CustomersContextValue | null>(null);

export function CustomersProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState(initialCustomers);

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
      value={{ customers, addCustomer, updateCustomer, removeCustomer }}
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
