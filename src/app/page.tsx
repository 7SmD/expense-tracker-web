"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../lib/api";

type HealthResult =
  | { state: "loading" }
  | { state: "success"; status: string }
  | { state: "error" };

export default function Home() {
  const [health, setHealth] = useState<HealthResult>({ state: "loading" });

  useEffect(() => {
    api<{ status: string }>("/health")
      .then(({ status }) => setHealth({ state: "success", status }))
      .catch((error: unknown) => {
        console.error("API health check failed:", error);
        setHealth({ state: "error" });
      });
  }, []);

  return (
    <main className="landing-page">
      <div className="landing-container">
        <header className="landing-header">
          <Link className="brand landing-brand" href="/">
            <span aria-hidden="true" className="brand-mark">L</span>
            <span>Ledgerly</span>
          </Link>
          <div className="landing-header-actions">
            <span>Already tracking with us?</span>
            <Link className="button button-secondary" href="/login">
              Log in
            </Link>
          </div>
        </header>

        <section className="landing-main">
          <div className="landing-copy">
            <p className="landing-kicker">Make money feel more manageable</p>
            <h1>
              Make room for <em>what matters.</em>
            </h1>
            <p className="landing-description">
              A thoughtful, simple place to keep track of everyday spending.
              See the little things clearly, so you can focus on the bigger
              picture.
            </p>
            <div className="landing-actions">
              <Link className="button button-primary" href="/register">
                Create your account
                <svg
                  aria-hidden="true"
                  fill="none"
                  height="16"
                  viewBox="0 0 16 16"
                  width="16"
                >
                  <path
                    d="M3 8h10m-4-4 4 4-4 4"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                  />
                </svg>
              </Link>
              <Link className="landing-secondary-action" href="/login">
                I already have an account
              </Link>
            </div>
            <div className="landing-trust">
              <span>Made for everyday spending</span>
              <span>Your expenses stay yours</span>
            </div>
          </div>

          <div className="preview-wrap">
            <div aria-hidden="true" className="preview-orbit" />
            <section aria-label="Illustrative dashboard preview" className="preview-card">
              <div className="preview-topline">
                <span className="preview-live">A little more clarity</span>
                <span className="preview-period">SAMPLE PREVIEW</span>
              </div>
              <div className="preview-total">
                <span className="preview-total-label">
                  WEEKLY SPENDING · SAMPLE DATA
                </span>
                <strong>₹24,890</strong>
              </div>
              <div aria-hidden="true" className="preview-chart">
                <span className="preview-bar" style={{ height: "43%" }} />
                <span className="preview-bar" style={{ height: "64%" }} />
                <span className="preview-bar" style={{ height: "51%" }} />
                <span className="preview-bar" style={{ height: "78%" }} />
                <span className="preview-bar" style={{ height: "58%" }} />
                <span className="preview-bar" style={{ height: "90%" }} />
                <span className="preview-bar" style={{ height: "69%" }} />
              </div>
              <div aria-hidden="true" className="preview-label-row">
                <span>MON</span>
                <span>TUE</span>
                <span>WED</span>
                <span>THU</span>
                <span>FRI</span>
                <span>SAT</span>
                <span>SUN</span>
              </div>
              <h2 className="preview-activity-title">Recent activity</h2>
              <div className="preview-item">
                <span className="preview-item-name">Food &amp; drink</span>
                <strong>₹840</strong>
              </div>
              <div className="preview-item">
                <span className="preview-item-name">Getting around</span>
                <strong>₹320</strong>
              </div>
              <div className="preview-item">
                <span className="preview-item-name">Everyday</span>
                <strong>₹1,250</strong>
              </div>
              <p className="preview-footnote">Illustrative sample data</p>
            </section>
            <p
              aria-live="polite"
              className="landing-status"
              role="status"
            >
              <span
                aria-hidden="true"
                className={`service-dot${health.state === "loading" ? " service-dot--loading" : health.state === "error" ? " service-dot--error" : ""}`}
              />
              {health.state === "loading" && "Checking service availability"}
              {health.state === "success" && "Service is ready"}
              {health.state === "error" && "Service is temporarily unavailable"}
            </p>
          </div>
        </section>
        <footer className="landing-footer">
          <span>Ledgerly</span>
          <span>A calmer way to understand everyday spending.</span>
        </footer>
      </div>
    </main>
  );
}
