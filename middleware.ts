// middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";


const PUBLIC_PATHS = [
    "/",
    "/login",
    "/signup",
    "/api/signup",
    "/api/login"
];


async function verify(token: string) {
const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
const { payload } = await jwtVerify(token, secret);
return payload as any; // { sub, email, role }
}


export async function middleware(req: NextRequest) {
const { pathname } = req.nextUrl;
const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));
const token = req.cookies.get("token")?.value;


if (isPublic) return NextResponse.next();


// Protect /dashboard/**
if (pathname.startsWith("/dashboard")) {
if (!token) {
const url = new URL("/auth/login", req.url);
url.searchParams.set("redirect", pathname);
return NextResponse.redirect(url);
}
try {
const payload = await verify(token);
// If accessing root /dashboard, reroute to role dashboard
if (pathname === "/dashboard") {
const rolePath = payload.role === "admin" ? "/dashboard/admin" : "/dashboard/employee";
return NextResponse.redirect(new URL(rolePath, req.url));
}
// Optional: prevent cross-role access
if (pathname.startsWith("/dashboard/admin") && payload.role !== "admin") {
return NextResponse.redirect(new URL("/dashboard/employee", req.url));
}
if (pathname.startsWith("/dashboard/employee") && payload.role !== "employee") {
return NextResponse.redirect(new URL("/dashboard/admin", req.url));
}
return NextResponse.next();
} catch {
const url = new URL("/auth/login", req.url);
url.searchParams.set("redirect", pathname);
return NextResponse.redirect(url);
}
}


return NextResponse.next();
}


export const config = {
  matcher: [
    '/dashboard/:path*',
    '/auth/:path*',
    '/((?!_next|api/auth|favicon.ico|assets|public).*)'
  ]
};