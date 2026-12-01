import type { ServiceRequest, RequestStatusUpdate } from "@/types/request";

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

export async function getAllRequests(): Promise<ServiceRequest[]> {
  return apiFetch<ServiceRequest[]>("/api/requests", { method: "GET" });
}

export async function getRequestById(id: number): Promise<ServiceRequest> {
  return apiFetch<ServiceRequest>(`/api/requests/${id}`, { method: "GET" });
}

export async function createRequest(serviceId: number): Promise<ServiceRequest> {
  return apiFetch<ServiceRequest>("/api/requests", {
    method: "POST",
    body: JSON.stringify({ service_id: serviceId }),
  });
}

export async function updateRequestStatus(
  id: number,
  status: RequestStatusUpdate["status"]
): Promise<ServiceRequest> {
  return apiFetch<ServiceRequest>(`/api/requests/${id}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export async function cancelRequest(id: number): Promise<void> {
  return apiFetch<void>(`/api/requests/${id}`, { method: "DELETE" });
}
