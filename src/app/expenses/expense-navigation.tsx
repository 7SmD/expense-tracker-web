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
    <nav aria-label="Expense navigation" className="expense-nav">
      <Link
        aria-current={expensesActive ? "page" : undefined}
        className="nav-link"
        href="/expenses"
      >
        <svg
          aria-hidden="true"
          fill="none"
          height="17"
          viewBox="0 0 20 20"
          width="17"
        >
          <path
            d="M3 3.5h5.5V9H3V3.5Zm8.5 0H17V6h-5.5V3.5ZM11.5 8H17v8.5h-5.5V8ZM3 12h5.5v4.5H3V12Z"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.4"
          />
        </svg>
        Expenses
      </Link>
      {" "}
      <Link
        aria-current={newExpenseActive ? "page" : undefined}
        className="nav-link"
        href="/expenses/new"
      >
        <svg
          aria-hidden="true"
          fill="none"
          height="17"
          viewBox="0 0 20 20"
          width="17"
        >
          <path
            d="M10 4v12M4 10h12"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.6"
          />
        </svg>
        New expense
      </Link>
      <LogoutButton />
    </nav>
  );
}
