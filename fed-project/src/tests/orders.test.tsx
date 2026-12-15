import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import OrdersPage from "../app/orders/page";
import NewOrderPage from "../app/orders/new/page";
import OrderDetail from "../components/OrderDetail";
import {
  calculateTotal,
  getNextOrderStatus,
  OrdersProvider,
  type OrderItem,
} from "../components/OrdersProvider";
import fetchHandler from "../utils/fetchHandler";

const { mockPush, mockToken } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockToken: { value: "" },
}));

vi.mock("@/components/AuthProvider", () => ({
  useAuth: () => ({ token: mockToken.value }),
}));

vi.mock("@/components/ComicsProvider", () => ({
  useComics: () => ({
    comics: [
      { BookId: 1, BackendId: "BOK001", Title: "Moonlit City", Price: 12.5 },
      {
        BookId: 2,
        BackendId: "BOK002",
        Title: "The Last Astronaut",
        Price: 9.99,
      },
      {
        BookId: 3,
        BackendId: "BOK003",
        Title: "Forest of Echoes",
        Price: 15,
      },
    ],
  }),
}));

vi.mock("@/components/CustomersProvider", () => ({
  useCustomers: () => ({
    customers: [
      { UserId: "USR001", Name: "Alex Morgan" },
      { UserId: "USR002", Name: "Jamie Taylor" },
      { UserId: "USR003", Name: "Riley Jordan" },
    ],
  }),
}));

vi.mock("@/utils/fetchHandler", () => ({
  default: vi.fn(),
}));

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

async function createSampleOrder() {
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
  fireEvent.submit(form);

  await waitFor(() =>
    expect(screen.getByRole("link", { name: "ORD001" })).toBeInTheDocument(),
  );
}

describe("OrdersPage", () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockToken.value = "";
    vi.mocked(fetchHandler).mockReset();
  });

  it("starts with no sample orders when the backend has not loaded", () => {
    renderWithOrders(<OrdersPage />);

    expect(
      screen.getByRole("heading", { name: "Orders", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("0 orders")).toBeInTheDocument();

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
    expect(rows).toHaveLength(2);
    expect(within(rows[1]).getByText("No orders to display")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Create order" }),
    ).toHaveAttribute("href", "/orders/new");
  });

  it("creates an order and navigates to its detail page", async () => {
    renderWithOrders(
      <>
        <OrdersPage />
        <NewOrderPage />
      </>,
    );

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

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "ORD001" }),
      ).toHaveAttribute("href", "/orders/ORD001");
      expect(screen.getByText("1 order")).toBeInTheDocument();
      expect(mockPush).toHaveBeenCalledWith("/orders/ORD001");
    });
  });

  it("requires a customer and valid quantities when creating an order", () => {
    renderWithOrders(<NewOrderPage />);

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

  it("advances an order through its status sequence", async () => {
    renderWithOrders(
      <>
        <OrdersPage />
        <NewOrderPage />
        <OrderDetail orderId="ORD001" />
      </>,
    );

    await createSampleOrder();
    fireEvent.click(
      screen.getByRole("button", { name: "Advance status to Processing" }),
    );
    await waitFor(() =>
      expect(screen.getByText("Processing", { selector: "dd" })).toBeInTheDocument(),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Advance status to Completed" }),
    );
    await waitFor(() => {
      expect(screen.getByText("Completed", { selector: "dd" })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "No further status" }),
      ).toBeDisabled();
    });
  });

  it("cancels an order without removing it", async () => {
    renderWithOrders(
      <>
        <OrdersPage />
        <NewOrderPage />
        <OrderDetail orderId="ORD001" />
      </>,
    );

    await createSampleOrder();
    mockPush.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Cancel order ORD001" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm cancellation" }));

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "ORD001" })).toBeInTheDocument();
      expect(screen.getByText("Cancelled", { selector: "dd" })).toBeInTheDocument();
      expect(screen.getByText("1 order")).toBeInTheDocument();
      expect(mockPush).not.toHaveBeenCalled();
    });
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

  it("loads backend orders with the authenticated request", async () => {
    mockToken.value = "employee-token";
    vi.mocked(fetchHandler).mockResolvedValue({
      data: Array.from({ length: 5 }, (_, index) => ({
          orderId: `order-${42 + index}`,
          userId: "USR001",
          customer: "Alex Morgan",
          date: "2026-12-01",
          items: [
            {
              bookId: "BOK001",
              title: "Moonlit City",
              quantity: 2,
              unitPrice: 12.5,
            },
          ],
          price: 25,
          status: "New",
        })),
    });

    renderWithOrders(
      <>
        <OrdersPage />
        <NewOrderPage />
      </>,
    );

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: "order-42" }),
      ).toHaveAttribute("href", "/orders/order-42");
    });
    expect(screen.getByText("5 orders")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "order-46" }),
    ).toHaveAttribute("href", "/orders/order-46");
    expect(screen.getAllByText("25.00")).toHaveLength(5);
    expect(fetchHandler).toHaveBeenCalledWith(
      "/api/orders",
      expect.objectContaining({
        method: "GET",
        headers: { Authorization: "Bearer employee-token" },
      }),
    );
  });

  it("posts a created order using backend customer and comic IDs", async () => {
    mockToken.value = "employee-token";
    vi.mocked(fetchHandler)
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: { orderId: "order-created" } })
      .mockResolvedValueOnce({
        data: [
          {
            orderId: "order-created",
            userId: "USR001",
            customer: "Alex Morgan",
            date: "2026-12-01",
            items: [
              {
                bookId: "BOK001",
                title: "Moonlit City",
                quantity: 1,
                unitPrice: 12.5,
              },
            ],
            price: 12.5,
            status: "New",
          },
        ],
      });

    renderWithOrders(
      <>
        <OrdersPage />
        <NewOrderPage />
      </>,
    );
    await waitFor(() =>
      expect(fetchHandler).toHaveBeenCalledWith(
        "/api/orders",
        expect.objectContaining({ method: "GET" }),
      ),
    );
    const form = screen.getByRole("form", { name: "Create order form" });
    fireEvent.change(within(form).getByLabelText("Customer"), {
      target: { value: "USR001" },
    });
    fireEvent.change(within(form).getByLabelText("Quantity for Moonlit City"), {
      target: { value: "1" },
    });
    fireEvent.submit(form);

    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/orders/order-created"),
    );
    expect(fetchHandler).toHaveBeenNthCalledWith(
      2,
      "/api/orders",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          userId: "USR001",
          items: [{ bookId: "BOK001", quantity: 1 }],
        }),
      }),
    );
  });

  it("updates status and cancels orders through the backend", async () => {
    mockToken.value = "employee-token";
    const makeBackendOrder = (status: string) => ({
      orderId: "ORD001",
      userId: "USR001",
      customer: "Alex Morgan",
      date: "2026-12-01",
      items: [
        {
          bookId: "BOK001",
          title: "Moonlit City",
          quantity: 1,
          unitPrice: 12.5,
        },
      ],
      price: 12.5,
      status,
    });

    vi.mocked(fetchHandler)
      .mockResolvedValueOnce({ data: [makeBackendOrder("New")] })
      .mockResolvedValueOnce({ data: { orderId: "ORD001" } })
      .mockResolvedValueOnce({ data: [makeBackendOrder("Processing")] })
      .mockResolvedValueOnce({ data: { orderId: "ORD001" } })
      .mockResolvedValueOnce({ data: [makeBackendOrder("Cancelled")] });

    renderWithOrders(
      <>
        <OrdersPage />
        <NewOrderPage />
        <OrderDetail orderId="ORD001" />
      </>,
    );

    await waitFor(() =>
      expect(screen.getByText("Alex Morgan", { selector: "td" })).toBeInTheDocument(),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Advance status to Processing" }),
    );
    await waitFor(() =>
      expect(screen.getByText("Processing", { selector: "dd" })).toBeInTheDocument(),
    );
    expect(fetchHandler).toHaveBeenNthCalledWith(
      2,
      "/api/orders/ORD001",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "Processing" }),
      }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Cancel order ORD001" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm cancellation" }));
    await waitFor(() => {
      expect(screen.getByText("Cancelled", { selector: "dd" })).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "ORD001" })).toBeInTheDocument();
      expect(screen.getByText("1 order")).toBeInTheDocument();
    });
    expect(fetchHandler).toHaveBeenNthCalledWith(
      4,
      "/api/orders/ORD001",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ status: "Cancelled" }),
      }),
    );
    expect(fetchHandler).toHaveBeenNthCalledWith(
      5,
      "/api/orders",
      expect.objectContaining({ method: "GET" }),
    );
    expect(mockPush).not.toHaveBeenCalled();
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
