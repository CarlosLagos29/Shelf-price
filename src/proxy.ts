import { NextResponse, type NextRequest } from "next/server";
import { ROUTES } from "@/common/routes";
import { SESSION_COOKIE_NAME } from "@/common/constants";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === ROUTES.login || request.cookies.has(SESSION_COOKIE_NAME)) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL(ROUTES.login, request.url));
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
