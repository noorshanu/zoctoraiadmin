import { getAdminToken } from "./adminAuth";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8000";

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.detail || `Request failed (${res.status})`);
  }
  return data as T;
}

export const adminSignup = (payload: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  secret?: string;
}) => request<{ access: string; user: any }>("/api/admin/auth/signup", { method: "POST", body: JSON.stringify(payload) }, false);

export const adminLogin = (payload: { email: string; password: string }) =>
  request<{ access: string; user: any }>("/api/admin/auth/login", { method: "POST", body: JSON.stringify(payload) }, false);

export const adminListUsers = () => request<{ users: any[]; count: number }>("/api/admin/users");
export const adminGetUser = (userId: string) => request<{ user: any; reports: any[]; chat_history: any[] }>(`/api/admin/users/${encodeURIComponent(userId)}`);
export const adminCreateUser = (payload: any) =>
  request<{ user: any }>("/api/admin/users", { method: "POST", body: JSON.stringify(payload) });
export const adminPatchUser = (userId: string, patch: any) =>
  request<{ user: any }>(`/api/admin/users/${encodeURIComponent(userId)}`, { method: "PATCH", body: JSON.stringify(patch) });
export const adminDeleteUser = (userId: string) =>
  request<{ success: boolean }>(`/api/admin/users/${encodeURIComponent(userId)}`, { method: "DELETE" });
export const adminDeleteReport = (userId: string, docId: string) =>
  request<{ success: boolean }>(
    `/api/admin/users/${encodeURIComponent(userId)}/reports/${encodeURIComponent(docId)}`,
    { method: "DELETE" }
  );
export const adminClearChat = (userId: string) =>
  request<{ success: boolean; deleted: number }>(`/api/admin/users/${encodeURIComponent(userId)}/chat`, { method: "DELETE" });
