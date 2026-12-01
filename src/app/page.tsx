"use client";

import { useEffect, useState } from "react";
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
    <main>
      <h1>API health check</h1>
      <p aria-live="polite">
        {health.state === "loading" && "Checking API..."}
        {health.state === "success" && `API status: ${health.status}`}
        {health.state === "error" &&
          "The API status could not be loaded. Please try again later."}
      </p>
    </main>
  );
}
