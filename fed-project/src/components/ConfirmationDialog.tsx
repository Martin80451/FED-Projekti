"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { uiStyles } from "@/components/ui";

type ConfirmationDialogProps = {
  cancelLabel: string;
  confirmLabel: string;
  description: ReactNode;
  errorMessage?: string;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
};

export default function ConfirmationDialog({
  cancelLabel,
  confirmLabel,
  description,
  errorMessage,
  onCancel,
  onConfirm,
  title,
}: ConfirmationDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);
  const titleId = useId();
  const descriptionId = useId();
  const errorId = useId();

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      const dialog = dialogRef.current;
      if (!dialog) return;

      if (event.key === "Escape") {
        event.preventDefault();
        onCancelRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements.item(0);
      const lastElement = focusableElements.item(focusableElements.length - 1);
      const activeElement = document.activeElement;

      if (!firstElement || !lastElement) {
        event.preventDefault();
      } else if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      } else if (!dialog.contains(activeElement)) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      } else {
        document.getElementById("main-content")?.focus();
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-overlay p-6">
      <div
        aria-describedby={
          errorMessage
            ? `${descriptionId} ${errorId}`
            : descriptionId
        }
        aria-labelledby={titleId}
        aria-modal="true"
        className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl"
        ref={dialogRef}
        role="alertdialog"
      >
        <h2 className="text-lg font-semibold" id={titleId}>
          {title}
        </h2>
        <p className="mt-2 text-sm text-text-muted" id={descriptionId}>
          {description}
        </p>
        {errorMessage && (
          <p
            className="mt-3 text-sm text-danger-foreground"
            id={errorId}
            role="alert"
          >
            {errorMessage}
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            className={`${uiStyles.secondaryButton} min-w-24`}
            onClick={onCancel}
            ref={cancelButtonRef}
            type="button"
          >
            {cancelLabel}
          </button>
          <button
            className={`${uiStyles.dangerAction} min-w-24`}
            onClick={onConfirm}
            type="button"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
