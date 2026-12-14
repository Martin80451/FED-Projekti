export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="flex flex-1 items-center justify-center bg-zinc-50 px-6 py-12 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100"
    >
      <div role="status" className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="size-6 animate-spin rounded-full border-2 border-zinc-300 border-t-indigo-600 motion-reduce:animate-none dark:border-zinc-700 dark:border-t-indigo-400"
        />
        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Loading...
        </span>
      </div>
    </main>
  );
}
