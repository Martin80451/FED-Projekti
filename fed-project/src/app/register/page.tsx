import Link from "next/link";
import { uiStyles } from "@/components/ui";

export default function RegisterPage() {
  return (
    <main
      className="flex-1 bg-page px-6 py-12 text-foreground sm:px-10"
      id="main-content"
      tabIndex={-1}
    >
      <section className={`${uiStyles.panel} mx-auto max-w-md p-8`}>
        <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
        <p className="mt-2 text-sm text-text-muted" id="registration-status">
          Account registration will be available when backend authentication
          is connected.
        </p>

        <form className="mt-6 space-y-5">
          <div>
            <label className={uiStyles.label} htmlFor="name">
              Name
            </label>
            <input
              autoComplete="name"
              className={uiStyles.field}
              id="name"
              name="name"
              type="text"
            />
          </div>
          <div>
            <label className={uiStyles.label} htmlFor="email">
              Email
            </label>
            <input
              autoComplete="email"
              className={uiStyles.field}
              id="email"
              name="email"
              type="email"
            />
          </div>
          <div>
            <label className={uiStyles.label} htmlFor="password">
              Password
            </label>
            <input
              autoComplete="new-password"
              className={uiStyles.field}
              id="password"
              name="password"
              type="password"
            />
          </div>
          <button
            aria-describedby="registration-status"
            className={`${uiStyles.primaryButton} w-full`}
            disabled
            type="submit"
          >
            Create account
          </button>
        </form>

        <p className="mt-6 text-sm text-text-muted">
          Already have an account?{" "}
          <Link
            className="font-medium text-primary underline underline-offset-2"
            href="/login"
          >
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}
