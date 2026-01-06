import type { UpdateUserPatch, User } from "@/types/user";

function normalizeUser(u: User): User {
  if (!u.date_of_birth && typeof (u as { dob?: unknown }).dob === "string") {
    return { ...u, date_of_birth: (u as { dob?: string }).dob };
  }
  return u;
}

function getStoredUserId(): string | null {
  try {
    return localStorage.getItem("user_id");
  } catch {
    return null;
  }
}

function extractError(text: string): string {
  try {
    const j = JSON.parse(text);
    if (j?.detail) return String(j.detail);
  } catch {}
  return text || "Request failed";
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const userId = getStoredUserId();

  const res = await fetch(path, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      ...(init?.headers ?? {}),
      "Content-Type": "application/json",
      ...(userId ? { "x-user-id": userId } : {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(extractError(text) || `Request failed (${res.status})`);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getMe(): Promise<User> {
  const user = await apiFetch<User>("/api/user", { method: "GET" });
  return normalizeUser(user);
}

export async function updateMe(patch: UpdateUserPatch): Promise<User> {
  const user = await apiFetch<User>("/api/user", {
    method: "PUT",
    body: JSON.stringify(patch),
  });
  return normalizeUser(user);
}
