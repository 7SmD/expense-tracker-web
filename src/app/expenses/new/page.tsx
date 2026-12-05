import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, type Category } from "../../../lib/serverApi";
import ExpenseForm from "./expense-form";

export const instant = false;

export const metadata: Metadata = {
  title: "New expense",
};

export default async function NewExpensePage() {
  const categories = await serverApi<Category[]>("/categories");
  return (
    <main className="page-content form-page">
      <div className="page-heading form-heading">
        <Link className="back-link" href="/expenses">
          ← All expenses
        </Link>
        <p className="eyebrow">Make a note of it</p>
        <h1>New expense</h1>
        <p className="page-heading-copy">
          Add a few details now, and keep your spending picture up to date.
        </p>
      </div>
      <section aria-labelledby="expense-details-heading" className="form-panel">
        <div className="form-panel-heading">
          <span aria-hidden="true" className="form-panel-icon">
            <svg fill="none" height="19" viewBox="0 0 20 20" width="19">
              <path
                d="M5.5 3.5h7l3 3v10h-10a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1.4"
              />
              <path
                d="M12.5 3.5v3h3m-7.5 3h4m-4 3h4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
              />
            </svg>
          </span>
          <div>
            <h2 id="expense-details-heading">Expense details</h2>
            <p>Just the essentials. You can edit this later.</p>
          </div>
        </div>
        <ExpenseForm categories={categories} />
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
