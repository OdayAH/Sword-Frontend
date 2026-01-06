import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

function backendUserUrl(userId: string) {
  if (!BACKEND_BASE) throw new Error("Missing BACKEND_URL (or NEXT_PUBLIC_API_BASE_URL).");
  return `${BACKEND_BASE}/users/${userId}`;
}

function base64UrlToString(input: string): string {
  const pad = "=".repeat((4 - (input.length % 4)) % 4);
  const base64 = (input + pad).replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(base64, "base64").toString("utf8");
}

function tryGetUserIdFromJwt(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length < 2) return null;

  try {
    const payloadJson = base64UrlToString(parts[1]);
    const payload = JSON.parse(payloadJson) as Record<string, any>;

    const candidate = payload.user_id ?? payload.id ?? payload.uid ?? payload.sub;
    if (candidate == null) return null;

    if (typeof candidate === "number") return String(candidate);

    if (typeof candidate === "string") {
      if (/^\d+$/.test(candidate)) return candidate;
      const match = candidate.match(/(\d+)/);
      if (match?.[1]) return match[1];
      return null;
    }

    return null;
  } catch {
    return null;
  }
}

function getUserId(req: NextRequest): string | null {
  const fromCookie = req.cookies.get("user_id")?.value;
  if (fromCookie) return fromCookie;

  const fromQuery = req.nextUrl.searchParams.get("user_id");
  if (fromQuery) return fromQuery;

  const fromHeader = req.headers.get("x-user-id");
  if (fromHeader) return fromHeader;

  const accessToken = req.cookies.get("access_token")?.value;
  const fromJwt = tryGetUserIdFromJwt(accessToken);
  if (fromJwt) return fromJwt;

  return null;
}

async function proxy(req: NextRequest, init: RequestInit) {
  const userId = getUserId(req);

  if (!userId) {
    return NextResponse.json(
      {
        detail:
          "Missing user_id. Provide cookie 'user_id', header 'x-user-id', ?user_id=..., or ensure access_token contains an id/sub claim.",
      },
      { status: 400 }
    );
  }

  // Forward cookies + auth header to backend
  const cookie = req.headers.get("cookie") ?? "";
  const authHeader = req.headers.get("authorization") ?? "";

  const res = await fetch(backendUserUrl(userId), {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      ...(cookie ? { cookie } : {}),
      ...(authHeader ? { authorization: authHeader } : {}),
    },
    cache: "no-store",
  });

  const text = await res.text();
  return new NextResponse(text, {
    status: res.status,
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function GET(req: NextRequest) {
  try {
    return await proxy(req, { method: "GET" });
  } catch (e: any) {
    return NextResponse.json({ detail: e?.message ?? "Failed to fetch user" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    // Prevent email change (optional)
    if (body && typeof body === "object" && "email" in body) {
      delete (body as any).email;
    }

    return await proxy(req, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e: any) {
    return NextResponse.json({ detail: e?.message ?? "Failed to update user" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  // Optional: keep PUT too if your backend expects it sometimes
  try {
    const body = await req.json().catch(() => ({}));
    if (body && typeof body === "object" && "email" in body) {
      delete (body as any).email;
    }

    return await proxy(req, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e: any) {
    return NextResponse.json({ detail: e?.message ?? "Failed to update user" }, { status: 500 });
  }
}
