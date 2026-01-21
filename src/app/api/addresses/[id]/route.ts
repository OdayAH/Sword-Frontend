import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

function backendAddressUrl(addressId: string) {
  if (!BACKEND_BASE) throw new Error("Missing BACKEND_URL (or NEXT_PUBLIC_API_BASE_URL).");
  return `${BACKEND_BASE}/addresses/${addressId}`;
}

async function proxyRequest(
  req: NextRequest,
  addressId: string,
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

  const url = backendAddressUrl(addressId);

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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const accessToken = req.cookies.get("access_token")?.value;

    if (!accessToken && !req.headers.get("authorization")) {
      return NextResponse.json(
        { detail: "Missing authorization. Provide access_token cookie or Authorization header." },
        { status: 401 }
      );
    }

    const { id } = await params;
    return await proxyRequest(req, id, "GET");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to fetch address";
    return NextResponse.json(
      { detail: message },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const accessToken = req.cookies.get("access_token")?.value;

    if (!accessToken && !req.headers.get("authorization")) {
      return NextResponse.json(
        { detail: "Missing authorization. Provide access_token cookie or Authorization header." },
        { status: 401 }
      );
    }

    const { id } = await params;
    return await proxyRequest(req, id, "PUT");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to update address";
    return NextResponse.json(
      { detail: message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const accessToken = req.cookies.get("access_token")?.value;

    if (!accessToken && !req.headers.get("authorization")) {
      return NextResponse.json(
        { detail: "Missing authorization. Provide access_token cookie or Authorization header." },
        { status: 401 }
      );
    }

    const { id } = await params;
    return await proxyRequest(req, id, "DELETE");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to delete address";
    return NextResponse.json(
      { detail: message },
      { status: 500 }
    );
  }
}
