"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="page-content error-state">
      <span aria-hidden="true" className="empty-icon">
        !
      </span>
      <div>
        <p className="eyebrow">A small hiccup</p>
        <h1>We couldn&apos;t load your expenses.</h1>
        <p role="alert">
          Something went wrong while getting your data. Please try again.
        </p>
      </div>
      <button className="button button-primary" onClick={reset} type="button">
        Try again
      </button>
    </main>
  );
}
