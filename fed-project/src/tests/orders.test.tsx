import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import OrdersPage from "../app/orders/page";

describe("OrdersPage", () => {
  it("shows the employee order workspace and order count", () => {
    render(<OrdersPage />);

    expect(
      screen.getByRole("heading", { name: "Orders", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Create customer orders and manage their status."),
    ).toBeInTheDocument();
    expect(screen.getByText("2 orders")).toBeInTheDocument();
    expect(
      screen.getByText("Employee", { selector: "span" }),
    ).toBeInTheDocument();
  });

  it("shows orders and their summary details", () => {
    render(<OrdersPage />);

    const table = screen.getByRole("table");

    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent?.trim()),
    ).toEqual([
      "Order ID",
      "Customer",
      "Date",
      "Comic books",
      "Total",
      "Status",
    ]);

    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3);
    expect(
      within(rows[1]).getByRole("rowheader", { name: "ORD001" }),
    ).toBeInTheDocument();
    expect(within(rows[1]).getByText("Alex Morgan")).toBeInTheDocument();
    expect(within(rows[1]).getByText("32.48")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Processing")).toBeInTheDocument();
    expect(
      within(rows[1]).getByText("Moonlit City, The Last Astronaut"),
    ).toBeInTheDocument();

    expect(
      within(rows[2]).getByRole("rowheader", { name: "ORD002" }),
    ).toBeInTheDocument();
    expect(within(rows[2]).getByText("Jamie Taylor")).toBeInTheDocument();
    expect(within(rows[2]).getByText("15.00")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Completed")).toBeInTheDocument();
    expect(
      within(rows[2]).getByText("Forest of Echoes"),
    ).toBeInTheDocument();
  });

  it("creates a multi-comic order and calculates its total", () => {
    render(<OrdersPage />);

    fireEvent.click(screen.getByRole("button", { name: "Create order" }));
    const form = screen.getByRole("form", { name: "Create order form" });
    fireEvent.change(within(form).getByLabelText("Customer"), {
      target: { value: "USR001" },
    });
    fireEvent.change(within(form).getByLabelText("Quantity for Moonlit City"), {
      target: { value: "1" },
    });
    fireEvent.change(
      within(form).getByLabelText("Quantity for The Last Astronaut"),
      { target: { value: "2" } },
    );

    expect(within(form).getByLabelText("Order total")).toHaveTextContent(
      "32.48",
    );

    fireEvent.submit(form);

    const details = screen.getByRole("region", { name: "Order ORD003" });
    expect(within(details).getByText(/Alex Morgan/)).toBeInTheDocument();
    expect(within(details).getByText("Moonlit City")).toBeInTheDocument();
    expect(
      within(details).getByText("The Last Astronaut"),
    ).toBeInTheDocument();
    expect(within(details).getByText("32.48")).toBeInTheDocument();
    expect(screen.getByText("3 orders")).toBeInTheDocument();
  });

  it("requires a comic book and allows employees to update order status", () => {
    render(<OrdersPage />);

    fireEvent.click(screen.getByRole("button", { name: "Create order" }));
    const form = screen.getByRole("form", { name: "Create order form" });
    fireEvent.change(within(form).getByLabelText("Customer"), {
      target: { value: "USR001" },
    });
    fireEvent.submit(form);

    expect(
      within(form).getByRole("alert"),
    ).toHaveTextContent("Add at least one comic book to the order.");
    expect(screen.getByText("2 orders")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "ORD001" }));
    const details = screen.getByRole("region", { name: "Order ORD001" });
    fireEvent.change(within(details).getByLabelText("Order status"), {
      target: { value: "Cancelled" },
    });
    fireEvent.click(
      within(details).getByRole("button", { name: "Update status" }),
    );

    expect(
      within(details).getByLabelText("Order status"),
    ).toHaveValue("Cancelled");
    const ordersTable = screen.getAllByRole("table")[1];
    const orderRow = within(ordersTable).getByRole("row", {
      name: /ORD001/,
    });
    expect(within(orderRow).getByText("Cancelled")).toBeInTheDocument();
  });
});
