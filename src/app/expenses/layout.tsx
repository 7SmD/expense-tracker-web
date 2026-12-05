import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import ExpenseNavigation from "./expense-navigation";

export default function ExpensesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand-row">
          <Link className="brand" href="/expenses">
            <span aria-hidden="true" className="brand-mark">L</span>
            <span>Ledgerly</span>
          </Link>
          <span className="sidebar-caption">Spend with intention</span>
        </div>
        <p className="nav-section-label">Workspace</p>
        <Suspense fallback={null}>
          <ExpenseNavigation />
        </Suspense>
        <div className="sidebar-note">
          <span aria-hidden="true" className="sidebar-note-mark">
            <svg fill="none" height="15" viewBox="0 0 16 16" width="15">
              <path
                d="M8 1.5v13M1.5 8h13M3.4 3.4l9.2 9.2m0-9.2-9.2 9.2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.4"
              />
            </svg>
          </span>
          <p className="sidebar-note-title">A little clarity goes a long way.</p>
          <p className="sidebar-note-copy">
            Keep an eye on the small things. They add up to a better picture.
          </p>
        </div>
      </aside>
      <div className="workspace">
        <header className="workspace-topbar">
          <div className="topbar-copy">
            <p className="topbar-eyebrow">Personal finance</p>
            <p className="topbar-message">A calmer view of your money.</p>
          </div>
          <span className="private-pill">Private workspace</span>
        </header>
        <div className="workspace-content">{children}</div>
        <footer className="workspace-footer">
          <span>Spend with intention</span>
          <span>One clear step at a time</span>
        </footer>
      </div>
    </div>
  );
}