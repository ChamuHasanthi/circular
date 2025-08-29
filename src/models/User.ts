// src/models/User.ts
import mongoose from "mongoose";


export type UserRole = "admin" | "employee";


export interface IUser {
email: string;
name: string;
password: string; // hashed
role: UserRole;
createdAt?: Date;
updatedAt?: Date;
}


const userSchema = new mongoose.Schema<IUser>({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["admin", "employee"],
    default: "employee"
  }
}, {
  timestamps: true
});


export const User = mongoose.models.User || mongoose.model<IUser>("User", userSchema);