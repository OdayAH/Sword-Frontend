import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

const BACKEND_LOGOUT_URL = `${BACKEND_BASE}/auth/logout`;

export async function POST(req: NextRequest) {
  try {
    // Get the access token from cookies to send to backend
    const accessToken = req.cookies.get("access_token")?.value;

    // Notify backend to invalidate the token
    if (BACKEND_BASE && accessToken) {
      await fetch(BACKEND_LOGOUT_URL, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }).catch(() => {});
    }

    const res = NextResponse.json({ ok: true });

    // Clear ALL auth-related cookies
    const common = {
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    };

    res.cookies.set("user_id", "", { ...common, httpOnly: true });
    res.cookies.set("access_token", "", { ...common, httpOnly: true });
    res.cookies.set("access_token_client", "", { ...common, httpOnly: false });

    return res;
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Logout failed";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
