import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CustomersPage from "../app/customers/page";
import { CustomersProvider } from "../components/CustomersProvider";
import fetchHandler from "../utils/fetchHandler";

const { mockToken } = vi.hoisted(() => ({
  mockToken: { value: "employee-token" },
}));

vi.mock("@/components/AuthProvider", () => ({
  useAuth: () => ({ token: mockToken.value }),
}));

vi.mock("@/utils/fetchHandler", () => ({
  default: vi.fn(),
}));

describe("CustomersProvider backend loading", () => {
  beforeEach(() => {
    vi.mocked(fetchHandler).mockReset();
  });

  it("loads and maps authenticated customer data for the customers page", async () => {
    vi.mocked(fetchHandler).mockResolvedValue({
      data: [
        {
          userId: "customer-42",
          firstName: "Casey",
          lastName: "Quinn",
          role: "Customer",
          email: "casey.quinn@example.com",
          membershipStatus: "Active",
          ownedBooks: ["Moonlit City"],
        },
        {
          userId: "customer-43",
          firstName: "Morgan",
          lastName: "Lee",
          role: "Customer",
          email: "morgan.lee@example.com",
          membershipStatus: "Active",
        },
      ],
    });

    render(
      <CustomersProvider>
        <CustomersPage />
      </CustomersProvider>,
    );

    expect(screen.getByText("Loading customers...")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("2 of 2 customers")).toBeInTheDocument();
    });

    expect(fetchHandler).toHaveBeenCalledWith(
      "/api/customers",
      expect.objectContaining({
        method: "GET",
        headers: { Authorization: "Bearer employee-token" },
      }),
    );
    expect(
      screen.getByRole("link", { name: "Casey Quinn" }),
    ).toHaveAttribute("href", "/customers/customer-42");
    expect(
      screen.getByRole("link", { name: "Morgan Lee" }),
    ).toHaveAttribute("href", "/customers/customer-43");
    expect(screen.getByText("casey.quinn@example.com")).toBeInTheDocument();
    expect(screen.getByText("Moonlit City")).toBeInTheDocument();
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByText("Loading customers...")).not.toBeInTheDocument();
  });
});
