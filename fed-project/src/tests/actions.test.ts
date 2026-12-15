import { beforeEach, describe, expect, it, vi } from "vitest";
import fetchHandler from "../utils/fetchHandler";
import { login, register } from "../utils/actions";

vi.mock("../utils/fetchHandler", () => ({
  default: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

const initialState = {
  errors: { issues: [] },
  success: { data: "", message: "", state: false },
};

describe("authentication actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not submit an invalid login", async () => {
    const formData = new FormData();
    formData.set("email", "invalid");
    formData.set("password", "short");

    const result = await login(initialState, formData);

    expect(result.errors.issues).not.toHaveLength(0);
    expect(fetchHandler).not.toHaveBeenCalled();
  });

  it("does not submit an invalid registration", async () => {
    const formData = new FormData();
    formData.set("name", "Alex Johnson");
    formData.set("email", "invalid");
    formData.set("password", "Password123!");
    formData.set("repeat_password", "DifferentPassword!");
    formData.set("phone_number", "+12025550123");
    formData.set("_role", "Employee");

    const result = await register(initialState, formData);

    expect(result.errors.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ["email"],
        }),
        expect.objectContaining({
          path: ["repeat_password"],
          message: "Passwords do not match",
        }),
      ]),
    );
    expect(fetchHandler).not.toHaveBeenCalled();
  });
});
