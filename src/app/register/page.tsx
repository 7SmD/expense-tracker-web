"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type FormState =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "error"; message: string; details?: string[] };

type RegisterErrorResponse = {
  error?: string;
  details?: { path: string | (string | number)[]; message: string }[];
};

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [form, setForm] = useState<FormState>({ state: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setForm({ state: "loading" });
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        router.push("/login?registered=1");
        return;
      }

      const data: RegisterErrorResponse = await res
        .json()
        .catch((): RegisterErrorResponse => ({}));
      setForm({
        state: "error",
        message: data.error ?? "Something went wrong",
        ...(res.status === 400 && Array.isArray(data.details)
          ? {
              details: data.details.map(
                ({ path, message }) =>
                  `${Array.isArray(path) ? path.join(".") : path}: ${message}`,
              ),
            }
          : {}),
      });
    } catch (error: unknown) {
      console.error("Register request failed:", error);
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
          <span className="auth-showcase-kicker">A fresh start</span>
          <h2>
            Your money,
            <br />
            <em>in better focus.</em>
          </h2>
          <p>
            Build a simple habit around your spending. No noise, just a clearer
            view of the everyday.
          </p>
          <div className="auth-quote">
            <span aria-hidden="true" className="auth-quote-mark">“</span>
            <span>
              Small, thoughtful steps can make a meaningful difference over
              time.
            </span>
          </div>
        </div>
        <span className="auth-showcase-footer">
          Your spending, in perspective.
        </span>
      </aside>
      <section className="auth-main">
        <div className="auth-card">
          <p className="eyebrow">GET STARTED</p>
          <h1>Create your account</h1>
          <p className="auth-description">
            A clearer view of your everyday spending starts with one small step.
          </p>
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
              <label htmlFor="password">Create a password</label>
              <input
                autoComplete="new-password"
                id="password"
                maxLength={72}
                minLength={8}
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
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
              {form.state === "loading" ? "Creating account..." : "Create account"}
            </button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link href="/login">Log in</Link>
          </p>
          {form.state === "error" && (
            <div className="auth-error" role="alert">
              <p>{form.message}</p>
              {form.details && (
                <ul>
                  {form.details.map((detail, index) => (
                    <li key={index}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
