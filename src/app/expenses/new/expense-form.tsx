"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Category, Expense } from "../../../lib/serverApi";

type FormState =
  | { state: "idle" | "loading" }
  | {
      state: "error";
      message: string;
      details?: string[];
      fieldErrors?: Partial<Record<ExpenseFormField, string>>;
    };

type ExpenseFormField = "amount" | "description" | "date" | "categoryId";

type ApiError = {
  error?: string;
  details?: { path: string | (string | number)[]; message: string }[];
};

function isExpenseFormField(field: string): field is ExpenseFormField {
  return (
    field === "amount" ||
    field === "description" ||
    field === "date" ||
    field === "categoryId"
  );
}

function isValidDate(value: string): boolean {
  const parsedDate = new Date(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

export default function ExpenseForm({
  categories,
  expense,
}: {
  categories: Category[];
  expense?: Expense;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);
  const previousPathname = useRef(pathname);
  const [form, setForm] = useState<FormState>({ state: "idle" });

  useEffect(() => {
    const returnedToCreateForm =
      previousPathname.current !== pathname && pathname === "/expenses/new";
    previousPathname.current = pathname;

    if (!expense && returnedToCreateForm) {
      formRef.current?.reset();
      setForm({ state: "idle" });
    }
  }, [expense, pathname]);

  function fieldError(field: ExpenseFormField) {
    return form.state === "error" ? form.fieldErrors?.[field] : undefined;
  }

  function isValidField(field: ExpenseFormField, value: string): boolean {
    switch (field) {
      case "amount": {
        const paise = Math.round(Number(value) * 100);
        return value.trim() !== "" && Number.isSafeInteger(paise) && paise > 0;
      }
      case "description":
        return value.trim() !== "";
      case "date":
        return isValidDate(value);
      case "categoryId": {
        const categoryId = Number(value);
        return (
          Number.isSafeInteger(categoryId) &&
          categoryId > 0 &&
          categories.some((category) => category.id === categoryId)
        );
      }
    }
  }

  function onFieldChange(event: ChangeEvent<HTMLFormElement>) {
    const target = event.target;
    if (
      !(target instanceof HTMLInputElement || target instanceof HTMLSelectElement) ||
      !isExpenseFormField(target.name)
    ) {
      return;
    }

    const field = target.name;
    if (!isValidField(field, target.value)) {
      return;
    }
    setForm((current) => {
      if (current.state !== "error") {
        return current;
      }
      if (!current.fieldErrors) {
        return { state: "idle" };
      }
      if (!current.fieldErrors[field]) {
        return current;
      }

      const fieldErrors = { ...current.fieldErrors };
      delete fieldErrors[field];
      const details = Object.values(fieldErrors).filter(
        (message): message is string => Boolean(message),
      );
      return details.length > 0
        ? { ...current, fieldErrors, details }
        : { state: "idle" };
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const paise = Math.round(Number(formData.get("amount")) * 100);
    const description = String(formData.get("description") ?? "").trim();
    const date = String(formData.get("date") ?? "");
    const categoryId = Number(formData.get("categoryId"));
    const fieldErrors: Partial<Record<ExpenseFormField, string>> = {};

    if (!isValidField("amount", String(formData.get("amount") ?? ""))) {
      fieldErrors.amount = "Enter an amount greater than zero.";
    }
    if (!isValidField("description", description)) {
      fieldErrors.description = "Add a short description.";
    }
    if (!isValidField("date", date)) {
      fieldErrors.date = "Choose a valid date.";
    }
    if (!isValidField("categoryId", String(formData.get("categoryId") ?? ""))) {
      fieldErrors.categoryId = "Choose a category.";
    }

    if (Object.keys(fieldErrors).length > 0) {
      setForm({
        state: "error",
        message: "Please correct the highlighted fields and try again.",
        fieldErrors,
        details: Object.values(fieldErrors).filter(
          (message): message is string => Boolean(message),
        ),
      });
      const firstInvalidField = (
        ["amount", "description", "date", "categoryId"] as const
      ).find((field) => fieldErrors[field]);
      if (firstInvalidField) {
        formElement
          .querySelector<HTMLElement>(`[name="${firstInvalidField}"]`)
          ?.focus();
      }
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
            description,
            date,
            categoryId,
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
    } catch (error: unknown) {
      console.error("Expense save failed:", error);
      setForm({
        state: "error",
        message: "Could not reach the server, try again.",
      });
    }
  }

  return (
    <form
      className="expense-form"
      noValidate
      onChange={onFieldChange}
      onSubmit={onSubmit}
      ref={formRef}
    >
      {form.state === "error" && (
        <div className="form-error" role="alert">
          <span aria-hidden="true" className="form-error-icon">
            <svg fill="none" height="18" viewBox="0 0 18 18" width="18">
              <circle cx="9" cy="9" r="6.75" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M9 5.5v4m0 2.8v.2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            </svg>
          </span>
          <div className="form-error-content">
            <strong>
              {form.fieldErrors
                ? "A few details need attention"
                : "We couldn’t save this expense"}
            </strong>
            <p>{form.message}</p>
            {form.details && !form.fieldErrors && (
              <ul>
                {form.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
      <label className="form-field">
        <span className="form-field-label">
          Amount <span className="field-hint">IN INDIAN RUPEES</span>
        </span>
        <span className="currency-input">
          <span aria-hidden="true" className="currency-symbol">₹</span>
          <input
            aria-label="Amount in Indian rupees"
            autoComplete="off"
            defaultValue={expense ? expense.amount / 100 : undefined}
            aria-describedby={fieldError("amount") ? "amount-error" : undefined}
            aria-invalid={fieldError("amount") ? true : undefined}
            min="0.01"
            name="amount"
            placeholder="0.00"
            required
            step="0.01"
            type="number"
          />
        </span>
        <small>Enter the amount in rupees. Paise are handled automatically.</small>
        {fieldError("amount") && (
          <small className="form-field-error" id="amount-error">
            {fieldError("amount")}
          </small>
        )}
      </label>
      <label className="form-field">
        <span className="form-field-label">What was it for?</span>
        <input
          aria-describedby={
            fieldError("description") ? "description-error" : undefined
          }
          aria-invalid={fieldError("description") ? true : undefined}
          autoComplete="off"
          defaultValue={expense?.description}
          name="description"
          placeholder="e.g. Coffee with a friend"
          required
          type="text"
        />
        {fieldError("description") && (
          <small className="form-field-error" id="description-error">
            {fieldError("description")}
          </small>
        )}
      </label>
      <label className="form-field">
        <span className="form-field-label">Date</span>
        <input
          aria-describedby={fieldError("date") ? "date-error" : undefined}
          aria-invalid={fieldError("date") ? true : undefined}
          defaultValue={expense?.date.slice(0, 10)}
          name="date"
          required
          type="date"
        />
        {fieldError("date") && (
          <small className="form-field-error" id="date-error">
            {fieldError("date")}
          </small>
        )}
      </label>
      <label className="form-field">
        <span className="form-field-label">Category</span>
        <select
          aria-describedby={
            fieldError("categoryId") ? "category-error" : undefined
          }
          aria-invalid={fieldError("categoryId") ? true : undefined}
          defaultValue={expense ? String(expense.categoryId) : ""}
          name="categoryId"
          required
        >
          <option value="">Choose a category</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        {fieldError("categoryId") && (
          <small className="form-field-error" id="category-error">
            {fieldError("categoryId")}
          </small>
        )}
      </label>
      <div className="form-actions">
        <button
          className="button button-primary"
          disabled={form.state === "loading"}
          type="submit"
        >
          {form.state === "loading"
            ? "Saving..."
            : expense
              ? "Save changes"
              : "Add expense"}
        </button>
        <Link className="button button-secondary" href="/expenses">
          Cancel
        </Link>
      </div>
    </form>
  );
}
