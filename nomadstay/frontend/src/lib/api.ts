import { API_BASE } from "@/lib/config";

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("nomadstay_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Алдаа гарлаа");
  return data as T;
}

export const api = {
  register: (body: { name: string; email: string; password: string }) =>
    apiFetch<{ token: string; user: { id: number; name: string; email: string; role: "admin" | "barmen" | "user" } }>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    apiFetch<{ token: string; user: { id: number; name: string; email: string; role: "admin" | "barmen" | "user" } }>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  me: () => apiFetch<{ id: number; name: string; email: string; role: string; createdAt: string }>("/auth/me"),
  myBookings: () => apiFetch<unknown[]>("/user/bookings"),
  myOrders: () => apiFetch<unknown[]>("/user/orders"),
  updateProfile: (body: Record<string, string>) => apiFetch("/user/profile", { method: "PUT", body: JSON.stringify(body) }),
  adminStats: () => apiFetch<{ users: number; rooms: number; bookings: number; orders: number; recentBookings: unknown[]; recentOrders: unknown[] }>("/admin/stats"),
  adminUsers: (params?: Record<string, string>) => { const q = params ? "?" + new URLSearchParams(params).toString() : ""; return apiFetch<{ data: unknown[]; total: number; page: number; pages: number }>(`/admin/users${q}`); },
  adminCreateUser: (body: Record<string, unknown>) => apiFetch("/admin/users", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateUser: (id: number, body: Record<string, unknown>) => apiFetch(`/admin/users/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  adminDeleteUser: (id: number) => apiFetch(`/admin/users/${id}`, { method: "DELETE" }),
  adminRooms: (params?: Record<string, string>) => { const q = params ? "?" + new URLSearchParams(params).toString() : ""; return apiFetch<{ data: unknown[]; total: number; page: number; pages: number }>(`/admin/rooms${q}`); },
  adminCreateRoom: (body: Record<string, unknown>) => apiFetch("/admin/rooms", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateRoom: (id: number, body: Record<string, unknown>) => apiFetch(`/admin/rooms/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  adminDeleteRoom: (id: number) => apiFetch(`/admin/rooms/${id}`, { method: "DELETE" }),
  adminBookings: (params?: Record<string, string>) => { const q = params ? "?" + new URLSearchParams(params).toString() : ""; return apiFetch<{ data: unknown[]; total: number; page: number; pages: number }>(`/admin/bookings${q}`); },
  adminUpdateBooking: (id: number, body: Record<string, unknown>) => apiFetch(`/admin/bookings/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  adminDeleteBooking: (id: number) => apiFetch(`/admin/bookings/${id}`, { method: "DELETE" }),
  adminFood: (params?: Record<string, string>) => { const q = params ? "?" + new URLSearchParams(params).toString() : ""; return apiFetch<{ data: unknown[]; total: number; page: number; pages: number }>(`/admin/food${q}`); },
  adminCreateFood: (body: Record<string, unknown>) => apiFetch("/admin/food", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateFood: (id: number, body: Record<string, unknown>) => apiFetch(`/admin/food/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  adminDeleteFood: (id: number) => apiFetch(`/admin/food/${id}`, { method: "DELETE" }),
  adminReviews: (params?: Record<string, string>) => { const q = params ? "?" + new URLSearchParams(params).toString() : ""; return apiFetch<{ data: unknown[]; total: number; page: number; pages: number }>(`/admin/reviews${q}`); },
  adminDeleteReview: (id: number) => apiFetch(`/admin/reviews/${id}`, { method: "DELETE" }),
  submitReview: (body: { guestName: string; country: string; rating: number; comment: string; roomName: string; stayDate: string }) =>
    apiFetch("/reviews", { method: "POST", body: JSON.stringify(body) }),
  barmenStats: () =>
    apiFetch<{ totalBookings: number; activeBookings: number; totalFoodOrders: number; todayFoodOrders: number }>("/barmen/stats"),
  barmenBookings: () =>
    apiFetch<Record<string, unknown>[]>("/barmen/bookings"),
  barmenFoodOrders: () =>
    apiFetch<Record<string, unknown>[]>("/barmen/food-orders"),
  barmenUpdateFoodOrder: (id: number, status: string) =>
    apiFetch(`/barmen/food-orders/${id}`, { method: "PUT", body: JSON.stringify({ status }) }),
  barmenUpdateBooking: (id: number, status: string) =>
    apiFetch(`/barmen/bookings/${id}`, { method: "PUT", body: JSON.stringify({ status }) }),
  getChatMessages: () =>
    apiFetch<{ id: number; senderRole: string; senderName: string; content: string; createdAt: string }[]>("/chat/messages"),
  sendChatMessage: (body: { senderRole: string; senderName: string; content: string }) =>
    apiFetch("/chat/messages", { method: "POST", body: JSON.stringify(body) }),
  adminUserDetails: (id: number) =>
  apiFetch<{ user: Record<string, unknown>; bookings: Record<string, unknown>[]; foodOrders: Record<string, unknown>[] }>(`/admin/users/${id}/details`),
};
