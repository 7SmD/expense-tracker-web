import Link from "next/link";
import { Category, ExpensePage, serverApi } from "../../lib/serverApi";
import DeleteButton from "./delete-button";
import LogoutButton from "./logout-button";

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

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = parsePage(pageParam);

  const [expenses, categories] = await Promise.all([
    serverApi<ExpensePage>(`/expenses?page=${page}&limit=10`),
    serverApi<Category[]>("/categories"),
  ]);
  const totalPages = Math.max(1, Math.ceil(expenses.total / expenses.limit));
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  return (
    <main>
      <h1>Your expenses</h1>
      <p>
        <Link href="/expenses/new">New expense</Link>
      </p>
      {expenses.total === 0 ? (
        <p>No expenses yet.</p>
      ) : expenses.items.length === 0 ? (
        <p>
          No expenses on this page. <Link href="/expenses?page=1">Go to page 1</Link>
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
              <Link href={`/expenses?page=${page - 1}`}>Previous</Link>
            )}
            <span>
              {" "}
              Page {page} of {totalPages}{" "}
            </span>
            {page >= totalPages ? (
              <span>Next</span>
            ) : (
              <Link href={`/expenses?page=${page + 1}`}>Next</Link>
            )}
          </nav>
        </>
      )}
      <LogoutButton />
    </main>
  );
}
