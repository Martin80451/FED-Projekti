// @vitest-environment node

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Server } from "node:http";
import jwt from "jsonwebtoken";

const mocks = vi.hoisted(() => ({
  findUserQuery: vi.fn(),
  createUserQuery: vi.fn(),
  getComicBooksQuery: vi.fn(),
  getComicBookQuery: vi.fn(),
  addComicBookQuery: vi.fn(),
  modifyComicBookQuery: vi.fn(),
  deleteComicBookQuery: vi.fn(),
  getCustomersQuery: vi.fn(),
  getCustomerQuery: vi.fn(),
  createCustomerQuery: vi.fn(),
  modifyCustomerQuery: vi.fn(),
  deleteCustomerQuery: vi.fn(),
  getAllOrdersQuery: vi.fn(),
  getOrderQuery: vi.fn(),
  createOrderQuery: vi.fn(),
  modifyOrderStatusQuery: vi.fn(),
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: vi.fn(() => "signed-token"),
    verify: vi.fn(),
  },
}));
vi.mock("../queries/userQueries", () => ({
  findUserQuery: mocks.findUserQuery,
  createUserQuery: mocks.createUserQuery,
}));
vi.mock("../queries/booksQueries", () => ({
  getComicBooksQuery: mocks.getComicBooksQuery,
  getComicBookQuery: mocks.getComicBookQuery,
  addComicBookQuery: mocks.addComicBookQuery,
  modifyComicBookQuery: mocks.modifyComicBookQuery,
  deleteComicBookQuery: mocks.deleteComicBookQuery,
}));
vi.mock("../queries/customerQueries", () => ({
  getCustomersQuery: mocks.getCustomersQuery,
  getCustomerQuery: mocks.getCustomerQuery,
  createCustomerQuery: mocks.createCustomerQuery,
  modifyCustomerQuery: mocks.modifyCustomerQuery,
  deleteCustomerQuery: mocks.deleteCustomerQuery,
}));
vi.mock("../queries/orderQueries", () => ({
  getAllOrdersQuery: mocks.getAllOrdersQuery,
  getOrderQuery: mocks.getOrderQuery,
  createOrderQuery: mocks.createOrderQuery,
  modifyOrderStatusQuery: mocks.modifyOrderStatusQuery,
}));

import app from "../server";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-access-secret";
  process.env.REFRESH_SECRET = "test-refresh-secret";
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Server did not start");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(jwt.verify).mockImplementation(() => ({
    id: "employee-1",
    email: "employee@example.com",
    role: "Employee",
  }) as never);
});

describe("public API routes", () => {
  it("serves the main page", async () => {
    const response = await fetch(`${baseUrl}/api/`);
    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe("Main page");
  });

  it("logs in a valid user", async () => {
    mocks.findUserQuery.mockResolvedValue({
      userId: "employee-1",
      email: "employee@example.com",
      role: "Employee",
    });

    const response = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "employee@example.com", password: "secret" }),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      data: { accessToken: "signed-token", refreshToken: "signed-token" },
      message: "User logged in",
    });
  });

  it("rejects invalid login credentials", async () => {
    mocks.findUserQuery.mockResolvedValue(null);

    const response = await fetch(`${baseUrl}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "wrong@example.com", password: "wrong" }),
    });

    expect(response.status).toBe(401);
  });

  it("creates a user", async () => {
    mocks.createUserQuery.mockResolvedValue({
      userId: "customer-1",
      email: "customer@example.com",
      role: "Customer",
    });

    const response = await fetch(`${baseUrl}/api/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Customer",
        email: "customer@example.com",
        password: "secret",
        repeat_password: "secret",
        phoneNumber: "123",
        _role: "Customer",
      }),
    });

    expect(response.status).toBe(201);
  });

  it("requires a refresh cookie", async () => {
    const response = await fetch(`${baseUrl}/api/refresh`, { method: "POST" });
    expect(response.status).toBe(401);
  });

  it("rejects an invalid refresh cookie", async () => {
    vi.mocked(jwt.verify).mockImplementation(() => {
      throw new Error("Invalid token");
    });
    const response = await fetch(`${baseUrl}/api/refresh`, {
      method: "POST",
      headers: { Cookie: "refreshToken=invalid-token" },
    });
    expect(response.status).toBe(401);
  });
});

describe("authenticated CRUD routes", () => {
  const auth = { Authorization: "Bearer valid-token" };

  it("requires authentication for comics", async () => {
    const response = await fetch(`${baseUrl}/api/comics`);
    expect(response.status).toBe(401);
    expect(mocks.getComicBooksQuery).not.toHaveBeenCalled();
  });

  it("lists comics", async () => {
    mocks.getComicBooksQuery.mockResolvedValue([{ bookId: "book-1" }]);
    const response = await fetch(`${baseUrl}/api/comics`, { headers: auth });
    expect(response.status).toBe(200);
  });

  it("gets a comic by route id", async () => {
    mocks.getComicBookQuery.mockResolvedValue({ isbn: "978-1" });
    const response = await fetch(`${baseUrl}/api/comics/978-1`, { headers: auth });
    expect(response.status).toBe(200);
    expect(mocks.getComicBookQuery).toHaveBeenCalledWith("978-1");
  });

  it("creates, updates, and deletes comics", async () => {
    mocks.addComicBookQuery.mockResolvedValue({ isbn: "978-2" });
    mocks.getComicBookQuery.mockResolvedValue({ isbn: "978-2" });
    mocks.modifyComicBookQuery.mockResolvedValue({ isbn: "978-2" });
    mocks.deleteComicBookQuery.mockResolvedValue({ isbn: "978-2" });

    const createResponse = await fetch(`${baseUrl}/api/comics`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ publisher: "Test Publisher" }),
    });
    const updateResponse = await fetch(`${baseUrl}/api/comics/978-2`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ condition: "New" }),
    });
    const deleteResponse = await fetch(`${baseUrl}/api/comics/978-2`, {
      method: "DELETE",
      headers: auth,
    });

    expect(createResponse.status).toBe(201);
    expect(updateResponse.status).toBe(200);
    expect(deleteResponse.status).toBe(204);
  });

  it("creates and updates customers", async () => {
    mocks.createCustomerQuery.mockResolvedValue({ userId: "customer-1" });
    mocks.getCustomerQuery.mockResolvedValue({ userId: "customer-1" });
    mocks.modifyCustomerQuery.mockResolvedValue({ userId: "customer-1" });

    const createResponse = await fetch(`${baseUrl}/api/customers`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test Customer", email: "test@example.com" }),
    });
    const updateResponse = await fetch(`${baseUrl}/api/customers/customer-1`, {
      method: "PATCH",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber: "999" }),
    });

    expect(createResponse.status).toBe(201);
    expect(updateResponse.status).toBe(200);
  });

  it("gets and deletes a customer", async () => {
    mocks.getCustomerQuery.mockResolvedValue({ userId: "customer-1" });
    mocks.deleteCustomerQuery.mockResolvedValue({ userId: "customer-1" });

    const getResponse = await fetch(`${baseUrl}/api/customers/customer-1`, {
      headers: auth,
    });
    const deleteResponse = await fetch(`${baseUrl}/api/customers/customer-1`, {
      method: "DELETE",
      headers: auth,
    });

    expect(getResponse.status).toBe(200);
    expect(deleteResponse.status).toBe(204);
  });

  it("lists, creates, and validates orders", async () => {
    mocks.getAllOrdersQuery.mockResolvedValue([]);
    mocks.createOrderQuery.mockResolvedValue({ orderId: "order-1" });
    mocks.getOrderQuery.mockResolvedValue({
      orderId: "order-1",
      status: "New",
    });
    mocks.modifyOrderStatusQuery.mockResolvedValue({
      orderId: "order-1",
      status: "Completed",
    });

    const listResponse = await fetch(`${baseUrl}/api/orders`, { headers: auth });
    const createResponse = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "customer-1",
        items: [{ bookId: "book-1", quantity: 1 }],
      }),
    });
    const invalidStatusResponse = await fetch(`${baseUrl}/api/orders/order-1`, {
      method: "PATCH",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Unknown" }),
    });

    expect(listResponse.status).toBe(200);
    expect(createResponse.status).toBe(201);
    expect(invalidStatusResponse.status).toBe(400);
  });

  it("gets and updates an order status", async () => {
    mocks.getOrderQuery.mockResolvedValue({
      orderId: "order-1",
      status: "New",
    });
    mocks.modifyOrderStatusQuery.mockResolvedValue({
      orderId: "order-1",
      status: "Completed",
    });

    const getResponse = await fetch(`${baseUrl}/api/orders/order-1`, {
      headers: auth,
    });
    const updateResponse = await fetch(`${baseUrl}/api/orders/order-1`, {
      method: "PATCH",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Completed" }),
    });

    expect(getResponse.status).toBe(200);
    expect(updateResponse.status).toBe(200);
  });
});
