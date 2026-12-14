"use server";

import { z } from "zod";
import fetchHandler from "./fetchHandler";

const schema = z.object({
  email: z.email().min(5),
  password: z.string().min(5),
});

type LoginData = { data: string; message: string };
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

  if (!validatedFields.success) {
    initialState.errors = {
      issues: validatedFields.error.issues.map(({ path, message }) => ({
        path: path.map(String),
        message,
      })),
    };
  }
  const response = await fetchHandler<{ data: string; message: string }>(
    "/api/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validatedFields.data),
    },
  );
  initialState.success = response;
  return initialState;
}
