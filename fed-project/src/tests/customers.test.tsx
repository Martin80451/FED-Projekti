import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CustomerDetail from "../components/CustomerDetail";
import { CustomersProvider } from "../components/CustomersProvider";
import CustomersPage from "../app/customers/page";
import NewCustomerPage from "../app/customers/new/page";

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));

vi.mock("@/components/AuthProvider", () => ({
  useAuth: () => ({ token: "" }),
}));

vi.mock("next/navigation", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/navigation")>();

  return {
    ...actual,
    useRouter: () => ({ push: mockPush }),
  };
});

function renderWithCustomers(ui: ReactElement) {
  return render(<CustomersProvider>{ui}</CustomersProvider>);
}

describe("CustomersPage", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("shows the employee workspace and links customers to their detail pages", () => {
    renderWithCustomers(<CustomersPage />);

    expect(
      screen.getByRole("heading", { name: "Customers", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Browse and manage customer accounts."),
    ).toBeInTheDocument();
    expect(screen.getByText("3 of 3 customers")).toBeInTheDocument();
    expect(
      screen.getByText("Employee", { selector: "span" }),
    ).toBeInTheDocument();

    const table = screen.getByRole("table");

    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent?.trim()),
    ).toEqual([
      "Customer ID",
      "Name",
      "Email",
      "Role",
      "Membership status",
      "Owned books",
    ]);
    expect(screen.getByRole("link", { name: "Alex Morgan" })).toHaveAttribute(
      "href",
      "/customers/USR001",
    );
    expect(screen.getByRole("link", { name: "Add customer" })).toHaveAttribute(
      "href",
      "/customers/new",
    );
    expect(
      screen.queryByRole("button", { name: "Edit Alex Morgan" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Remove Alex Morgan" }),
    ).not.toBeInTheDocument();
  });

  it("filters customers by membership status", () => {
    renderWithCustomers(<CustomersPage />);

    fireEvent.change(screen.getByLabelText("Membership status"), {
      target: { value: "Inactive" },
    });

    expect(screen.getByText("1 of 3 customers")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Riley Jordan" }),
    ).toHaveAttribute("href", "/customers/USR003");
    expect(
      screen.queryByRole("link", { name: "Alex Morgan" }),
    ).not.toBeInTheDocument();
  });

  it("searches by customer id and email and shows an empty state", () => {
    renderWithCustomers(<CustomersPage />);

    fireEvent.change(screen.getByLabelText("Search customers"), {
      target: { value: "USR003" },
    });
    expect(screen.getByText("1 of 3 customers")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Riley Jordan" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search customers"), {
      target: { value: "jamie.taylor@" },
    });
    expect(
      screen.getByRole("link", { name: "Jamie Taylor" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search customers"), {
      target: { value: "not-a-customer" },
    });
    expect(
      screen.getByText("No customers match these filters"),
    ).toBeInTheDocument();
  });

  it("adds a customer to the shared customer list", () => {
    renderWithCustomers(
      <>
        <CustomersPage />
        <NewCustomerPage />
      </>,
    );

    const form = screen.getByRole("form", { name: "Add customer form" });
    fireEvent.change(within(form).getByLabelText("Name"), {
      target: { value: "Casey Quinn" },
    });
    fireEvent.change(within(form).getByLabelText("Email"), {
      target: { value: "casey.quinn@example.com" },
    });
    fireEvent.change(within(form).getByLabelText("Owned books"), {
      target: { value: "Moonlit City, Forest of Echoes" },
    });
    fireEvent.submit(form);

    expect(
      screen.getByRole("link", { name: "Casey Quinn" }),
    ).toHaveAttribute("href", "/customers/USR004");
    expect(screen.getByText("4 of 4 customers")).toBeInTheDocument();
    expect(mockPush).toHaveBeenCalledWith("/customers");
  });

  it("shows a customer detail", () => {
    renderWithCustomers(<CustomerDetail userId="USR001" />);

    expect(
      screen.getByRole("heading", { name: "Alex Morgan", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("alex.morgan@example.com")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to customers" }),
    ).toHaveAttribute("href", "/customers");
  });

  it("edits and removes a customer from the detail page", () => {
    renderWithCustomers(
      <>
        <CustomersPage />
        <CustomerDetail userId="USR001" />
      </>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit customer" }));
    const form = screen.getByRole("form", { name: "Edit customer form" });
    fireEvent.change(within(form).getByLabelText("Name"), {
      target: { value: "Alex Morgan Updated" },
    });
    fireEvent.submit(form);

    expect(
      screen.getByRole("link", { name: "Alex Morgan Updated" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Alex Morgan Updated",
        level: 1,
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Remove Alex Morgan Updated" }),
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm remove" }));

    expect(
      screen.queryByRole("link", { name: "Alex Morgan Updated" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("2 of 2 customers")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Customer not found" }),
    ).toBeInTheDocument();
    expect(mockPush).toHaveBeenCalledWith("/customers");
  });

  it("shows a not-found state for an unknown customer", () => {
    renderWithCustomers(<CustomerDetail userId="USR999" />);

    expect(
      screen.getByRole("heading", { name: "Customer not found" }),
    ).toBeInTheDocument();
  });
});
