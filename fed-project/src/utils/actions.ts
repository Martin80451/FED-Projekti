"use server";

import { loginSchema, registerSchema } from "./schemas";
import fetchHandler from "./fetchHandler";
import { cookies } from "next/headers";

type FetchData = {
  data: { accessToken: string; refreshToken: string };
  message: string;
};

type ReturnData = {
  data: string;
  message: string;
  state: boolean;
};

type Errors = {
  issues: { path: string[]; message: string }[];
};

type ReturnState = { success: ReturnData; errors: Errors };

export async function login(
  initialState: ReturnState,
  formData: FormData,
): Promise<ReturnState> {
  const validatedFields = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  const newState = structuredClone(initialState);

  if (!validatedFields.success) {
    newState.errors = {
      issues: validatedFields.error.issues.map(({ path, message }) => ({
        path: path.map(String),
        message,
      })),
    };
    return newState;
  }

  const response = await fetchHandler<FetchData>("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validatedFields.data),
  });

  const cookieStore = await cookies();
  cookieStore.delete({ name: "refreshToken", path: "/api/refresh" });
  cookieStore.set("refreshToken", response.data.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });

  newState.success = {
    data: response.data.accessToken,
    message: response.message,
    state: true,
  };
  return newState;
}

export async function register(
  initialState: ReturnState,
  formData: FormData,
): Promise<ReturnState> {
  const validatedFields = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    repeat_password: formData.get("repeat_password"),
    phone_number: formData.get("phone_number"),
    _role: formData.get("_role"),
  });

  const newState = structuredClone(initialState);

  if (!validatedFields.success) {
    newState.errors = {
      issues: validatedFields.error.issues.map(({ path, message }) => ({
        path: path.map(String),
        message,
      })),
    };
    return newState;
  }

  const response = await fetchHandler<FetchData>("/api/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validatedFields.data),
  });

  const cookieStore = await cookies();
  cookieStore.delete({ name: "refreshToken", path: "/api/refresh" });
  cookieStore.set("refreshToken", response.data.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });

  newState.success = {
    data: response.data.accessToken,
    message: response.message,
    state: true,
  };
  return newState;
}
