// src/lib/auth.ts
import { SignJWT, jwtVerify } from "jose";


const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const expiresIn = process.env.JWT_EXPIRES_IN || "7d";


export type JWTPayload = {
sub: string; // user id
email: string;
role: "admin" | "employee";
};


export async function signJWT(payload: JWTPayload) {
return await new SignJWT(payload)
.setProtectedHeader({ alg: "HS256" })
.setIssuedAt()
.setExpirationTime(expiresIn)
.sign(secret);
}


export async function verifyJWT<T = JWTPayload>(token: string): Promise<T> {
const { payload } = await jwtVerify(token, secret);
return payload as T;
}