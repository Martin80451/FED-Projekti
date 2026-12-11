import Link from "next/link";

type NotFoundProps = {
  title?: string;
  message?: string;
};

export default function NotFound({
  title = "Page not found",
  message = "The page you’re looking for doesn’t exist or may have been moved.",
}: NotFoundProps) {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-16 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-10">
      <section
        aria-labelledby="not-found-title"
        className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-12"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
          Error 404
        </p>
        <h1
          className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
          id="not-found-title"
        >
          {title}
        </h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">{message}</p>
        <Link
          className="mt-8 inline-flex rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          href="/"
        >
          Return to dashboard
        </Link>
      </section>
    </main>
  );
}
