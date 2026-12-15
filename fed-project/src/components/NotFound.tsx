import Link from "next/link";
import { uiStyles } from "@/components/ui";

type NotFoundProps = {
  title?: string;
  message?: string;
};

export default function NotFound({
  title = "Page not found",
  message = "The page you’re looking for doesn’t exist or may have been moved.",
}: NotFoundProps) {
  return (
    <main
      className="flex flex-1 items-center justify-center bg-page px-6 py-16 text-foreground sm:px-10"
      id="main-content"
      tabIndex={-1}
    >
      <section
        aria-labelledby="not-found-title"
        className={`${uiStyles.panel} w-full max-w-xl rounded-2xl p-8 text-center sm:p-12`}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Error 404
        </p>
        <h1
          className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
          id="not-found-title"
        >
          {title}
        </h1>
        <p className="mt-3 text-text-muted">{message}</p>
        <Link
          className={`${uiStyles.primaryButton} mt-8 inline-flex px-4 py-2.5`}
          href="/"
        >
          Return to dashboard
        </Link>
      </section>
    </main>
  );
}
