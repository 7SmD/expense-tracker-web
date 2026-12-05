"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type DeleteState = "idle" | "deleting" | "error";

export default function DeleteButton({
  id,
  previousPage,
}: {
  id: number;
  previousPage?: number;
}) {
  const router = useRouter();
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<DeleteState>("idle");

  function closeDialog() {
    if (state !== "deleting") {
      dialogRef.current?.close();
    }
  }

  async function onDelete() {
    setState("deleting");
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        dialogRef.current?.close();
        router.push("/login");
        return;
      }
      if (res.status === 204 || res.status === 404) {
        dialogRef.current?.close();
        if (previousPage !== undefined) {
          router.push(`/expenses?page=${previousPage}`);
        } else {
          router.refresh();
        }
        return;
      }
      setState("error");
    } catch (error: unknown) {
      console.error("Expense deletion failed:", error);
      setState("error");
    }
  }

  return (
    <>
      {state === "idle" && (
        <button
          className="delete-button"
          onClick={() => dialogRef.current?.showModal()}
          type="button"
        >
          Delete
        </button>
      )}
      <dialog
        aria-describedby={`${dialogId}-description`}
        aria-labelledby={`${dialogId}-title`}
        aria-modal="true"
        className="delete-dialog"
        onCancel={(event) => {
          if (state === "deleting") {
            event.preventDefault();
          }
        }}
        onClose={() => setState("idle")}
        ref={dialogRef}
      >
        <div aria-busy={state === "deleting"} className="delete-dialog-content">
          <button
            aria-label="Close delete confirmation"
            className="delete-dialog-close"
            disabled={state === "deleting"}
            onClick={closeDialog}
            type="button"
          >
            <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
              <path
                d="m4 4 8 8m0-8-8 8"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            </svg>
          </button>
          <span aria-hidden="true" className="delete-dialog-icon">
            <svg fill="none" height="21" viewBox="0 0 20 20" width="21">
              <path
                d="M4.5 6h11l-.8 10.1a1.5 1.5 0 0 1-1.5 1.4H6.8a1.5 1.5 0 0 1-1.5-1.4L4.5 6Zm-1.5 0h14m-9-2.5h4m-3 5.2v5.5m3-5.5v5.5"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
              />
            </svg>
          </span>
          <p className="delete-dialog-eyebrow">Remove record</p>
          <h2 id={`${dialogId}-title`}>Delete this expense?</h2>
          <p className="delete-dialog-description" id={`${dialogId}-description`}>
            This will permanently remove the expense from your history. This
            action can&apos;t be undone.
          </p>
          {state === "error" && (
            <p className="delete-dialog-error" role="alert">
              Couldn&apos;t delete this expense. Please try again.
            </p>
          )}
          <div className="delete-dialog-actions">
            <button
              className="button button-secondary"
              disabled={state === "deleting"}
              onClick={closeDialog}
              type="button"
            >
              Keep expense
            </button>
            <button
              className="button button-danger"
              disabled={state === "deleting"}
              onClick={onDelete}
              type="button"
            >
              {state === "deleting" ? "Deleting..." : "Delete expense"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
