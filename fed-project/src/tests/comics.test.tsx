import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ComicsPage from "../app/comics/page";

describe("ComicsPage", () => {
  it("shows the page heading, description, and empty collection count", () => {
    render(<ComicsPage />);

    expect(
      screen.getByRole("heading", { name: "Comics", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Browse all comics in your collection."),
    ).toBeInTheDocument();
    expect(screen.getByText("0 comics")).toBeInTheDocument();
  });

  it("shows the comics table headers and empty state", () => {
    render(<ComicsPage />);

    const table = screen.getByRole("table");

    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((header) => header.textContent?.trim()),
    ).toEqual([
      "Title",
      "Authors",
      "Publisher",
      "Category",
      "Publication year",
      "Condition",
      "Price",
    ]);
    expect(
      within(table).getByRole("row", { name: /No comics to display/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Comics will appear here when the collection is connected.",
      ),
    ).toBeInTheDocument();
  });
});