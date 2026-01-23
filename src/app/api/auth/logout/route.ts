import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

const BACKEND_LOGOUT_URL = `${BACKEND_BASE}/auth/logout`;

export async function POST(req: NextRequest) {
  try {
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
     const baseCookieOptions = {
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    };

    // Clear ALL auth-related cookies
    res.cookies.set("user_id", "", {
      ...baseCookieOptions,
      httpOnly: true,
    });

    res.cookies.set("access_token", "", {
      ...baseCookieOptions,
      httpOnly: true,
    });

    res.cookies.set("access_token_client", "", {
      ...baseCookieOptions,
      httpOnly: false,
    });

    return res;
  } catch (e: any) {
    return NextResponse.json({ detail: e?.message ?? "Logout failed" }, { status: 500 });
  }
}
