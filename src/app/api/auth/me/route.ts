// src/app/api/auth/me/route.ts
import { NextResponse } from "next/server";
import { verifyJWT } from "@/lib/auth";


export async function GET(req: Request) {
const token = (await (req as any).cookies?.get?.("token")?.value) || "";
if (!token) return NextResponse.json({ user: null }, { status: 200 });
try {
const payload = await verifyJWT(token);
return NextResponse.json({ user: payload }, { status: 200 });
} catch {
return NextResponse.json({ user: null }, { status: 200 });
}
}