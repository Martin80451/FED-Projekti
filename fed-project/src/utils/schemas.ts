import { z } from "zod";

export const loginSchema = z.object({
  email: z.email().min(7),
  password: z.string().min(7),
});

export const registerSchema = z
  .object({
    name: z.string().min(1),
    email: z.email().min(7),
    password: z.string().min(7),
    repeat_password: z.string().min(7),
    phone_number: z.e164(),
    _role: z.enum(["Employee"]),
  })
  .refine(({ password, repeat_password }) => password === repeat_password, {
    path: ["repeat_password"],
    message: "Passwords do not match",
  });
