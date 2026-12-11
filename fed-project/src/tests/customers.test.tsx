import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CustomersPage from "../app/customers/page";

describe("CustomersPage", () => {
  it("shows the page heading, description, and empty collection count", () => {
    render(<CustomersPage />);

    expect(
      screen.getByRole("heading", { name: "Customers", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Browse all customers in your collection."),
    ).toBeInTheDocument();
    expect(screen.getByText("0 customers")).toBeInTheDocument();
  });

  it("shows the customers table headers and empty state", () => {
    render(<CustomersPage />);

    const table = screen.getByRole("table");

    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent?.trim()),
    ).toEqual([
      "Name",
      "Email",
      "Role",
      "Membership status",
      "Owned books",
    ]);
    expect(
      within(table).getByRole("row", { name: /No customers to display/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Customer records will appear here when the collection is connected.",
      ),
    ).toBeInTheDocument();
  });
});