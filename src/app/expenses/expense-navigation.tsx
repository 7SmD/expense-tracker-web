"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./logout-button";

export default function ExpenseNavigation() {
  const pathname = usePathname();
  const expensesActive =
    pathname === "/expenses" ||
    (pathname.startsWith("/expenses/") && pathname !== "/expenses/new");
  const newExpenseActive = pathname === "/expenses/new";

  return (
    <nav aria-label="Expense navigation">
      <Link
        aria-current={expensesActive ? "page" : undefined}
        className={expensesActive ? "font-semibold underline" : undefined}
        href="/expenses"
      >
        Expenses
      </Link>
      {" "}
      <Link
        aria-current={newExpenseActive ? "page" : undefined}
        className={newExpenseActive ? "font-semibold underline" : undefined}
        href="/expenses/new"
      >
        New expense
      </Link>
      <LogoutButton />
    </nav>
  );
}
