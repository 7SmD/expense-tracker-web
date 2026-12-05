import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Category,
  Expense,
  ServerApiError,
  serverApi,
} from "../../../../lib/serverApi";
import ExpenseForm from "../../new/expense-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit expense",
};

async function getExpense(id: string): Promise<Expense> {
  try {
    return await serverApi<Expense>(`/expenses/${id}`);
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}

export default async function EditExpensePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const [expense, categories] = await Promise.all([
    getExpense(id),
    serverApi<Category[]>("/categories"),
  ]);

  return (
    <main className="page-content form-page">
      <div className="page-heading form-heading">
        <Link className="back-link" href="/expenses">
          ← All expenses
        </Link>
        <p className="eyebrow">Keep your records current</p>
        <h1>Edit expense</h1>
        <p className="page-heading-copy">
          Update the details below and save your changes.
        </p>
      </div>
      <section aria-labelledby="expense-details-heading" className="form-panel">
        <div className="form-panel-heading">
          <span aria-hidden="true" className="form-panel-icon">
            <svg fill="none" height="19" viewBox="0 0 20 20" width="19">
              <path
                d="M11.5 4.5 15.5 8.5M4 16l3.5-.8L16 6.7a1.4 1.4 0 0 0-2-2l-8.5 8.5L4 16Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1.4"
              />
            </svg>
          </span>
          <div>
            <h2 id="expense-details-heading">Expense details</h2>
            <p>Your changes will appear in your expense list.</p>
          </div>
        </div>
        <ExpenseForm categories={categories} expense={expense} />
      </section>
      <div className="form-reassurance">
        <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 16 16" width="16">
          <path
            d="M8 1.8 13 4v3.8c0 3-2.1 5.2-5 6.4-2.9-1.2-5-3.4-5-6.4V4l5-2.2Z"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.3"
          />
          <path
            d="m5.8 8 1.5 1.5 3-3.2"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.3"
          />
        </svg>
        <p>Your expense is saved to your account and can be updated any time.</p>
      </div>
    </main>
  );
}
