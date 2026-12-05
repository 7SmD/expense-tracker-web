"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button className="logout-button" onClick={logout} type="button">
      <svg
        aria-hidden="true"
        fill="none"
        height="17"
        viewBox="0 0 20 20"
        width="17"
      >
        <path
          d="M8 3.5H4.5v13H8m3-3 3-3-3-3m3 3H7"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.4"
        />
      </svg>
      Log out
    </button>
  );
}