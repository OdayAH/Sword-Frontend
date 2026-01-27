import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

const BACKEND_LOGOUT_URL = `${BACKEND_BASE}/auth/logout`;

export async function POST(req: NextRequest) {
  try {
    // Optional: notify backend
    if (BACKEND_BASE) {
      const cookie = req.headers.get("cookie") ?? "";
      await fetch(BACKEND_LOGOUT_URL, {
        method: "POST",
        headers: { cookie },
        credentials: "include",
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
  } catch (e: any) {
    return NextResponse.json({ detail: e?.message ?? "Logout failed" }, { status: 500 });
  }
}
