import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidateTag } from "next/cache";

export const runtime = "nodejs";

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

function providerTag(providerId: number) {
  return `services:provider:${providerId}`;
}

const PUBLIC_TAG = "services:public";

async function backendGetMe(bearer: string) {
  const res = await fetch(`${requireBackendBase()}/users/me`, {
    headers: { authorization: bearer },
    cache: "no-store",
  });

  if (!res.ok) return null;
  return res.json();
}

async function proxy(req: NextRequest, serviceId: string, method: string) {
  const bearer = await bearerFromCookiesOrHeader(req);
  if (!bearer) {
    return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
  }

  const body = ["PUT", "PATCH"].includes(method) ? await req.text() : undefined;

  const backendRes = await fetch(`${requireBackendBase()}/services/${serviceId}`, {
    method,
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      authorization: bearer,
    },
    ...(body ? { body } : {}),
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
    const me = await backendGetMe(bearer);
    if (me?.id) revalidateTag(providerTag(Number(me.id)));
    revalidateTag(PUBLIC_TAG);
  }

  return out;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const bearer = await bearerFromCookiesOrHeader(req);

  const backendRes = await fetch(`${requireBackendBase()}/services/${params.id}`, {
    headers: bearer ? { authorization: bearer } : undefined,
    cache: "no-store",
  });

  const text = await backendRes.text();
  return new NextResponse(text, {
    status: backendRes.status,
    headers: { "content-type": backendRes.headers.get("content-type") ?? "application/json" },
  });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  return proxy(req, params.id, "PUT");
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  return proxy(req, params.id, "PATCH");
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  return proxy(req, params.id, "DELETE");
}
