import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { unstable_cache, revalidateTag } from "next/cache";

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

async function backendGetAllServices(bearer?: string) {
  const res = await fetch(`${requireBackendBase()}/services`, {
    headers: bearer ? { authorization: bearer } : undefined,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Failed to fetch services (${res.status})`);
  }

  return res.json();
}

const getPublicActiveServicesCached = unstable_cache(
  async () => {
    const all = await backendGetAllServices();
    if (!Array.isArray(all)) return [];
    return all.filter((s: any) => s?.status === true || s?.status === "active");
  },
  ["services", "public", "active"],
  { revalidate: 60, tags: [PUBLIC_TAG] }
);

function getProviderServicesCached(providerId: number, bearer: string) {
  return unstable_cache(
    async () => {
      const all = await backendGetAllServices(bearer);
      if (!Array.isArray(all)) return [];
      return all.filter((s: any) => Number(s?.provider_id) === providerId);
    },
    ["services", "provider", String(providerId)],
    { revalidate: 60, tags: [providerTag(providerId)] }
  )();
}

export async function GET(req: NextRequest) {
  try {
    const bearer = await bearerFromCookiesOrHeader(req);

    if (!bearer) {
      const publicServices = await getPublicActiveServicesCached();
      return NextResponse.json(publicServices, { status: 200 });
    }

    const me = await backendGetMe(bearer);

    const isProvider =
      me?.role_id === 2 || String(me?.role?.name || "").toLowerCase() === "provider";

    if (isProvider && me?.id) {
      const providerId = Number(me.id);
      const providerServices = await getProviderServicesCached(providerId, bearer);
      return NextResponse.json(providerServices, { status: 200 });
    }

    const publicServices = await getPublicActiveServicesCached();
    return NextResponse.json(publicServices, { status: 200 });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to load services";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const bearer = await bearerFromCookiesOrHeader(req);
    if (!bearer) {
      return NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
    }

    const body = await req.text();

    const backendRes = await fetch(`${requireBackendBase()}/services`, {
      method: "POST",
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
      const me = await backendGetMe(bearer);
      if (me?.id) revalidateTag(providerTag(Number(me.id)));
      revalidateTag(PUBLIC_TAG);
    }

    return out;
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Failed to create service";
    return NextResponse.json({ detail: message }, { status: 500 });
  }
}
