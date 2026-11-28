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
    throw new Error(`API request failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}