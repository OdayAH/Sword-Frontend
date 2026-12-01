import type { Service } from "@/types/service";

function extractError(text: string): string {
  try {
    const j = JSON.parse(text);
    if (j?.detail) {
      if (Array.isArray(j.detail)) {
        return j.detail.map((err: { msg: string }) => err.msg).join("; ");
      }
      return j.detail;
    }
  } catch {}

  return text || "Request failed";
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.headers ?? {}),
      "Content-Type": "application/json",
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
  return apiFetch<Service[]>("/api/services", { method: "GET" });
}

export async function getServiceById(id: number): Promise<Service> {
  return apiFetch<Service>(`/api/services/${id}`, { method: "GET" });
}

export async function createService(
  service: Omit<Service, "id" | "provider">
): Promise<Service> {
  return apiFetch<Service>("/api/services", {
    method: "POST",
    body: JSON.stringify(service),
  });
}

export async function updateService(id: number, updates: Partial<Service>): Promise<Service> {
  return apiFetch<Service>(`/api/services/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

export async function deleteService(id: number): Promise<void> {
  return apiFetch<void>(`/api/services/${id}`, { method: "DELETE" });
}
