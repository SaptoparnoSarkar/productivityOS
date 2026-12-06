import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const hasSessionCookie = request.cookies.has("access_token");

  const { pathname } = request.nextUrl;
  // if(pathname === "/"){
  //   if (hasSessionCookie){
  //     return NextResponse.redirect(new URL("/dashboard", request.url))
  //   }
  //   return NextResponse.next()
  // }

  if (!hasSessionCookie) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
