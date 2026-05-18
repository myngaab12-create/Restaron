import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Hotel, UtensilsCrossed, CalendarDays, LogOut,
  ChevronDown, ChevronUp, RefreshCw, BedDouble, Clock
} from "lucide-react";

const statusColors: Record<string, string> = {
  confirmed: "bg-green-100 text-green-800", pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800", completed: "bg-blue-100 text-blue-800",
  received: "bg-orange-100 text-orange-800", preparing: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
};
const statusLabels: Record<string, string> = {
  confirmed: "Баталгаажсан", pending: "Хүлээгдэж буй", cancelled: "Цуцалсан",
  completed: "Дууссан", received: "Хүлээн авсан", preparing: "Бэлтгэж байна", delivered: "Хүргэгдсэн",
};

type Tab = "bookings" | "food";
interface FoodOrder {
  id: number; guestName: string; roomNumber: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  totalPrice: string; status: string; notes?: string; createdAt: string;
}
interface Booking {
  id: number; guestName: string; guestPhone: string; checkIn: string;
  checkOut: string; totalPrice: string; status: string;
  roomName: string; roomCategory: string; foodOrders: FoodOrder[];
}

export default function Barmen() {
  const { user, logout, isLoggedIn } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [foodOrders, setFoodOrders] = useState<FoodOrder[]>([]);
  const [stats, setStats] = useState<{ totalBookings: number; activeBookings: number; totalFoodOrders: number; todayFoodOrders: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedBooking, setExpandedBooking] = useState<number | null>(null);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/"); return; }
    if (!user || (user.role !== "barmen" && user.role !== "admin")) { navigate("/dashboard"); return; }
    fetchAll();
  }, [isLoggedIn, user]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [s, b, f] = await Promise.all([
        api.barmenStats(), api.barmenBookings(), api.barmenFoodOrders(),
      ]);
      setStats(s as any); setBookings(b as any); setFoodOrders(f as any);
    } catch {
      toast({ title: "Алдаа", description: "Мэдээлэл татаж чадсангүй", variant: "destructive" });
    } finally { setLoading(false); }
  };

  const updateFoodStatus = async (id: number, status: string) => {
    try {
      await api.barmenUpdateFoodOrder(id, status);
      setFoodOrders((prev) => prev.map((o) => o.id === id ? { ...o, status } : o));
    } catch { toast({ title: "Алдаа", variant: "destructive" }); }
  };

  const updateBookingStatus = async (id: number, status: string) => {
    try {
      await api.barmenUpdateBooking(id, status);
      setBookings((prev) => prev.map((b) => b.id === id ? { ...b, status } : b));
    } catch { toast({ title: "Алдаа", variant: "destructive" }); }
  };

  const nights = (checkIn: string, checkOut: string) => {
    const d = Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000);
    return d > 0 ? d : 1;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-background sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Hotel className="w-5 h-5 text-primary" />
            <span className="font-serif text-lg tracking-wider uppercase">Nomadstay</span>
            <span className="text-xs text-muted-foreground border border-border px-2 py-0.5 ml-1">Barmen</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">{user?.name}</span>
            <Button variant="ghost" size="sm" onClick={fetchAll} disabled={loading} className="gap-1.5 text-xs">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Шинэчлэх
            </Button>
            <Button variant="ghost" size="sm" onClick={() => { logout(); navigate("/"); }} className="gap-1.5 text-xs text-muted-foreground">
              <LogOut className="w-3.5 h-3.5" /> Гарах
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 space-y-6">
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Нийт захиалга", value: stats.totalBookings, icon: CalendarDays, color: "text-blue-600" },
              { label: "Идэвхтэй захиалга", value: stats.activeBookings, icon: BedDouble, color: "text-green-600" },
              { label: "Нийт хоол", value: stats.totalFoodOrders, icon: UtensilsCrossed, color: "text-orange-600" },
              { label: "Өнөөдрийн хоол", value: stats.todayFoodOrders, icon: Clock, color: "text-purple-600" },
            ].map((s) => (
              <div key={s.label} className="border border-border bg-card p-4">
                <div className={`mb-2 ${s.color}`}><s.icon className="w-5 h-5" /></div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="flex border-b border-border">
          {([
            { id: "bookings" as Tab, label: "Өрөөний захиалгууд", icon: CalendarDays },
            { id: "food" as Tab, label: "Хоолны захиалгууд", icon: UtensilsCrossed },
          ]).map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm border-b-2 transition-colors ${tab === t.id ? "border-primary text-foreground font-medium" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              <t.icon className="w-4 h-4" />{t.label}
            </button>
          ))}
        </div>

        {tab === "bookings" && (
          <div className="space-y-3">
            {loading && <p className="text-center py-8 text-muted-foreground">Ачаалж байна...</p>}
            {!loading && bookings.length === 0 && <p className="text-center py-12 text-muted-foreground">Захиалга байхгүй</p>}
            {bookings.map((b) => (
              <div key={b.id} className="border border-border bg-card overflow-hidden">
                <div className="flex items-center gap-4 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium">{b.guestName}</span>
                      <span className="text-xs text-muted-foreground">{b.guestPhone}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-3 flex-wrap">
                      <span className="flex items-center gap-1"><BedDouble className="w-3 h-3" />{b.roomName || "Өрөө"} · {nights(b.checkIn, b.checkOut)} шөнө</span>
                      <span>{new Date(b.checkIn).toLocaleDateString("mn-MN")} → {new Date(b.checkOut).toLocaleDateString("mn-MN")}</span>
                      <span className="font-medium text-foreground">₮{Number(b.totalPrice).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select value={b.status} onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                      className="text-xs border border-border bg-background px-2 py-1 focus:outline-none">
                      <option value="pending">Хүлээгдэж буй</option>
                      <option value="confirmed">Баталгаажсан</option>
                      <option value="completed">Дууссан</option>
                      <option value="cancelled">Цуцалсан</option>
                    </select>
                    {b.foodOrders?.length > 0 && (
                      <button onClick={() => setExpandedBooking(expandedBooking === b.id ? null : b.id)} className="text-muted-foreground hover:text-foreground p-1">
                        {expandedBooking === b.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                </div>
                {expandedBooking === b.id && b.foodOrders?.length > 0 && (
                  <div className="border-t border-border bg-muted/30 px-4 py-3 space-y-2">
                    {b.foodOrders.map((f) => (
                      <div key={f.id} className="bg-background border border-border p-3 text-sm flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">Өрөө #{f.roomNumber}</div>
                          {f.items.map((it, i) => <div key={i} className="flex gap-2"><span>{it.name}</span><span className="text-muted-foreground">x{it.quantity}</span></div>)}
                          <div className="font-medium mt-1">₮{Number(f.totalPrice).toLocaleString()}</div>
                        </div>
                        <select value={f.status} onChange={(e) => updateFoodStatus(f.id, e.target.value)}
                          className="text-xs border border-border bg-background px-2 py-1 focus:outline-none shrink-0">
                          <option value="received">Хүлээн авсан</option>
                          <option value="preparing">Бэлтгэж байна</option>
                          <option value="delivered">Хүргэгдсэн</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "food" && (
          <div className="space-y-3">
            {loading && <p className="text-center py-8 text-muted-foreground">Ачаалж байна...</p>}
            {!loading && foodOrders.length === 0 && <p className="text-center py-12 text-muted-foreground">Хоолны захиалга байхгүй</p>}
            {foodOrders.map((f) => (
              <div key={f.id} className="border border-border bg-card p-4 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-medium">{f.guestName}</span>
                    <span className="text-xs text-muted-foreground">Өрөө #{f.roomNumber}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[f.status] || "bg-gray-100 text-gray-800"}`}>{statusLabels[f.status] || f.status}</span>
                  </div>
                  <div className="space-y-0.5 text-sm">
                    {f.items.map((it, i) => <div key={i} className="flex gap-3 text-muted-foreground"><span className="text-foreground">{it.name}</span><span>x{it.quantity}</span><span>₮{Number(it.price).toLocaleString()}</span></div>)}
                  </div>
                  {f.notes && <div className="text-xs text-muted-foreground mt-1">Тэмдэглэл: {f.notes}</div>}
                  <div className="font-semibold mt-1.5">₮{Number(f.totalPrice).toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{new Date(f.createdAt).toLocaleString("mn-MN")}</div>
                </div>
                <select value={f.status} onChange={(e) => updateFoodStatus(f.id, e.target.value)}
                  className="text-xs border border-border bg-background px-2 py-1.5 focus:outline-none shrink-0">
                  <option value="received">Хүлээн авсан</option>
                  <option value="preparing">Бэлтгэж байна</option>
                  <option value="delivered">Хүргэгдсэн</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}