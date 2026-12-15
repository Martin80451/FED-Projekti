import { afterEach, describe, expect, it, vi } from "vitest";
import fetchHandler from "../utils/fetchHandler";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("fetchHandler", () => {
  it("joins API paths correctly when the backend URL ends with a slash", async () => {
    vi.stubEnv("NEXT_PUBLIC_BACKEND_URL", "http://localhost:5000/");
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ data: "ok" }), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchHandler("/api/login", { method: "POST" })).resolves.toEqual(
      { data: "ok" },
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/login",
      { method: "POST" },
    );
  });

  it("accepts successful empty responses", async () => {
    vi.stubEnv("NEXT_PUBLIC_BACKEND_URL", "http://localhost:5000");
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(null, { status: 204 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      fetchHandler("/api/orders/order-42", { method: "DELETE" }),
    ).resolves.toBeUndefined();
  });
});
