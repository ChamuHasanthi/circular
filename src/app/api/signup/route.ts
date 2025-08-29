import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import bcrypt from "bcryptjs";
import { signJWT } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await dbConnect();
    
    const { name, email, password, role } = await req.json();
    console.log('Received signup data:', { name, email, role }); // Log received data

    if (!name || !email || !password) {
      return NextResponse.json({ 
        message: "Missing required fields" 
      }, { 
        status: 400 
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ 
        message: "Email already registered" 
      }, { 
        status: 400 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'employee'
    });
    console.log('Created user:', { 
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role 
    }); // Log created user

    const token = await signJWT({
      sub: String(user._id),
      email: user.email,
      role: user.role
    });

    const response = NextResponse.json({ 
      success: true,
      message: "Signup successful", 
      role: user.role 
    }, {
      status: 200
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });

    return response;

  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json({ 
      message: "Server error" 
    }, { 
      status: 500 
    });
  }
}