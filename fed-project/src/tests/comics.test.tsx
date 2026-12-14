import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ComicDetail from "../components/ComicDetail";
import ComicsPage from "../app/comics/page";
import ComicDetailPage from "../app/comics/[id]/page";
import { ComicsProvider } from "../components/ComicsProvider";

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));

vi.mock("next/navigation", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/navigation")>();

  return {
    ...actual,
    useRouter: () => ({ push: mockPush }),
  };
});

function renderWithComics(ui: ReactElement) {
  return render(<ComicsProvider>{ui}</ComicsProvider>);
}

describe("ComicsPage", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("shows the employee catalogue and sample collection", () => {
    renderWithComics(<ComicsPage />);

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
    ]);
  });

  it("filters comics and links each comic to its detail page", () => {
    renderWithComics(<ComicsPage />);

    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Adventure" },
    });

    expect(screen.getByText("2 of 3 comics")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Moonlit City" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "The Last Astronaut" }),
    ).not.toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Moonlit City" })).toHaveAttribute(
      "href",
      "/comics/1",
    );
  });

  it("shows the comic matching the route id", async () => {
    renderWithComics(
      await ComicDetailPage({
        params: Promise.resolve({ id: "1" }),
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Moonlit City", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("A. Rivera")).toBeInTheDocument();
    expect(screen.getByText("Northstar Press")).toBeInTheDocument();
    expect(screen.getByText("12.50")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to comics" })).toHaveAttribute(
      "href",
      "/comics",
    );
  });

  it("adds, edits, and removes comics in the employee workspace", () => {
    renderWithComics(
      <>
        <ComicsPage />
        <ComicDetail bookId={4} />
      </>,
    );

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
      screen.getByRole("link", { name: "Harbor Lights" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Edit comic" }));
    form = screen.getByRole("form", { name: "Edit comic form" });
    fireEvent.change(within(form).getByLabelText("Title"), {
      target: { value: "Harbor Lights: Revised" },
    });
    fireEvent.submit(form);

    expect(
      screen.getByRole("link", { name: "Harbor Lights: Revised" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Harbor Lights: Revised", level: 1 }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Remove Harbor Lights: Revised" }),
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm remove" }));

    expect(
      screen.queryByRole("link", { name: "Harbor Lights: Revised" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("3 of 3 comics")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Comic not found" }),
    ).toBeInTheDocument();
    expect(mockPush).toHaveBeenCalledWith("/comics");
  });
});
