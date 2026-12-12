"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

type FormState =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error"; message: string };

type LoginErrorResponse = {
  error?: string;
};

function RegistrationSuccessNotice() {
  const searchParams = useSearchParams();
  if (searchParams.get("registered") !== "1") {
    return null;
  }

  return (
    <div aria-live="polite" className="auth-success" role="status">
      <span aria-hidden="true" className="auth-success-icon">
        <svg fill="none" height="17" viewBox="0 0 18 18" width="17">
          <path
            d="m4.5 9.2 2.8 2.8 6.2-6.2"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      </span>
      <p>
        <strong>Account created successfully.</strong>
        <span>Log in to start tracking your expenses.</span>
      </p>
    </div>
  );
}

function getSafeNextPath(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/expenses";
  }

  const url = new URL(next, window.location.origin);
  return url.origin === window.location.origin
    ? `${url.pathname}${url.search}${url.hash}`
    : "/expenses";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [form, setForm] = useState<FormState>({ state: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setForm({ state: "loading" });
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        setEmail("");
        setPassword("");
        const next = new URLSearchParams(window.location.search).get("next");
        router.push(getSafeNextPath(next));
        return;
      }

      const data: LoginErrorResponse = await res
        .json()
        .catch((): LoginErrorResponse => ({}));
      setForm({
        state: "error",
        message: data.error ?? "Something went wrong",
      });
    } catch (error: unknown) {
      console.error("Login request failed:", error);
      setForm({
        state: "error",
        message: "Could not reach the server, try again",
      });
    }
  }

  return (
    <main className="auth-page">
      <aside className="auth-showcase">
        <Link className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">L</span>
          <span>Ledgerly</span>
        </Link>
        <div className="auth-showcase-copy">
          <span className="auth-showcase-kicker">Spend with intention</span>
          <h2>
            More clarity.
            <br />
            <em>Less guesswork.</em>
          </h2>
          <p>
            The everyday details tell a bigger story. Keep them together and
            make that story easier to understand.
          </p>
          <div className="auth-quote">
            <span aria-hidden="true" className="auth-quote-mark">“</span>
            <span>
              A calmer relationship with money starts with knowing where it
              goes.
            </span>
          </div>
        </div>
        <span className="auth-showcase-footer">
          Your spending, in perspective.
        </span>
      </aside>
      <section className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">WELCOME BACK</p>
          <h1>Log in to Ledgerly</h1>
          <p className="auth-description">
            Pick up where you left off. Your overview is waiting.
          </p>
          <Suspense fallback={null}>
            <RegistrationSuccessNotice />
          </Suspense>
          <form className="auth-form" onSubmit={onSubmit}>
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                autoComplete="email"
                id="email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
                type="email"
                value={email}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                autoComplete="current-password"
                id="password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type="password"
                value={password}
              />
            </div>
            <button
              className="button button-primary"
              disabled={form.state === "loading"}
              type="submit"
            >
              {form.state === "loading" ? "Logging in..." : "Log in"}
            </button>
          </form>
          <p className="auth-switch">
            Don&apos;t have an account?{" "}
            <Link href="/register">Create one</Link>
          </p>
          {form.state === "error" && (
            <p className="auth-error" role="alert">{form.message}</p>
          )}
        </div>
      </section>
    </main>
  );
}
