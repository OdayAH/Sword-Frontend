import type { Service } from "@/types/service";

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
    if (j?.detail) {
      // Handle array of errors from Pydantic validation
      if (Array.isArray(j.detail)) {
        return j.detail.map((err: any) => err.msg).join("; ");
      }
      return j.detail;
    }
  } catch {}
  
  if (text.includes("<!DOCTYPE") || text.includes("<html")) {
    return "Backend API is not responding properly. Make sure your FastAPI server is running on http://localhost:8000";
  }
  
  return text || "Request failed";
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const accessToken = getStoredAccessToken();
  
  // Use absolute URL to backend
  const baseUrl = "http://localhost:8000";
  const url = path.startsWith("http") ? path : `${baseUrl}${path}`;

  const res = await fetch(url, {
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
    const errorMessage = extractError(text) || `Request failed (${res.status})`;
    console.error("API Error:", errorMessage);
    throw new Error(errorMessage);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getAllServices(): Promise<Service[]> {
  return apiFetch<Service[]>("/services", { method: "GET" });
}

export async function getServiceById(id: number): Promise<Service> {
  return apiFetch<Service>(`/services/${id}`, { method: "GET" });
}

export async function createService(service: Omit<Service, "id" | "provider">): Promise<Service> {
  return apiFetch<Service>("/services", {
    method: "POST",
    body: JSON.stringify(service),
  });
}

export async function updateService(id: number, updates: Partial<Service>): Promise<Service> {
  return apiFetch<Service>(`/services/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

export async function deleteService(id: number): Promise<void> {
  return apiFetch<void>(`/services/${id}`, { method: "DELETE" });
}
