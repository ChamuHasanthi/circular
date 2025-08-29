import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";

export async function GET() {
  try {
    await dbConnect();
    
    // Fetch all users but exclude password field
    const users = await User.find({}, { password: 0 });
    
    console.log('Fetched users:', users); // For debugging

    return NextResponse.json({ 
      success: true,
      users 
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ 
      success: false,
      message: "Failed to fetch users" 
    }, { 
      status: 500 
    });
  }
}