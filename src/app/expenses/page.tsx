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
    <main>
      <h1>Your expenses</h1>
      <form method="get">
        <label>
          Month
          <input
            defaultValue={month ?? ""}
            name="month"
            type="month"
          />
        </label>
        <label>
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
        <button type="submit">Filter</button>
        <Link href="/expenses">Clear</Link>
      </form>
      {expenses.total === 0 ? (
        month || categoryId ? (
          <p>
            No expenses match these filters.{" "}
            <Link href="/expenses">Clear filters</Link>
          </p>
        ) : (
          <p>No expenses yet.</p>
        )
      ) : expenses.items.length === 0 ? (
        <p>
          No expenses on this page. <Link href={pageHref(1)}>Go to page 1</Link>
        </p>
      ) : (
        <>
          <p>You have {expenses.total} expenses.</p>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.items.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.date}</td>
                  <td>{expense.description}</td>
                  <td>
                    {categoryNames.get(expense.categoryId) ?? "Unknown category"}
                  </td>
                  <td>{formatRupees.format(expense.amount / 100)}</td>
                  <td>
                    <Link href={`/expenses/${expense.id}/edit`}>Edit</Link>
                    {" "}
                    <DeleteButton
                      id={expense.id}
                      previousPage={
                        page > 1 && page === totalPages && expenses.items.length === 1
                          ? page - 1
                          : undefined
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <nav aria-label="Expense pages">
            {page === 1 ? (
              <span>Previous</span>
            ) : (
              <Link href={pageHref(page - 1)}>Previous</Link>
            )}
            <span>
              {" "}
              Page {page} of {totalPages}{" "}
            </span>
            {page >= totalPages ? (
              <span>Next</span>
            ) : (
              <Link href={pageHref(page + 1)}>Next</Link>
            )}
          </nav>
        </>
      )}
    </main>
  );
}
