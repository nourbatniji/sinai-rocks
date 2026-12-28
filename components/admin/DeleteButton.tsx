"use client";

import { startTransition, useActionState, useRef } from "react";
import type { FormState } from "@/lib/admin/forms";

// A delete button that first asks, and says what else will change.
export function DeleteButton({
  action,
  title,
  text,
}: {
  action: () => Promise<FormState>;
  title: string; // the question, such as "Delete Honed?"
  text: string; // what happens, in plain words
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, send, pending] = useActionState<FormState>(action, {});

  return (
    <>
      <button type="button" className="admin-btn danger" onClick={() => dialog.current?.showModal()}>
        Delete
      </button>
      <dialog ref={dialog} className="admin-dialog" aria-labelledby="delete-title">
        <h2 id="delete-title">{title}</h2>
        <p>{text}</p>
        {state.message && (
          <p className="admin-error" role="alert">
            {state.message}
          </p>
        )}
        <div className="admin-form-end">
          <button
            type="button"
            className="admin-btn danger"
            disabled={pending}
            onClick={() => startTransition(send)}
          >
            {pending ? "Please wait…" : "Yes, delete"}
          </button>
          <button type="button" className="admin-btn" autoFocus onClick={() => dialog.current?.close()}>
            Cancel
          </button>
        </div>
      </dialog>
    </>
  );
}
