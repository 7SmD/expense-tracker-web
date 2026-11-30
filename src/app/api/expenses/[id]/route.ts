import { forward } from "../../../../lib/serverApi";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isValidId(id: string): boolean {
  return /^\d+$/.test(id);
}

export async function PUT(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidId(id)) {
    return Response.json({ error: "Invalid expense id" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON" }, { status: 400 });
  }

  let res: Response;
  try {
    res = await forward(`/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  } catch {
    return Response.json({ error: "API unavailable" }, { status: 502 });
  }

  const data = await res.json().catch(() => ({}));
  return Response.json(data, { status: res.status });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidId(id)) {
    return Response.json({ error: "Invalid expense id" }, { status: 400 });
  }

  let res: Response;
  try {
    res = await forward(`/expenses/${id}`, { method: "DELETE" });
  } catch {
    return Response.json({ error: "API unavailable" }, { status: 502 });
  }

  if (res.status === 204) {
    return new Response(null, { status: 204 });
  }

  const data = await res.json().catch(() => ({}));
  return Response.json(data, { status: res.status });
}
