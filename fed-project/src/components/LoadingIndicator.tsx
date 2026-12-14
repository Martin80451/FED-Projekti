import { PageShell, uiStyles } from "@/components/ui";

type LoadingIndicatorProps = {
  label: string;
};

export default function LoadingIndicator({ label }: LoadingIndicatorProps) {
  return (
    <PageShell ariaLabel={label} width="content">
      <div>
        <div className="h-5 w-28 animate-pulse rounded bg-surface-muted" />
        <div className={`${uiStyles.panel} mt-6 p-6 sm:p-8`}>
          <div className="h-4 w-32 animate-pulse rounded bg-surface-muted" />
          <div className="mt-3 h-10 w-48 animate-pulse rounded bg-surface-muted" />
          <div className="mt-8 h-32 animate-pulse rounded bg-surface-muted" />
        </div>
      </div>
    </PageShell>
  );
}
