import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const env = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const BASE = (env?.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("nomadstay_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Error");
  return data as T;
}

export type Room = {
  id: number;
  name: string;
  nameEn: string;
  description: string;
  pricePerNight: number;
  imageUrl: string;
  images: string[];
  capacity: number;
  size: number;
  amenities: string[];
  category: string;
  available: boolean;
};

export type FoodMenuItem = {
  id: number;
  name: string;
  nameEn: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  available: boolean;
};

export type Review = {
  id: number;
  guestName: string;
  country: string;
  rating: number;
  comment: string;
  roomName: string;
  stayDate: string;
  avatarUrl?: string | null;
};

export type Conversation = {
  id: number;
  title: string;
  createdAt: string;
};

export type Booking = {
  id: number;
  roomId: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: string;
  createdAt: string;
  estimatedTime?: number;
};

export type FoodOrder = {
  id: number;
  roomNumber: string;
  guestName: string;
  items: Array<{ menuItemId: number; quantity: number; name: string; price: number }>;
  totalPrice: number;
  status: string;
  estimatedTime: number;
  notes?: string | null;
  createdAt: string;
};

export function useListRooms() {
  return useQuery<Room[]>({
    queryKey: ["rooms"],
    queryFn: () => apiFetch<Room[]>("/rooms"),
  });
}

export function useGetRoom(id: number, options?: { query?: { enabled?: boolean } }) {
  return useQuery<Room>({
    queryKey: ["rooms", id],
    queryFn: () => apiFetch<Room>(`/rooms/${id}`),
    enabled: options?.query?.enabled !== false && !!id,
  });
}

export function useCreateBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { data: { roomId: number; guestName: string; guestEmail: string; guestPhone: string; checkIn: string; checkOut: string } }) =>
      apiFetch<Booking>("/bookings", { method: "POST", body: JSON.stringify(args.data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}

export function useGetFoodMenu() {
  return useQuery<FoodMenuItem[]>({
    queryKey: ["food-menu"],
    queryFn: () => apiFetch<FoodMenuItem[]>("/food/menu"),
  });
}

export function useCreateFoodOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { data: { roomNumber: string; guestName: string; notes?: string; items: Array<{ menuItemId: number; quantity: number }> } }) =>
      apiFetch<FoodOrder>("/food/orders", { method: "POST", body: JSON.stringify(args.data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["food-orders"] }),
  });
}

export function useListReviews() {
  return useQuery<Review[]>({
    queryKey: ["reviews"],
    queryFn: () => apiFetch<Review[]>("/reviews"),
  });
}

export function useCreateOpenaiConversation() {
  return useMutation({
    mutationFn: (args: { data: { title: string } }) =>
      apiFetch<Conversation>("/openai/conversations", { method: "POST", body: JSON.stringify(args.data) }),
  });
}
