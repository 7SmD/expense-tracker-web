"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type DeleteState = "idle" | "confirming" | "deleting" | "error";

export default function DeleteButton({
  id,
  previousPage,
}: {
  id: number;
  previousPage?: number;
}) {
  const router = useRouter();
  const [state, setState] = useState<DeleteState>("idle");

  async function onDelete() {
    setState("deleting");
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.status === 204 || res.status === 404) {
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
        <button onClick={() => setState("confirming")} type="button">
          Delete
        </button>
      )}
      {state === "confirming" && (
        <>
          <span>Delete?</span>
          <button onClick={onDelete} type="button">
            Yes
          </button>
          <button onClick={() => setState("idle")} type="button">
            Cancel
          </button>
        </>
      )}
      {state === "deleting" && (
        <button disabled type="button">
          Deleting...
        </button>
      )}
      {state === "error" && (
        <>
          <p role="alert">Could not delete expense.</p>
          <button onClick={() => setState("idle")} type="button">
            Dismiss
          </button>
        </>
      )}
    </>
  );
}
