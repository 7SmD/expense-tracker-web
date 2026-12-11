import type { Metadata } from "next";
import Link from "next/link";
import { Category, ExpensePage, serverApi } from "../../lib/serverApi";
import DeleteButton from "./delete-button";

export const metadata: Metadata = {
  title: "Your expenses",
};

const formatRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});
const formatDate = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function parsePage(pageParam: string | undefined): number {
  if (pageParam === undefined) {
    return 1;
  }
  const page = Number(pageParam);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function parseMonth(monthParam: string | undefined): string | undefined {
  return monthParam && /^\d{4}-(0[1-9]|1[0-2])$/.test(monthParam)
    ? monthParam
    : undefined;
}

function parseCategoryId(
  categoryIdParam: string | undefined,
): number | undefined {
  const categoryId = Number(categoryIdParam);
  return Number.isSafeInteger(categoryId) && categoryId > 0
    ? categoryId
    : undefined;
}

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    month?: string;
    categoryId?: string;
  }>;
}) {
  const {
    page: pageParam,
    month: monthParam,
    categoryId: categoryIdParam,
  } = await searchParams;
  const page = parsePage(pageParam);
  const month = parseMonth(monthParam);
  const categoryId = parseCategoryId(categoryIdParam);
  const filterParams = new URLSearchParams();
  if (month) {
    filterParams.set("month", month);
  }
  if (categoryId !== undefined) {
    filterParams.set("categoryId", String(categoryId));
  }
  const requestParams = new URLSearchParams(filterParams);
  requestParams.set("page", String(page));
  requestParams.set("limit", "10");
  const pageHref = (nextPage: number) => {
    const params = new URLSearchParams(filterParams);
    params.set("page", String(nextPage));
    return `/expenses?${params.toString()}`;
  };

  const [expenses, categories] = await Promise.all([
    serverApi<ExpensePage>(`/expenses?${requestParams.toString()}`),
    serverApi<Category[]>("/categories"),
  ]);
  const totalPages = Math.max(1, Math.ceil(expenses.total / expenses.limit));
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  return (
    <main className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">The big picture</p>
          <h1>Your expenses</h1>
          <p className="page-heading-copy">
            A clearer view of your everyday spending starts here.
          </p>
        </div>
        <Link className="button button-primary" href="/expenses/new">
          <svg
            aria-hidden="true"
            fill="none"
            height="16"
            viewBox="0 0 16 16"
            width="16"
          >
            <path
              d="M8 3v10M3 8h10"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.6"
            />
          </svg>
          New expense
        </Link>
      </div>

      <div className="overview-grid">
        <section aria-label="Expense summary" className="summary-card">
          <span aria-hidden="true" className="summary-icon">
            <svg
              fill="none"
              height="21"
              viewBox="0 0 24 24"
              width="21"
            >
              <path
                d="M7 3.75h7.5L19 8.25v11.5H7a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
              <path
                d="M14 4v5h5M9 13h6m-6 3.5h6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
            </svg>
          </span>
          <span className="summary-details">
            <span className="summary-label">RECORDED EXPENSES</span>
            <strong className="summary-value">{expenses.total}</strong>
            <span className="summary-note">
              {month || categoryId !== undefined
                ? "Matching your selected filters"
                : "Across your account"}
            </span>
          </span>
        </section>
        <section className="insight-card">
          <span aria-hidden="true" className="insight-icon">
            <svg fill="none" height="20" viewBox="0 0 20 20" width="20">
              <path
                d="M10 2.5v3m0 9v3m7.5-7.5h-3m-9 0h-3m12.8-5.3-2.1 2.1m-6.4 6.4-2.1 2.1m10.6 0-2.1-2.1m-6.4-6.4L5.2 4.2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.4"
              />
              <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </span>
          <div>
            <p className="summary-label">A GOOD HABIT</p>
            <h2>Small steps add up.</h2>
            <p>Regular check-ins make spending patterns easier to spot.</p>
          </div>
        </section>
      </div>

      <section aria-labelledby="filter-heading" className="filter-panel">
        <div className="section-heading">
          <div>
            <h2 id="filter-heading">Find an expense</h2>
            <p>Narrow your list by month or category.</p>
          </div>
        </div>
        <form className="filter-form" method="get">
          <label className="filter-field">
            Month
            <input
              defaultValue={month ?? ""}
              maxLength={7}
              name="month"
              pattern="[0-9]{4}-(0[1-9]|1[0-2])"
              placeholder="YYYY-MM"
              title="Enter a month as YYYY-MM, for example 2026-12."
              type="text"
            />
          </label>
          <label className="filter-field">
            Category
            <select
              defaultValue={categoryId === undefined ? "" : String(categoryId)}
              name="categoryId"
            >
              <option value="">All categories</option>
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button className="button button-secondary" type="submit">
            Apply filters
          </button>
          <Link className="text-link" href="/expenses">
            Clear
          </Link>
        </form>
      </section>

      <section aria-labelledby="activity-heading" className="expense-panel">
        <div className="expense-panel-heading">
          <h2 id="activity-heading">Recent activity</h2>
          <span className="result-count">
            {expenses.total} {expenses.total === 1 ? "expense" : "expenses"}
          </span>
        </div>
        {expenses.total === 0 ? (
          <div className="empty-state">
            <span aria-hidden="true" className="empty-icon">
              <svg fill="none" height="24" viewBox="0 0 24 24" width="24">
                <path
                  d="M7 4h7l4 4v11.5H7a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z"
                  stroke="currentColor"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
                <path
                  d="M14 4v5h4M9 13h6m-6 3h4"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
            <h2>
              {month || categoryId !== undefined
                ? "No expenses found"
                : "Your list starts here"}
            </h2>
            <p>
              {month || categoryId !== undefined
                ? "Try adjusting your filters, or clear them to see all your expenses."
                : "Add your first expense and start building a clearer picture of your spending."}
            </p>
            {month || categoryId !== undefined ? (
              <Link className="button button-secondary" href="/expenses">
                Clear filters
              </Link>
            ) : (
              <Link className="button button-primary" href="/expenses/new">
                Add your first expense
              </Link>
            )}
          </div>
        ) : expenses.items.length === 0 ? (
          <div className="empty-state">
            <h2>No expenses on this page</h2>
            <p>There are no more expenses in this part of your list.</p>
            <Link className="button button-secondary" href={pageHref(1)}>
              Go to page 1
            </Link>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table className="expense-table">
                <caption className="sr-only">
                  Your recent expenses and available actions
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Description</th>
                    <th scope="col">Category</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.items.map((expense) => (
                    <tr key={expense.id}>
                      <td className="expense-date" data-label="Date">
                        <time dateTime={expense.date}>
                          {formatDate.format(
                            new Date(`${expense.date}T00:00:00Z`),
                          )}
                        </time>
                      </td>
                      <td className="expense-description" data-label="Description">
                        {expense.description}
                      </td>
                      <td data-label="Category">
                        <span className="category-pill">
                          {categoryNames.get(expense.categoryId) ??
                            "Unknown category"}
                        </span>
                      </td>
                      <td className="expense-amount" data-label="Amount">
                        {formatRupees.format(expense.amount / 100)}
                      </td>
                      <td className="table-actions" data-label="Actions">
                        <Link
                          className="action-link"
                          href={`/expenses/${expense.id}/edit`}
                        >
                          Edit
                        </Link>
                        <DeleteButton
                          id={expense.id}
                          previousPage={
                            page > 1 &&
                            page === totalPages &&
                            expenses.items.length === 1
                              ? page - 1
                              : undefined
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <nav aria-label="Expense pages" className="pagination">
              {page === 1 ? (
                <span aria-disabled="true" className="page-link page-link-disabled">
                  Previous
                </span>
              ) : (
                <Link className="page-link" href={pageHref(page - 1)}>
                  Previous
                </Link>
              )}
              <span>
                Page {page} of {totalPages}
              </span>
              {page >= totalPages ? (
                <span aria-disabled="true" className="page-link page-link-disabled">
                  Next
                </span>
              ) : (
                <Link className="page-link" href={pageHref(page + 1)}>
                  Next
                </Link>
              )}
            </nav>
          </>
        )}
      </section>
    </main>
  );
}
