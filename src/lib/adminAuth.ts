export const ADMIN_ACCESS_KEY = "admin_access_token";
export const ADMIN_USER_KEY = "admin_user";

export type AdminUser = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
};

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_ACCESS_KEY);
}

export function getAdminUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ADMIN_USER_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
}

export function setAdminSession(token: string, user: AdminUser) {
  localStorage.setItem(ADMIN_ACCESS_KEY, token);
  localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
}

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_ACCESS_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}

export function isAdminLoggedIn(): boolean {
  return Boolean(getAdminToken());
}
