import { NextResponse } from "next/server";
import { consumeResetToken } from "@/lib/password-reset-db";
import { findUserByEmail } from "@/lib/users-db";
import { hashPassword } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      token?: string;
      password?: string;
    };

    const token = body.token?.trim();
    const password = body.password;

    if (!token || !password) {
      return NextResponse.json(
        { error: "Token and new password are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const result = await consumeResetToken(token);

    if (!result.valid || !result.email) {
      return NextResponse.json(
        { error: "Invalid or expired reset token." },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(result.email);
    if (!user) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      );
    }

    const col = await getCollection("users");
    await col.updateOne(
      { id: user.id },
      { $set: { passwordHash: hashPassword(password) } }
    );

    return NextResponse.json({
      success: true,
      message: "Password has been reset successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not reset password. Please try again." },
      { status: 500 }
    );
  }
}
