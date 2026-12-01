import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidateTag } from "next/cache";

const BACKEND_BASE =
  process.env.BACKEND_URL?.replace(/\/+$/, "") ||
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "";

function requireBackendBase() {
  if (!BACKEND_BASE) {
    throw new Error("Missing BACKEND_URL (or NEXT_PUBLIC_API_BASE_URL).");
  }
  return BACKEND_BASE;
}

async function bearerFromCookiesOrHeader(req: NextRequest): Promise<string | null> {
  const cookieStore = await cookies();

  const token =
    cookieStore.get("access_token")?.value ||
    cookieStore.get("access_token_client")?.value;

  if (token) return `Bearer ${token}`;

  const auth = req.headers.get("authorization");
  return auth || null;
}

const REQUESTS_TAG = "requests:list";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const bearer = await bearerFromCookiesOrHeader(req);
    if (!bearer) {
      return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
    }

    const body = await req.text();

    const backendRes = await fetch(`${requireBackendBase()}/requests/${id}/status`, {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        authorization: bearer,
      },
      body,
      cache: "no-store",
    });

    const text = await backendRes.text();

    const out = new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "content-type": backendRes.headers.get("content-type") ?? "application/json",
      },
    });

    if (backendRes.ok) {
      revalidateTag(REQUESTS_TAG, { expire: 0 });
    }

    return out;
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to update request status";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
