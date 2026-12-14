"use server";

import { z } from "zod";
import fetchHandler from "./fetchHandler";

const schema = z.object({
  email: z.email().min(5),
  password: z.string().min(5),
});

type LoginState = {
  issues: { path: string[]; message: string }[];
};

export async function login(
  initialState: unknown,
  formData: FormData,
): Promise<LoginState> {
  const validatedFields = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return {
      issues: validatedFields.error.issues.map(({ path, message }) => ({
        path: path.map(String),
        message,
      })),
    };
  }
  const response = await fetchHandler("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(validatedFields.data),
  });
  console.log(response);
  return { issues: [] };
}
