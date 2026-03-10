import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

function backendProfileImageUrl() {
  if (!BACKEND_BASE) throw new Error("Missing BACKEND_URL.");
  return `${BACKEND_BASE}/users/me/profile-image`;
}

function getBearerToken(req: NextRequest): string | null {
  const accessToken =
    req.cookies.get("access_token")?.value ||
    req.cookies.get("access_token_client")?.value;
  const authHeader = req.headers.get("authorization") ?? "";
  return accessToken ? `Bearer ${accessToken}` : authHeader || null;
}

export async function POST(req: NextRequest) {
  const bearerToken = getBearerToken(req);

  if (!bearerToken) {
    return NextResponse.json(
      { detail: "Missing authorization." },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();

    const res = await fetch(backendProfileImageUrl(), {
      method: "POST",
      headers: {
        authorization: bearerToken,
      },
      body: formData,
    });

    const text = await res.text();

    return new NextResponse(text, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to upload profile image";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const bearerToken = getBearerToken(req);

  if (!bearerToken) {
    return NextResponse.json(
      { detail: "Missing authorization." },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(backendProfileImageUrl(), {
      method: "DELETE",
      headers: {
        authorization: bearerToken,
      },
    });

    if (res.status === 204) {
      return new NextResponse(null, { status: 204 });
    }

    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "content-type": res.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to delete profile image";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
