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
  const finalMethod = method || req.method;
  if (["POST", "PUT", "PATCH"].includes(finalMethod)) {
    body = await req.text();
  }

  const url = backendAddressUrl(addressId);

  try {
    const res = await fetch(url, {
      method: finalMethod,
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { "Content-Type": "application/json"  } : {}),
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
    return await proxyRequest(req, (await params).id, "GET");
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
    return await proxyRequest(req, (await params).id, "PUT");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to update address";
    return NextResponse.json(
      { detail: message },
      { status: 500 }
    );
  }
}


export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    return await proxyRequest(req, (await params).id, "PATCH");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to update address";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}


export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    return await proxyRequest(req, (await params).id, "DELETE");
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to delete address";
    return NextResponse.json(
      { detail: message },
      { status: 500 }
    );
  }
}
