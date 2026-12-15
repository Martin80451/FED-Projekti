import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import RegisterPage from "../app/register/page";
import { useAuth } from "../components/AuthProvider";
import { register } from "../utils/actions";

const { replace } = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/register",
  useRouter: () => ({ replace }),
}));

vi.mock("../components/AuthProvider", () => ({
  useAuth: vi.fn(),
}));

vi.mock("../utils/actions", () => ({
  register: vi.fn(),
}));

describe("RegisterPage", () => {
  const setToken = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      token: "",
      setToken,
    });
    vi.mocked(register).mockImplementation(async (_initialState, formData) => {
      expect(formData.get("_role")).toBe("Employee");
      return {
        errors: { issues: [] },
        success: {
          data: "access-token",
          message: "Account created",
          state: true,
        },
      };
    });
  });

  it("signs in and redirects after registration succeeds", async () => {
    render(<RegisterPage />);

    fireEvent.submit(screen.getByRole("button", { name: "Register" }).closest("form")!);

    await waitFor(() => {
      expect(setToken).toHaveBeenCalledWith("access-token");
      expect(replace).toHaveBeenCalledWith("/");
    });
  });
});
