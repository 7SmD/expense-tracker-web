import type { Metadata } from "next";
import { serverApi, type Category } from "../../../lib/serverApi";
import ExpenseForm from "./expense-form";

export const metadata: Metadata = {
  title: "New expense",
};

export default async function NewExpensePage() {
  const categories = await serverApi<Category[]>("/categories");
  return (
    <main>
      <h1>New expense</h1>
      <ExpenseForm categories={categories} />
    </main>
  );
}
