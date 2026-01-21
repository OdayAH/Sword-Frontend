import type { Address, AddressCreate, AddressUpdate } from "@/types/address";

function getStoredAccessToken(): string | null {
  try {
    // Try to get from localStorage first (if set manually)
    const stored = localStorage.getItem("access_token");
    if (stored) return stored;
  } catch {
    return null;
  }

  // Fallback: read from cookies
  try {
    const cookies = document.cookie.split("; ");
    for (const cookie of cookies) {
      const [name, value] = cookie.split("=");
      if (name === "access_token_client") {
        return decodeURIComponent(value);
      }
    }
  } catch {}

  return null;
}

function extractError(text: string): string {
  try {
    const j = JSON.parse(text);
    if (j?.detail) return String(j.detail);
  } catch {}
  return text || "Request failed";
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const accessToken = getStoredAccessToken();

  const res = await fetch(path, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(init?.headers ?? {}),
      "Content-Type": "application/json",
      ...(accessToken ? { "Authorization": `Bearer ${accessToken}` } : {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(extractError(text) || `Request failed (${res.status})`);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getAddresses(): Promise<Address[]> {
  const addresses = await apiFetch<Address[]>(
    `/api/me/addresses`,
    { method: "GET" }
  );
  return addresses;
}

export async function getAddress(addressId: number): Promise<Address> {
  const address = await apiFetch<Address>(
    `/api/me/addresses/${addressId}`,
    { method: "GET" }
  );
  return address;
}

export async function createAddress(data: AddressCreate): Promise<Address> {
  const address = await apiFetch<Address>(
    `/api/me/addresses`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  return address;
}

export async function updateAddress(
  addressId: number,
  data: AddressUpdate
): Promise<Address> {
  const address = await apiFetch<Address>(
    `/api/me/addresses/${addressId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
  return address;
}

export async function deleteAddress(addressId: number): Promise<void> {
  await apiFetch<void>(
    `/api/me/addresses/${addressId}`,
    { method: "DELETE" }
  );
}
