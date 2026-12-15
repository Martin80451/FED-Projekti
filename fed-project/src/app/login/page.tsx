"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { login } from "@/utils/actions";
import { useAuth } from "@/components/AuthProvider";

type LoginState = Awaited<ReturnType<typeof login>>;
const initialState: LoginState = {
  errors: { issues: [] },
  success: { data: "", message: "", state: false },
};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const router = useRouter();
  const path = usePathname();
  const { setToken } = useAuth();
  console.log(state);

  useEffect(() => {
    if (!state.success.data) return;

    setToken(state.success.data);

    if (state.success.state && path === "/login") {
      router.replace("/");
    }
  }, [state.success.data, state.success.state, router, path, setToken]);

  const emailErrors = state?.errors?.issues?.filter(
    (issue) => issue.path[0] === "email",
  );
  const passwordErrors = state?.errors?.issues?.filter(
    (issue) => issue.path[0] === "password",
  );
  return (
    <main className="flex-1 bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <section className="mx-auto max-w-md rounded-xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-2xl font-bold tracking-tight">Log in</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Sign-in to your employee account
        </p>

        <form className="mt-6 space-y-5" action={formAction}>
          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="email">
              Email
            </label>
            <input
              autoComplete="email"
              defaultValue="alex.johnson@example.com"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
              id="email"
              name="email"
              type="email"
            />
            {emailErrors?.map((err) => (
              <p key={err.message} className="text-red-200">
                {err.message}
              </p>
            ))}
          </div>
          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor="password"
            >
              Password
            </label>
            <input
              autoComplete="current-password"
              defaultValue="AdminTest!2026"
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-950"
              id="password"
              name="password"
              type="password"
            />
            {passwordErrors?.map((err) => (
              <p key={err.message} className="text-red-200">
                {err.message}
              </p>
            ))}
          </div>
          <button
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            disabled={pending}
            type="submit"
          >
            {pending ? "Submitting..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            href="/register"
          >
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}
