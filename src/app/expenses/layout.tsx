import { Suspense, type ReactNode } from "react";
import ExpenseNavigation from "./expense-navigation";

export default function ExpensesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <ExpenseNavigation />
      </Suspense>
      {children}
    </>
  );
}