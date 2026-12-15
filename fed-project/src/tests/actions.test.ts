import { beforeEach, describe, expect, it, vi } from "vitest";
import fetchHandler from "../utils/fetchHandler";
import { login } from "../utils/actions";

vi.mock("../utils/fetchHandler", () => ({
  default: vi.fn(),
}));

describe("login action", () => {
  beforeEach(() => {
    vi.mocked(fetchHandler).mockReset();
  });

  it("returns field errors without calling the backend for invalid credentials", async () => {
    const formData = new FormData();
    formData.set("email", "not-an-email");
    formData.set("password", "x");

    const result = await login(
      {
        errors: { issues: [] },
        success: { data: "", message: "", state: false },
      },
      formData,
    );

    expect(result.errors.issues.map((issue) => issue.path[0])).toEqual([
      "email",
      "password",
    ]);
    expect(fetchHandler).not.toHaveBeenCalled();
  });
});
