import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type Expense = {
  id: number;
  amount: number;
  description: string;
  date: string;
  categoryId: number;
};

export type Category = {
  id: number;
  name: string;
};

export type PageEnvelope<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
};

export type ExpensePage = PageEnvelope<Expense>;

export class ServerApiError extends Error {
  constructor(public readonly status: number) {
    super(`API request failed with status ${status}`);
    this.name = "ServerApiError";
  }
}

const apiUrl = process.env.API_URL;
if (!apiUrl) {
  throw new Error("API_URL is not set");
}

export async function serverApi<T>(path: string): Promise<T> {
  const jar = await cookies();
  const token = jar.get("token")?.value;
  if (!token) {
    redirect("/login");
  }

  const res = await fetch(`${apiUrl}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 401) {
    redirect("/login");
  }
  if (!res.ok) {
    throw new ServerApiError(res.status);
  }
  return res.json() as Promise<T>;
}

export async function forward(
  path: string,
  init: RequestInit,
): Promise<Response> {
  const jar = await cookies();
  const token = jar.get("token")?.value;
  if (!token) {
    return Response.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }
  return fetch(`${apiUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
}