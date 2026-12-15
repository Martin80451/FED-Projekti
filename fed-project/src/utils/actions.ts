"use server";

import { z } from "zod";
import fetchHandler from "./fetchHandler";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const schema = z.object({
  email: z.email().min(5),
  password: z.string().min(5),
});

type FetchData = {
  data: { accessToken: string; refreshToken: string };
  message: string;
};

type LoginData = {
  data: string;
  message: string;
  state: boolean;
};

type LoginErrors = {
  issues: { path: string[]; message: string }[];
};

type LoginState = { success: LoginData; errors: LoginErrors };

export async function login(
  initialState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const validatedFields = schema.safeParse({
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
