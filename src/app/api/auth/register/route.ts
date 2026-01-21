import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

const BACKEND_REGISTER_URL = `${BACKEND_BASE}/users`;

export async function POST(req: NextRequest) {
  if (!BACKEND_BASE) {
    return NextResponse.json({ detail: "Missing BACKEND_URL" }, { status: 500 });
  }

  try {
    const body = await req.json();
    console.log("🔍 Register API - Received payload:", JSON.stringify(body, null, 2));
    console.log("🔍 Register API - role_id value:", body.role_id, "type:", typeof body.role_id);

    const backendRes = await fetch(BACKEND_REGISTER_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const text = await backendRes.text();
    console.log("🔍 Backend response status:", backendRes.status);
    console.log("🔍 Backend response:", text.substring(0, 300));

    if (!backendRes.ok) {
      return new NextResponse(text, {
        status: backendRes.status,
        headers: { "content-type": backendRes.headers.get("content-type") ?? "application/json" },
      });
    }

    let data: Record<string, unknown> = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = {};
    }

    const res = new NextResponse(text, {
      status: 200,
      headers: { "content-type": backendRes.headers.get("content-type") ?? "application/json" },
    });

    if (data?.id != null) {
      res.cookies.set("user_id", String(data.id), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      });
    }

    const accessToken = data?.token || data?.access_token;
    if (accessToken) {
      res.cookies.set("access_token", String(accessToken), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      });

      res.cookies.set("access_token_client", String(accessToken), {
        httpOnly: false,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      });
    }

    return res;
  } catch (e: unknown) {
    const message =
      e instanceof Error ? e.message : typeof e === "object" && e && "message" in e ? String((e as { message?: unknown }).message) : "Register failed";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
