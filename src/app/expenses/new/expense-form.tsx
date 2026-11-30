"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Category, Expense } from "../../../lib/serverApi";

type FormState =
  | { state: "idle" | "loading" }
  | { state: "error"; message: string; details?: string[] };

type ApiError = {
  error?: string;
  details?: { path: string | (string | number)[]; message: string }[];
};

export default function ExpenseForm({
  categories,
  expense,
}: {
  categories: Category[];
  expense?: Expense;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({ state: "idle" });

  function clearError() {
    setForm((current) =>
      current.state === "error" ? { state: "idle" } : current,
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const paise = Math.round(Number(formData.get("amount")) * 100);
    if (!Number.isSafeInteger(paise) || paise <= 0) {
      setForm({
        state: "error",
        message: "Enter a valid amount greater than zero.",
      });
      return;
    }

    setForm({ state: "loading" });
    try {
      const res = await fetch(
        expense ? `/api/expenses/${expense.id}` : "/api/expenses",
        {
          method: expense ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: paise,
            description: formData.get("description"),
            date: formData.get("date"),
            categoryId: Number(formData.get("categoryId")),
          }),
        },
      );

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (res.status === 400) {
        const data: ApiError = await res.json().catch((): ApiError => ({}));
        setForm({
          state: "error",
          message: data.error ?? "Could not save expense.",
          details: data.details?.map(
            ({ path, message }) =>
              `${Array.isArray(path) ? path.join(".") : path}: ${message}`,
          ),
        });
        return;
      }

      if (!res.ok) {
        setForm({ state: "error", message: "Could not save expense." });
        return;
      }

      router.push("/expenses");
      router.refresh();
    } catch (error: unknown) {
      console.error("Expense save failed:", error);
      setForm({
        state: "error",
        message: "Could not reach the server, try again.",
      });
    }
  }

  return (
    <form onChange={clearError} onSubmit={onSubmit}>
      <label>
        Amount (INR)
        <input
          defaultValue={expense ? expense.amount / 100 : undefined}
          min="0.01"
          name="amount"
          required
          step="0.01"
          type="number"
        />
      </label>
      <label>
        Description
        <input
          defaultValue={expense?.description}
          name="description"
          required
          type="text"
        />
      </label>
      <label>
        Date
        <input
          defaultValue={expense?.date.slice(0, 10)}
          name="date"
          required
          type="date"
        />
      </label>
      <label>
        Category
        <select
          defaultValue={expense ? String(expense.categoryId) : ""}
          name="categoryId"
          required
        >
          <option value="">Select a category</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <button disabled={form.state === "loading"} type="submit">
        {form.state === "loading"
          ? "Saving..."
          : expense
            ? "Save changes"
            : "Create expense"}
      </button>
      <Link href="/expenses">Cancel</Link>
      {form.state === "error" && (
        <div role="alert">
          <p>{form.message}</p>
          {form.details && (
            <ul>
              {form.details.map((detail, index) => (
                <li key={index}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
