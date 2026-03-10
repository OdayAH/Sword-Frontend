import type { UpdateUserPatch, User } from "@/types/user";

// Profile image validation constants (matching backend restrictions)
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

export function validateProfileImage(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `Unsupported file type '${file.type}'. Allowed: JPEG, PNG, WebP.`;
  }

  const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
    return `Invalid file extension '${ext}'. Allowed: .jpg, .jpeg, .png, .webp.`;
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return "File size exceeds the 2 MB limit.";
  }

  return null;
}

function normalizeUser(u: User): User {
  if (!u.date_of_birth && typeof (u as { dob?: unknown }).dob === "string") {
    return { ...u, date_of_birth: (u as { dob?: string }).dob };
  }
  return u;
}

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

export async function getMe(): Promise<User> {
  const user = await apiFetch<User>("/api/me", { method: "GET" });
  return normalizeUser(user);
}

export async function updateMe(patch: UpdateUserPatch): Promise<User> {
  const user = await apiFetch<User>("/api/me", {
    method: "PUT",
    body: JSON.stringify(patch),
  });
  return normalizeUser(user);
}

export async function uploadProfileImage(file: File): Promise<User> {
  const validationError = validateProfileImage(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const accessToken = getStoredAccessToken();
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("/api/me/profile-image", {
    method: "POST",
    credentials: "include",
    headers: {
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(extractError(text) || `Upload failed (${res.status})`);
  }

  const user = (await res.json()) as User;
  return normalizeUser(user);
}

export async function deleteProfileImage(): Promise<void> {
  const accessToken = getStoredAccessToken();

  const res = await fetch("/api/me/profile-image", {
    method: "DELETE",
    credentials: "include",
    headers: {
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
  });

  if (!res.ok && res.status !== 204) {
    const text = await res.text().catch(() => "");
    throw new Error(extractError(text) || `Delete failed (${res.status})`);
  }
}
