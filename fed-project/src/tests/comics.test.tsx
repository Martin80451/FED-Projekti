import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ComicDetail from "../components/ComicDetail";
import ComicsPage from "../app/comics/page";
import NewComicPage from "../app/comics/new/page";
import { ComicsProvider } from "../components/ComicsProvider";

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

function renderWithComics(ui: ReactElement) {
  return render(<ComicsProvider>{ui}</ComicsProvider>);
}

describe("ComicsPage", () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it("leaves the publication year blank", () => {
    renderWithComics(<NewComicPage />);

    expect(
      (screen.getByLabelText("Publication year") as HTMLInputElement).value,
    ).toBe("");
  });

  it("rejects fractional publication years", () => {
    renderWithComics(<NewComicPage />);
    const form = screen.getByRole("form", { name: "Add comic form" });
    fireEvent.change(screen.getByLabelText("Publication year"), {
      target: { value: "2025.5" },
    });

    fireEvent.submit(form);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a whole publication year between 1 and 9999.",
    );
    expect(screen.getByLabelText("Publication year")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("rejects an empty price", () => {
    renderWithComics(<NewComicPage />);
    const form = screen.getByRole("form", { name: "Add comic form" });
    fireEvent.change(screen.getByLabelText("Publication year"), {
      target: { value: "2025" },
    });

    fireEvent.submit(form);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a valid price of zero or more.",
    );
    expect(screen.getByLabelText("Price")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("suggests zero without pre-filling the comic price", () => {
    renderWithComics(<NewComicPage />);

    const priceInput = screen.getByLabelText("Price");
    expect(priceInput).toHaveAttribute("placeholder", "0");
    expect(priceInput).not.toHaveValue(0);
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
    expect(screen.getByRole("link", { name: "Add comic" })).toHaveAttribute(
      "href",
      "/comics/new",
    );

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

  it("combines search and filters and shows an empty state", () => {
    renderWithComics(<ComicsPage />);

    fireEvent.change(screen.getByLabelText("Search comics"), {
      target: { value: "rivera" },
    });
    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Adventure" },
    });
    fireEvent.change(screen.getByLabelText("Condition"), {
      target: { value: "Very good" },
    });

    expect(screen.getByText("1 of 3 comics")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Moonlit City" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search comics"), {
      target: { value: "missing title" },
    });

    expect(
      screen.getByText("No comics match these filters"),
    ).toBeInTheDocument();
    expect(screen.getByText("0 of 3 comics")).toBeInTheDocument();
  });

  it("shows a comic detail", () => {
    renderWithComics(<ComicDetail bookId={1} />);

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
        <NewComicPage />
        <ComicDetail bookId={4} />
      </>,
    );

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

    expect(mockPush).toHaveBeenCalledWith("/comics");
    expect(
      screen.getByRole("link", { name: "Harbor Lights" }),
    ).toBeInTheDocument();
    const addedComicDetails = screen.getByRole("article");
    expect(within(addedComicDetails).getByText("2025")).toBeInTheDocument();
    expect(within(addedComicDetails).getByText("8.75")).toBeInTheDocument();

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

  it("keeps confirmation focus contained and restores it when cancelled", () => {
    renderWithComics(<ComicDetail bookId={1} />);

    const removeButton = screen.getByRole("button", { name: /^Remove / });
    removeButton.focus();
    fireEvent.click(removeButton);

    const dialog = screen.getByRole("alertdialog");
    const cancelButton = within(dialog).getByRole("button", { name: "Cancel" });
    const confirmButton = within(dialog).getByRole("button", {
      name: "Confirm remove",
    });

    expect(cancelButton).toHaveFocus();

    fireEvent.keyDown(cancelButton, { key: "Tab", shiftKey: true });
    expect(confirmButton).toHaveFocus();

    fireEvent.keyDown(confirmButton, { key: "Tab" });
    expect(cancelButton).toHaveFocus();

    fireEvent.keyDown(cancelButton, { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(removeButton).toHaveFocus();
  });
});
