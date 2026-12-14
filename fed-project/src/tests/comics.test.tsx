import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ComicsPage from "../app/comics/page";

describe("ComicsPage", () => {
  it("shows the employee catalogue and sample collection", () => {
    render(<ComicsPage />);

    expect(
      screen.getByRole("heading", { name: "Comics", level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Employee", { selector: "span" }),
    ).toBeInTheDocument();
    expect(screen.getByText("3 of 3 comics")).toBeInTheDocument();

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
      "Actions",
    ]);
  });

  it("filters comics and shows details for the selected comic", () => {
    render(<ComicsPage />);

    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Adventure" },
    });

    expect(screen.getByText("2 of 3 comics")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Moonlit City" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "The Last Astronaut" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Moonlit City" }));

    const details = screen.getByRole("region", { name: "Moonlit City" });
    expect(within(details).getByText("A. Rivera")).toBeInTheDocument();
    expect(within(details).getByText("Northstar Press")).toBeInTheDocument();
    expect(within(details).getByText("12.50")).toBeInTheDocument();
  });

  it("adds, edits, and removes comics in the employee workspace", () => {
    render(<ComicsPage />);

    fireEvent.click(screen.getByRole("button", { name: "Add comic" }));
    let form = screen.getByRole("form", { name: "Add comic form" });
    fireEvent.change(within(form).getByLabelText("Title"), {
      target: { value: "Harbor Lights" },
    });
    fireEvent.change(within(form).getByLabelText("Authors"), {
      target: { value: "R. Sol" },
    });
    fireEvent.change(within(form).getByLabelText("Publisher"), {
      target: { value: "Harbor Press" },
    });
    fireEvent.change(within(form).getByLabelText("Category"), {
      target: { value: "Mystery" },
    });
    fireEvent.change(within(form).getByLabelText("Publication year"), {
      target: { value: "2025" },
    });
    fireEvent.change(within(form).getByLabelText("Condition"), {
      target: { value: "New" },
    });
    fireEvent.change(within(form).getByLabelText("Price"), {
      target: { value: "8.75" },
    });
    fireEvent.submit(form);

    expect(
      screen.getByRole("button", { name: "Harbor Lights" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Edit Harbor Lights" }));
    form = screen.getByRole("form", { name: "Edit comic form" });
    fireEvent.change(within(form).getByLabelText("Title"), {
      target: { value: "Harbor Lights: Revised" },
    });
    fireEvent.submit(form);

    expect(
      screen.getByRole("button", { name: "Harbor Lights: Revised" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Remove Harbor Lights: Revised" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm remove" }));

    expect(
      screen.queryByRole("button", { name: "Harbor Lights: Revised" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("3 of 3 comics")).toBeInTheDocument();
  });
});
