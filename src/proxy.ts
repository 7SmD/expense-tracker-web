import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const hasToken = request.cookies.has("token");
  if (!hasToken) {
    const url = new URL("/login", request.url);
    url.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/expenses/:path*"],
};
