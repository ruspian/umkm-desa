import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Proxy hanya penjaga pertama (cepat, tanpa database). Pengecekan role yang
// sebenarnya dilakukan lagi di layout dan server action lewat auth(), yang
// membaca data terbaru dari database.
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Filter file statis dan API agar tidak terkena proxy
  const isStaticFile = pathname.includes(".") || pathname.startsWith("/_next");
  const isApiRoute = pathname.startsWith("/api");
  if (isStaticFile || isApiRoute) return NextResponse.next();

  const isProd = process.env.NODE_ENV === "production";

  const token = await getToken({
    req,
    // AUTH_SECRET adalah nama baru; NEXTAUTH_SECRET tetap didukung
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
    secureCookie: isProd,
    salt: isProd ? "__Secure-authjs.session-token" : "authjs.session-token",
  });

  const isAuth = !!token;
  const role = token?.role as string | undefined;
  const isAdmin = role === "ADMIN";

  // Halaman login/register tidak perlu untuk yang sudah login
  const isAuthPage =
    pathname.startsWith("/login") || pathname.startsWith("/register");
  if (isAuthPage) {
    if (isAuth) return NextResponse.redirect(new URL("/", req.url));
    return NextResponse.next();
  }

  // Halaman admin
  if (pathname.startsWith("/admin")) {
    if (!isAuth) return NextResponse.redirect(new URL("/login", req.url));
    if (!isAdmin) return NextResponse.rewrite(new URL("/403", req.url));
  }

  // Halaman toko
  if (pathname.startsWith("/toko")) {
    if (!isAuth) return NextResponse.redirect(new URL("/login", req.url));
    if (role !== "PENJUAL" && !isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Halaman pengaturan akun
  if (pathname.startsWith("/setting") && !isAuth) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

// Matcher
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
