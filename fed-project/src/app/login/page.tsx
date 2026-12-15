"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { login } from "@/utils/actions";
import { useAuth } from "@/components/AuthProvider";
import { uiStyles } from "@/components/ui";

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
  const formErrors = state.errors.issues.filter(
    (issue) => issue.path[0] !== "email" && issue.path[0] !== "password",
  );

  return (
    <main
      className="flex-1 bg-page px-6 py-12 text-foreground sm:px-10"
      id="main-content"
      tabIndex={-1}
    >
      <section className={`${uiStyles.panel} mx-auto max-w-md p-8`}>
        <h1 className="text-2xl font-bold tracking-tight">Log in</h1>
        <p className="mt-2 text-sm text-text-muted">
          Sign-in to your employee account
        </p>

        <form
          action={formAction}
          aria-busy={pending}
          className="mt-6 space-y-5"
        >
          <div>
            <label className={uiStyles.label} htmlFor="email">
              Email
            </label>
            <input
              autoComplete="email"
              defaultValue="alex.johnson@example.com"
              className={uiStyles.field}
              id="email"
              name="email"
              aria-describedby={emailErrors?.length ? "email-error" : undefined}
              aria-invalid={Boolean(emailErrors?.length)}
              required
              type="email"
            />
            {emailErrors && emailErrors.length > 0 && (
              <ul
                className="mt-1 list-inside list-disc text-sm text-danger-foreground"
                id="email-error"
                role="alert"
              >
                {emailErrors.map((err) => (
                  <li key={err.message}>{err.message}</li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <label className={uiStyles.label} htmlFor="password">
              Password
            </label>
            <input
              autoComplete="current-password"
              defaultValue="AdminTest!2026"
              className={uiStyles.field}
              id="password"
              name="password"
              aria-describedby={passwordErrors?.length ? "password-error" : undefined}
              aria-invalid={Boolean(passwordErrors?.length)}
              minLength={5}
              required
              type="password"
            />
            {passwordErrors && passwordErrors.length > 0 && (
              <ul
                className="mt-1 list-inside list-disc text-sm text-danger-foreground"
                id="password-error"
                role="alert"
              >
                {passwordErrors.map((err) => (
                  <li key={err.message}>{err.message}</li>
                ))}
              </ul>
            )}
          </div>
          {formErrors.length > 0 && (
            <ul
              className="list-inside list-disc text-sm text-danger-foreground"
              role="alert"
            >
              {formErrors.map((err) => (
                <li key={err.message}>{err.message}</li>
              ))}
            </ul>
          )}
          <button
            className={`${uiStyles.primaryButton} w-full`}
            disabled={pending}
            type="submit"
          >
            {pending ? "Signing in..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-text-muted">
          Don&apos;t have an account?{" "}
          <Link
            className="font-medium text-primary underline underline-offset-2"
            href="/register"
          >
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}
