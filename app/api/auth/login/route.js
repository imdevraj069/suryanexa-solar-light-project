import { NextResponse } from "next/server";
import {
  COOKIE_NAME,
  createSessionToken,
  verifyCredentials,
} from "../../../../lib/auth";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!verifyCredentials(email, password)) {
      return NextResponse.json(
        { success: false, message: "Invalid admin credentials" },
        { status: 401 }
      );
    }

    const token = createSessionToken(email.trim());
    const response = NextResponse.json({
      success: true,
      isAdmin: true,
      email: email.trim(),
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}
