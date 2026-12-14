type LoadingIndicatorProps = {
  label: string;
};

export default function LoadingIndicator({ label }: LoadingIndicatorProps) {
  return (
    <main
      aria-label={label}
      className="flex-1 bg-zinc-50 px-6 py-12 dark:bg-zinc-950 sm:px-10"
    >
      <div className="mx-auto max-w-3xl">
        <div className="h-5 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-3 h-10 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-8 h-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
        </div>
      </div>
    </main>
  );
}
