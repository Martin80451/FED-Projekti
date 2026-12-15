import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OrdersPage from "../app/orders/page";
import OrderDetail from "../components/OrderDetail";
import {
  calculateTotal,
  getNextOrderStatus,
  OrdersProvider,
  type OrderItem,
} from "../components/OrdersProvider";

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));

vi.mock("next/navigation", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/navigation")>();

  return {
    ...actual,
    useRouter: () => ({ push: mockPush }),
  };
});

function renderWithOrders(ui: ReactElement) {
  return render(<OrdersProvider>{ui}</OrdersProvider>);
}

describe("OrdersPage", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("shows orders and links each order to its detail route", () => {
    renderWithOrders(<OrdersPage />);

    expect(
      screen.getByRole("heading", { name: "Orders", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("2 orders")).toBeInTheDocument();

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
      within(rows[1]).getByRole("link", { name: "ORD001" }),
    ).toHaveAttribute("href", "/orders/ORD001");
    expect(within(rows[1]).getByText("Alex Morgan")).toBeInTheDocument();
    expect(within(rows[1]).getByText("32.48")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Processing")).toBeInTheDocument();
  });

  it("creates an order and navigates to its detail page", () => {
    renderWithOrders(<OrdersPage />);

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

    expect(
      screen.getByRole("link", { name: "ORD003" }),
    ).toHaveAttribute("href", "/orders/ORD003");
    expect(screen.getByText("3 orders")).toBeInTheDocument();
    expect(mockPush).toHaveBeenCalledWith("/orders/ORD003");
  });

  it("requires a customer and valid quantities when creating an order", () => {
    renderWithOrders(<OrdersPage />);

    fireEvent.click(screen.getByRole("button", { name: "Create order" }));
    const form = screen.getByRole("form", { name: "Create order form" });
    fireEvent.submit(form);
    expect(within(form).getByRole("alert")).toHaveTextContent(
      "Select a customer for this order.",
    );

    fireEvent.change(within(form).getByLabelText("Customer"), {
      target: { value: "USR001" },
    });
    fireEvent.change(
      within(form).getByLabelText("Quantity for Moonlit City"),
      { target: { value: "100" } },
    );
    fireEvent.submit(form);
    expect(within(form).getByRole("alert")).toHaveTextContent(
      "Comic quantities must be whole numbers between zero and 99.",
    );
  });

  it("edits an order and advances its status from the detail route", () => {
    renderWithOrders(
      <>
        <OrdersPage />
        <OrderDetail orderId="ORD001" />
      </>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit order" }));
    const form = screen.getByRole("form", { name: "Edit order form" });
    fireEvent.change(within(form).getByLabelText("Customer"), {
      target: { value: "USR003" },
    });
    fireEvent.change(within(form).getByLabelText("Moonlit City"), {
      target: { value: "2" },
    });
    fireEvent.submit(form);

    const ordersTable = screen.getAllByRole("table")[0];
    const orderRow = within(ordersTable).getByRole("row", {
      name: /ORD001/,
    });
    expect(within(orderRow).getByText("Riley Jordan")).toBeInTheDocument();
    expect(within(orderRow).getByText("44.98")).toBeInTheDocument();
    expect(screen.getByText("Riley Jordan", { selector: "dd" })).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Advance status to Completed" }),
    );
    expect(screen.getByText("Completed", { selector: "dd" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "No further status" }),
    ).toBeDisabled();
  });

  it("requires at least one comic when editing and removes an order", () => {
    renderWithOrders(
      <>
        <OrdersPage />
        <OrderDetail orderId="ORD001" />
      </>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit order" }));
    const form = screen.getByRole("form", { name: "Edit order form" });
    fireEvent.change(within(form).getByLabelText("Moonlit City"), {
      target: { value: "0" },
    });
    fireEvent.change(within(form).getByLabelText("The Last Astronaut"), {
      target: { value: "0" },
    });
    fireEvent.change(within(form).getByLabelText("Forest of Echoes"), {
      target: { value: "0" },
    });
    fireEvent.submit(form);

    expect(within(form).getByRole("alert")).toHaveTextContent(
      "Add at least one comic book to the order.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove order ORD001" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm remove" }));

    expect(
      screen.queryByRole("link", { name: "ORD001" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Order not found" })).toBeInTheDocument();
    expect(screen.getByText("1 order")).toBeInTheDocument();
    expect(mockPush).toHaveBeenCalledWith("/orders");
  });

  it("shows a not-found state for an unknown order id", () => {
    renderWithOrders(<OrderDetail orderId="ORD999" />);

    expect(
      screen.getByRole("heading", { name: "Order not found" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to orders" }),
    ).toHaveAttribute("href", "/orders");
  });
});

describe("order helpers", () => {
  it("calculates totals in cents and advances statuses in sequence", () => {
    const items: OrderItem[] = [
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
    ];

    expect(calculateTotal(items)).toBe(32.48);
    expect(getNextOrderStatus("New")).toBe("Processing");
    expect(getNextOrderStatus("Processing")).toBe("Completed");
    expect(getNextOrderStatus("Completed")).toBeUndefined();
    expect(getNextOrderStatus("Cancelled")).toBeUndefined();
  });
});
