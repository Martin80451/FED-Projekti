// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../generated/db", () => ({
  db: {
    transaction: vi.fn(),
  },
}));

import { db } from "../generated/db";
import { createOrderQuery } from "../queries/orderQueries";

describe("createOrderQuery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires a customer and at least one comic", async () => {
    await expect(
      createOrderQuery({ userId: "customer-1", items: [] }),
    ).rejects.toMatchObject({
      message: "A customer and at least one comic are required.",
      statusCode: 400,
    });

    expect(db.transaction).not.toHaveBeenCalled();
  });

  it.each([0, -1, 1.5, 100, Number.NaN])(
    "rejects invalid comic quantity %s",
    async (quantity) => {
      await expect(
        createOrderQuery({
          userId: "customer-1",
          items: [{ bookId: "comic-1", quantity }],
        }),
      ).rejects.toMatchObject({
        message: "Comic quantities must be whole numbers between 1 and 99.",
        statusCode: 400,
      });

      expect(db.transaction).not.toHaveBeenCalled();
    },
  );

  it("rejects duplicate comic lines", async () => {
    await expect(
      createOrderQuery({
        userId: "customer-1",
        items: [
          { bookId: "comic-1", quantity: 1 },
          { bookId: "comic-1", quantity: 2 },
        ],
      }),
    ).rejects.toMatchObject({
      message: "Comic quantities must be whole numbers between 1 and 99.",
      statusCode: 400,
    });

    expect(db.transaction).not.toHaveBeenCalled();
  });
});
