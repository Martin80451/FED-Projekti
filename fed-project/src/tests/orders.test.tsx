import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import OrdersPage from "../app/orders/page";

describe("OrdersPage", () => {
  it("shows the page heading, description, and order count", () => {
    render(<OrdersPage />);

    expect(
      screen.getByRole("heading", { name: "Orders", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Browse all orders in your collection."),
    ).toBeInTheDocument();
    expect(screen.getByText("2 orders")).toBeInTheDocument();
  });

  it("shows the orders table headers", () => {
    render(<OrdersPage />);

    const table = screen.getByRole("table");

    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent?.trim()),
    ).toEqual([
      "Order ID",
      "Customer",
      "Total",
      "Status",
      "Owned books",
    ]);
  });

  it("renders both orders and their details", () => {
    render(<OrdersPage />);

    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");

    expect(rows).toHaveLength(3);
    expect(within(rows[1]).getByRole("rowheader", { name: "1" })).toBeInTheDocument();
    expect(within(rows[1]).getByText("Matti Teikäläine")).toBeInTheDocument();
    expect(within(rows[1]).getByText("24.5")).toBeInTheDocument();
    expect(within(rows[1]).getByText("New")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Book C, Book D, Book E")).toBeInTheDocument();

    expect(within(rows[2]).getByRole("rowheader", { name: "2" })).toBeInTheDocument();
    expect(within(rows[2]).getByText("Maija Ampiaine")).toBeInTheDocument();
    expect(within(rows[2]).getByText("12")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Completed")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Book A, Book B")).toBeInTheDocument();
  });
});