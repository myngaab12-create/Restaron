import { useState, useEffect, useRef } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Hotel, CalendarDays, ShoppingBag, User, LogOut, CheckCircle2, Circle, RefreshCw, ArrowLeft } from "lucide-react";

type Booking = {
  id: number;
  roomId: number;
  guestName: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: string;
  createdAt: string;
};

type OrderItem = { menuItemId: number; quantity: number; name: string; price: number };

type Order = {
  id: number;
  guestName: string;
  roomNumber: string;
  items: OrderItem[];
  totalPrice: number;
  status: string;
  notes?: string;
  estimatedTime: number;
  createdAt: string;
};

const bookingStatusColors: Record<string, string> = {
  confirmed: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
};

const bookingStatusLabels: Record<string, string> = {
  confirmed: "Баталгаажсан",
  pending: "Хүлээгдэж буй",
  cancelled: "Цуцалсан",
  completed: "Дууссан",
};

const FOOD_STEPS = [
  { key: "received",  label: "Захиалга авсан" },
  { key: "preparing", label: "Бэлтгэж байна" },
  { key: "delivered", label: "Хүргэгдсэн" },
];

function FoodTracker({ status }: { status: string }) {
  const currentIdx = FOOD_STEPS.findIndex((s) => s.key === status);
  return (
    <div className="space-y-0">
      {FOOD_STEPS.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        const isLast = i === FOOD_STEPS.length - 1;
        return (
          <div key={step.key} className="flex items-start gap-3">
            {/* Circle + vertical line */}
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 transition-colors duration-500 ${
                done
                  ? "bg-primary border-primary text-primary-foreground"
                  : "bg-background border-border text-muted-foreground"
              } ${active ? "ring-2 ring-primary/20 ring-offset-1" : ""}`}>
                {done
                  ? <CheckCircle2 className="w-4 h-4" />
                  : <Circle className="w-4 h-4" />}
              </div>
              {!isLast && (
                <div className={`w-0.5 h-7 mt-1 transition-colors duration-500 ${i < currentIdx ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
            {/* Label */}
            <p className={`pt-1.5 text-sm leading-tight transition-colors duration-500 ${
              active ? "text-foreground font-semibold" : done ? "text-foreground" : "text-muted-foreground"
            }`}>
              {step.label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function Dashboard() {
  const { user, logout, isLoggedIn } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"bookings" | "orders" | "profile">("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // Profile form
  const [profileName, setProfileName] = useState(user?.name || "");
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/login"); return; }
    fetchData();
    // Auto-refresh orders every 30s
    pollRef.current = setInterval(fetchOrders, 30000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [isLoggedIn]);

  useEffect(() => {
    setProfileName(user?.name || "");
  }, [user]);

  const fetchOrders = async () => {
    try {
      const o = await api.myOrders();
      setOrders(o as Order[]);
    } catch { /* silent */ }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [b, o] = await Promise.all([api.myBookings(), api.myOrders()]);
      setBookings(b as Booking[]);
      setOrders(o as Order[]);
    } catch {
      toast({ title: "Мэдээлэл ачаалахад алдаа гарлаа", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const body: Record<string, string> = { name: profileName };
      if (currentPass && newPass) {
        body.currentPassword = currentPass;
        body.newPassword = newPass;
      }
      await api.updateProfile(body);
      toast({ title: "Профайл шинэчлэгдлээ!" });
      setCurrentPass("");
      setNewPass("");
    } catch (err: unknown) {
      toast({ title: err instanceof Error ? err.message : "Алдаа гарлаа", variant: "destructive" });
    } finally {
      setSavingProfile(false);
    }
  };

  if (!isLoggedIn) return null;

  const tabs = [
    { id: "bookings", label: "Захиалгууд", icon: CalendarDays },
    { id: "orders", label: "Хоолны захиалга", icon: ShoppingBag },
    { id: "profile", label: "Профайл", icon: User },
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Hotel className="w-6 h-6 text-primary" />
            <span className="font-serif text-xl tracking-widest uppercase font-bold">Nomadstay</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Сайн байна уу, <strong>{user?.name}</strong></span>
            <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-none gap-2">
              <LogOut className="w-4 h-4" />
              Гарах
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-serif text-3xl font-medium">Хэрэглэгчийн хяналтын самбар</h1>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 text-sm tracking-widest uppercase transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-primary text-foreground font-medium"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {loading && <div className="text-center py-12 text-muted-foreground">Ачаалж байна...</div>}

        {!loading && activeTab === "bookings" && (
          <div>
            <h2 className="font-serif text-xl mb-4">Өрөөний захиалгууд ({bookings.length})</h2>
            {bookings.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-border rounded-none">
                <CalendarDays className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Захиалга байхгүй байна</p>
                <Link href="/#rooms">
                  <Button className="mt-4 rounded-none">Өрөө захиалах</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <div key={b.id} className="border border-border p-6 rounded-none bg-card">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium mb-1">{b.guestName}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(b.checkIn).toLocaleDateString("mn-MN")} → {new Date(b.checkOut).toLocaleDateString("mn-MN")}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Нийт: <strong>₮{Number(b.totalPrice).toLocaleString()}</strong>
                        </p>
                      </div>
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${bookingStatusColors[b.status] || "bg-gray-100 text-gray-800"}`}>
                        {bookingStatusLabels[b.status] || b.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!loading && activeTab === "orders" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl">Хоолны захиалгууд ({orders.length})</h2>
              <button
                onClick={fetchOrders}
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Шинэчлэх
              </button>
            </div>
            {orders.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-border rounded-none">
                <ShoppingBag className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Хоолны захиалга байхгүй байна</p>
                <Link href="/#food">
                  <Button className="mt-4 rounded-none">Хоол захиалах</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((o) => (
                  <div key={o.id} className="border border-border p-6 rounded-none bg-card">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <p className="font-medium">Өрөө #{o.roomNumber}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(o.createdAt).toLocaleString("mn-MN")}
                        </p>
                      </div>
                      <p className="font-semibold text-sm shrink-0">₮{Number(o.totalPrice).toLocaleString()}</p>
                    </div>
                    {/* Items */}
                    <div className="space-y-1 mb-3">
                      {(o.items || []).map((it, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">{it.name} <span className="text-xs">x{it.quantity}</span></span>
                          <span className="text-muted-foreground">₮{Number(it.price * it.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                      {o.notes && (
                        <p className="text-xs text-muted-foreground mt-1 italic">Тэмдэглэл: {o.notes}</p>
                      )}
                    </div>
                    {/* Tracker */}
                    <div className="border-t border-border pt-4">
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Захиалгын явц</p>
                      <FoodTracker status={o.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="max-w-md">
            <h2 className="font-serif text-xl mb-6">Профайл засах</h2>
            <form onSubmit={handleSaveProfile} className="space-y-5 border border-border p-6 rounded-none bg-card">
              <div className="space-y-2">
                <Label className="text-xs tracking-widest uppercase">И-мэйл (өөрчлөх боломжгүй)</Label>
                <Input value={user?.email || ""} disabled className="rounded-none opacity-60" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs tracking-widest uppercase">Нэр</Label>
                <Input value={profileName} onChange={(e) => setProfileName(e.target.value)} required minLength={2} className="rounded-none" />
              </div>
              <div className="border-t border-border pt-4 space-y-3">
                <p className="text-xs tracking-widest uppercase text-muted-foreground">Нууц үг солих (заавал биш)</p>
                <Input type="password" placeholder="Одоогийн нууц үг" value={currentPass} onChange={(e) => setCurrentPass(e.target.value)} className="rounded-none" />
                <Input type="password" placeholder="Шинэ нууц үг" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="rounded-none" />
              </div>
              <Button type="submit" disabled={savingProfile} className="w-full rounded-none tracking-widest uppercase">
                {savingProfile ? "Хадгалж байна..." : "Хадгалах"}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
