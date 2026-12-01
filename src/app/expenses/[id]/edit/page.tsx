import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Category,
  Expense,
  ServerApiError,
  serverApi,
} from "../../../../lib/serverApi";
import ExpenseForm from "../../new/expense-form";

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
    <main>
      <h1>Edit expense</h1>
      <ExpenseForm categories={categories} expense={expense} />
    </main>
  );
}
