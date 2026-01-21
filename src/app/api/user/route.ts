import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

function backendUserUrl() {
  if (!BACKEND_BASE) throw new Error("Missing BACKEND_URL (or NEXT_PUBLIC_API_BASE_URL).");
  return `${BACKEND_BASE}/users/me`;
}

async function proxy(req: NextRequest, init: RequestInit) {
  // Get the bearer token from cookies or headers
  const accessToken = req.cookies.get("access_token")?.value || req.cookies.get("access_token_client")?.value;
  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = accessToken ? `Bearer ${accessToken}` : authHeader;

  console.log("User API - Token check:", {
    hasAccessToken: !!req.cookies.get("access_token")?.value,
    hasAccessTokenClient: !!req.cookies.get("access_token_client")?.value,
    hasBearerToken: !!bearerToken,
    backendUrl: backendUserUrl(),
  });

  if (!bearerToken) {
    return NextResponse.json(
      {
        detail: "Missing authorization. Provide access_token cookie or Authorization header.",
      },
      { status: 401 }
    );
  }

  // Forward cookies + auth header to backend
  const cookie = req.headers.get("cookie") ?? "";

  try {
    const res = await fetch(backendUserUrl(), {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        ...(cookie ? { cookie } : {}),
        authorization: bearerToken,
      },
      cache: "no-store",
    });

    const text = await res.text();
    console.log("Backend response:", { status: res.status, textLength: text.length });
    
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (fetchErr) {
    console.error("Fetch error:", fetchErr);
    throw fetchErr;
  }
}

export async function GET(req: NextRequest) {
  try {
    return await proxy(req, { method: "GET" });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to fetch user";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
   
    if (body && typeof body === "object" && "email" in body) {
      delete (body as Record<string, unknown>).email;
    }

    return await proxy(req, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to update user";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
export async function PUT(req: NextRequest) {
  // Optional: keep PUT too if your backend expects it sometimes
  try {
    const body = await req.json().catch(() => ({}));
    if (body && typeof body === "object" && "email" in body) {
      delete (body as Record<string, unknown>).email;
    }

    return await proxy(req, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to update user";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
