import { forward } from "../../../lib/serverApi";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON" }, { status: 400 });
  }

  let res: Response;
  try {
    res = await forward("/expenses", {
      method: "POST",
      body: JSON.stringify(body),
    });
  } catch {
    return Response.json({ error: "API unavailable" }, { status: 502 });
  }

  const data = await res.json().catch(() => ({}));
  return Response.json(data, { status: res.status });
}