import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

function backendLoginUrl() {
  if (!BACKEND_BASE) throw new Error("Missing BACKEND_URL (or NEXT_PUBLIC_API_BASE_URL).");
  return `${BACKEND_BASE}/auth/login`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const res = await fetch(backendLoginUrl(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const text = await res.text();
    const contentType = res.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json") && text ? JSON.parse(text) : text;

    if (!res.ok) {
      return NextResponse.json(
        { detail: (data && data.detail) ? String(data.detail) : "Login failed" },
        { status: res.status }
      );
    }


    const accessToken = data?.access_token || data?.token;
    let userId: string | null = null;

    if (accessToken) {
      try {
        const payload = JSON.parse(Buffer.from(accessToken.split('.')[1], 'base64').toString('utf8'));
        userId = payload.user_id || payload.id || payload.sub || null;
        if (typeof userId === 'number') userId = String(userId);
      } catch {}
    }

    if (!accessToken || !userId) {
      return NextResponse.json(
        { detail: "Backend login did not return token with user id." },
        { status: 500 }
      );
    }

    const out = NextResponse.json({ ok: true });

    out.cookies.set("access_token", String(accessToken), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
    });

    // Also set a non-httpOnly version for client-side access
    out.cookies.set("access_token_client", String(accessToken), {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
    });

    out.cookies.set("user_id", String(userId), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
    });

    return out;
  } catch (e: unknown) {
    const message = typeof e === "object" && e && "message" in e ? String((e as { message?: unknown }).message) : "Login error";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
