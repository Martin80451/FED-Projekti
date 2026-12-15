import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "../components/AuthProvider";
import bootstrap from "../utils/bootstrapApp";

const { currentPath, replace } = vi.hoisted(() => ({
  currentPath: { value: "/register" },
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => currentPath.value,
  useRouter: () => ({ replace }),
}));

vi.mock("../utils/bootstrapApp", () => ({
  default: vi.fn(),
}));

function AuthControls() {
  const { setToken } = useAuth();

  return (
    <button type="button" onClick={() => setToken("initial-token")}>
      Sign in
    </button>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentPath.value = "/";
    vi.mocked(bootstrap).mockResolvedValue("");
  });

  it("bootstraps once without refreshing a newly set token", async () => {
    render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(bootstrap).toHaveBeenCalledTimes(1);
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(bootstrap).toHaveBeenCalledTimes(1);
  });

  it("does not redirect an authenticated user away from a protected page", async () => {
    currentPath.value = "/register";

    const view = render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(bootstrap).not.toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(replace).not.toHaveBeenCalled();
    });

    currentPath.value = "/";
    view.rerender(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(replace).not.toHaveBeenCalled();
    });
  });
});
