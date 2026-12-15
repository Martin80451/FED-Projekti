import type { ReactNode } from "react";

type PageShellProps = {
  ariaLabel?: string;
  children: ReactNode;
  width?: "wide" | "content";
};

const pageWidths = {
  wide: "max-w-6xl",
  content: "max-w-3xl",
} as const;

export function PageShell({
  ariaLabel,
  children,
  width = "wide",
}: PageShellProps) {
  return (
    <main
      aria-label={ariaLabel}
      className="flex-1 bg-page px-6 py-12 text-foreground sm:px-10"
      id="main-content"
      tabIndex={-1}
    >
      <div className={`mx-auto w-full ${pageWidths[width]}`}>{children}</div>
    </main>
  );
}

export const uiStyles = {
  label: "block text-sm font-medium text-text-secondary",
  field:
    "mt-1 min-h-11 w-full rounded-md border border-border-control bg-input px-3 py-2 text-base text-foreground outline-none focus:border-focus focus:ring-2 focus:ring-focus-ring",
  primaryButton:
    "inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50",
  secondaryButton:
    "inline-flex min-h-11 items-center justify-center rounded-md border border-border-control px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-muted",
  dangerButton:
    "inline-flex min-h-11 items-center justify-center rounded-md border border-danger-border px-3 py-2 text-sm font-medium text-danger-foreground transition-colors hover:bg-danger-subtle",
  dangerAction:
    "inline-flex min-h-11 items-center justify-center rounded-md bg-danger px-4 py-2 text-sm font-semibold text-danger-action-foreground transition-colors hover:bg-danger-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger",
  link: "text-sm font-medium text-primary underline underline-offset-2",
  panel: "rounded-xl border border-border bg-surface shadow-sm",
  tablePanel:
    "overflow-hidden rounded-xl border border-border bg-surface shadow-sm",
  workspaceLabel:
    "text-sm font-semibold uppercase tracking-wide text-primary",
  workspaceBadge:
    "rounded-full bg-primary-subtle px-3 py-1 text-xs font-semibold text-primary-subtle-foreground",
} as const;
