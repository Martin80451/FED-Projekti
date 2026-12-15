// @vitest-environment node

import { describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { requireAuth } from "../middleware/requireAuth";
import { requireEmployee } from "../middleware/requireEmployee";

vi.mock("jsonwebtoken", () => ({
  default: {
    verify: vi.fn(),
  },
}));

function mockResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
}

describe("requireAuth", () => {
  it("rejects requests without a Bearer token", () => {
    const req = { headers: {} } as Request;
    const res = mockResponse();
    const next = vi.fn();

    requireAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("sets the authenticated user and continues", () => {
    vi.mocked(jwt.verify).mockImplementation(() => ({
      id: "user-1",
      email: "employee@example.com",
      role: "Employee",
    }) as never);
    const req = {
      headers: { authorization: "Bearer valid-token" },
    } as unknown as Request;
    const res = mockResponse();
    const next = vi.fn();

    requireAuth(req, res, next);

    expect(req.user).toEqual({
      id: "user-1",
      email: "employee@example.com",
      role: "Employee",
    });
    expect(next).toHaveBeenCalledOnce();
  });
});

describe("requireEmployee", () => {
  it("forbids users that are not employees", () => {
    const req = {
      user: {
        id: "customer-1",
        email: "customer@example.com",
        role: "Customer",
      },
    } as unknown as Request;
    const res = mockResponse();
    const next = vi.fn();

    requireEmployee(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("allows employee users", () => {
    const req = {
      user: {
        id: "employee-1",
        email: "employee@example.com",
        role: "Employee",
      },
    } as unknown as Request;
    const res = mockResponse();
    const next = vi.fn();

    requireEmployee(req, res, next);

    expect(res.status).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledOnce();
  });
});
