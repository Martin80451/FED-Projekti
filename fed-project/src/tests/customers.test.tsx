import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CustomersPage from "../app/customers/page";

describe("CustomersPage", () => {
  it("shows the employee workspace and sample customers", () => {
    render(<CustomersPage />);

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
      "Actions",
    ]);
  });

  it("filters customers and shows details for the selected customer", () => {
    render(<CustomersPage />);

    fireEvent.change(screen.getByLabelText("Membership status"), {
      target: { value: "Inactive" },
    });

    expect(screen.getByText("1 of 3 customers")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Riley Jordan" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Alex Morgan" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Riley Jordan" }));

    const details = screen.getByRole("region", { name: "Riley Jordan" });
    expect(
      within(details).getByText("riley.jordan@example.com"),
    ).toBeInTheDocument();
    expect(within(details).getByText("Customer")).toBeInTheDocument();
    expect(within(details).getByText("None")).toBeInTheDocument();
  });

  it("adds, edits, and removes customers", () => {
    render(<CustomersPage />);

    fireEvent.click(screen.getByRole("button", { name: "Add customer" }));
    let form = screen.getByRole("form", { name: "Add customer form" });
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
      screen.getByRole("heading", { name: "Casey Quinn" }),
    ).toBeInTheDocument();
    expect(screen.getByText("4 of 4 customers")).toBeInTheDocument();
    const details = screen.getByRole("region", { name: "Casey Quinn" });
    expect(
      within(details).getByText("Moonlit City, Forest of Echoes"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Edit Casey Quinn" }));
    form = screen.getByRole("form", { name: "Edit customer form" });
    fireEvent.change(within(form).getByLabelText("Name"), {
      target: { value: "Casey Morgan" },
    });
    fireEvent.submit(form);

    expect(
      screen.getByRole("button", { name: "Casey Morgan" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Remove Casey Morgan" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm remove" }));

    expect(
      screen.queryByRole("button", { name: "Casey Morgan" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("3 of 3 customers")).toBeInTheDocument();
  });
});
