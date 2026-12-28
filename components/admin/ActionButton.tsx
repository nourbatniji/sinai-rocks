"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/lib/admin/forms";

// A small button that runs a Server Action at once, and shows a message if it fails.
export function ActionButton({
  action,
  children,
  about,
  disabled = false,
}: {
  action: () => Promise<FormState | void>;
  children: string;
  about: string; // the full meaning, for screen readers
  disabled?: boolean;
}) {
  const [state, send, pending] = useActionState<FormState>(async () => (await action()) ?? {}, {});

  return (
    <>
      <button
        type="button"
        className="admin-btn small"
        aria-label={about}
        disabled={disabled || pending}
        onClick={() => startTransition(send)}
      >
        {children}
      </button>
      {state.message && (
        <p className="admin-error" role="alert">
          {state.message}
        </p>
      )}
    </>
  );
}
