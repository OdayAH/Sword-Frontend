import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

function backendAddressesUrl(addressId?: string) {
  if (!BACKEND_BASE) throw new Error("Missing BACKEND_URL (or NEXT_PUBLIC_API_BASE_URL).");
  const base = `${BACKEND_BASE}/addresses`;
  return addressId ? `${base}/${addressId}` : base;
}

async function proxyRequest(
  req: NextRequest,
  addressId?: string,
  method?: string
): Promise<NextResponse> {
  const accessToken = req.cookies.get("access_token")?.value || req.cookies.get("access_token_client")?.value;
  const authHeader = req.headers.get("authorization") ?? "";
  const bearerToken = accessToken ? `Bearer ${accessToken}` : authHeader;

  if (!bearerToken) {
    return NextResponse.json(
      { detail: "Missing authorization. Provide access_token cookie or Authorization header." },
      { status: 401 }
    );
  }

  const cookie = req.headers.get("cookie") ?? "";

  let body;
  if (method && ["POST", "PUT", "PATCH"].includes(method)) {
    body = await req.text();
  }

  const url = backendAddressesUrl(addressId);

  try {
    const res = await fetch(url, {
      method: method || req.method,
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { cookie } : {}),
        authorization: bearerToken,
      },
      ...(body ? { body } : {}),
      cache: "no-store",
    });

    const text = await res.text();

    return new NextResponse(text, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (fetchError) {
    const message = fetchError instanceof Error ? fetchError.message : String(fetchError);
    return NextResponse.json(
      { detail: `Backend request failed: ${message}` },
      { status: 502 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("access_token")?.value;

    if (!accessToken && !req.headers.get("authorization")) {
      return NextResponse.json(
        { detail: "Missing authorization. Provide access_token cookie or Authorization header." },
        { status: 401 }
      );
    }

    return await proxyRequest(req, undefined, "GET");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to fetch addresses";
    return NextResponse.json(
      { detail: message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("access_token")?.value;

    if (!accessToken && !req.headers.get("authorization")) {
      return NextResponse.json(
        { detail: "Missing authorization. Provide access_token cookie or Authorization header." },
        { status: 401 }
      );
    }

    return await proxyRequest(req, undefined, "POST");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to create address";
    return NextResponse.json(
      { detail: message },
      { status: 500 }
    );
  }
}
