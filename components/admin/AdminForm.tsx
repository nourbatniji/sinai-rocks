"use client";

import Link from "next/link";
import {
  createContext,
  startTransition,
  useActionState,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import type { FormAction } from "@/lib/admin/forms";

const Errors = createContext<Record<string, string>>({});

// What has to be corrected in a field, if anything.
export const useErrors = () => useContext(Errors);

// A form that saves with a Server Action and shows its answer.
export function AdminForm({
  action,
  submitLabel = "Save",
  cancelHref,
  children,
}: {
  action: FormAction;
  submitLabel?: string;
  cancelHref?: string;
  children: ReactNode;
}) {
  const [state, send, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);

  // Go to the first field that has to be corrected.
  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  const message =
    state.message ?? (state.errors && cancelHref ? "Not saved yet. Correct the marked fields." : null);

  return (
    <form
      ref={form}
      className="admin-form"
      // Not action={send}: React empties the form after that, also when something was wrong.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => send(data));
      }}
    >
      <Errors value={state.errors ?? {}}>{children}</Errors>
      {message && (
        <p className="admin-error" role="alert">
          {message}
        </p>
      )}
      {state.saved && !pending && (
        <p className="admin-ok" role="status">
          Saved.
        </p>
      )}
      <div className="admin-form-end">
        <button type="submit" className="admin-btn primary" disabled={pending}>
          {pending ? "Please wait…" : submitLabel}
        </button>
        {cancelHref && (
          <Link className="admin-btn" href={cancelHref}>
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
