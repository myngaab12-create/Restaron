import { useState, useEffect, useCallback } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Hotel, Users, BedDouble, CalendarDays, UtensilsCrossed,
  Star, LogOut, Trash2, Plus, Search, ChevronLeft, ChevronRight,
  LayoutDashboard, X, Edit
} from "lucide-react";
import { MessageSquare } from "lucide-react";

type Tab = "stats" | "users" | "rooms" | "bookings" | "food" | "reviews" | "chat";

type PaginatedResult<T = Record<string, unknown>> = {
  data: T[];
  total: number;
  page: number;
  pages: number;
};

interface Stats {
  users: number;
  rooms: number;
  bookings: number;
  orders: number;
  recentBookings: Record<string, unknown>[];
  recentOrders: Record<string, unknown>[];
}

const statusColors: Record<string, string> = {
  confirmed: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
  completed: "bg-blue-100 text-blue-800",
};
const statusLabels: Record<string, string> = {
  confirmed: "Баталгаажсан",
  pending: "Хүлээгдэж буй",
  cancelled: "Цуцалсан",
  completed: "Дууссан",
};

const inputCls = "w-full border border-border bg-background px-3 h-10 text-sm rounded-none focus:outline-none focus:border-primary";
const labelCls = "block text-xs uppercase tracking-wider text-muted-foreground mb-1";

export default function Admin() {
  const { user, logout, isLoggedIn, isAdmin } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>("stats");
  const [stats, setStats] = useState<Stats | null>(null);
  const [data, setData] = useState<PaginatedResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<Record<string, unknown> | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const [selectedUser, setSelectedUser] = useState<{
    user: Record<string, unknown>;
    bookings: Record<string, unknown>[];
    foodOrders: Record<string, unknown>[];
  } | null>(null);
  const [userDetailLoading, setUserDetailLoading] = useState(false);

  // Room form fields
  const [roomName, setRoomName] = useState("");
  const [roomDesc, setRoomDesc] = useState("");
  const [roomCategory, setRoomCategory] = useState("standard");
  const [roomPrice, setRoomPrice] = useState("");
  const [roomCapacity, setRoomCapacity] = useState("2");
  const [roomImage, setRoomImage] = useState("");
  const [roomAmenities, setRoomAmenities] = useState("");
  const [roomAvailable, setRoomAvailable] = useState(true);
  const [roomImages, setRoomImages] = useState<string[]>(["", "", ""]);

  // Food form fields
  const [foodName, setFoodName] = useState("");
  const [foodDesc, setFoodDesc] = useState("");
  const [foodCategory, setFoodCategory] = useState("main");
  const [foodPrice, setFoodPrice] = useState("");
  const [foodImage, setFoodImage] = useState("");
  const [foodAvailable, setFoodAvailable] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/"); return; }
    if (!isAdmin) { navigate("/dashboard"); return; }
    fetchStats();
  }, [isLoggedIn, isAdmin]);

  useEffect(() => {
    if (activeTab !== "stats") fetchTabData();
  }, [activeTab, page, search]);

  const fetchStats = async () => {
    try {
      const s = await api.adminStats();
      setStats(s);
    } catch { /* ignore */ }
  };

  const fetchTabData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page), limit: "10" };
      if (search) params.search = search;
      let result: PaginatedResult;
      switch (activeTab) {
        case "users": result = await api.adminUsers(params); break;
        case "rooms": result = await api.adminRooms(params); break;
        case "bookings": result = await api.adminBookings(params); break;
        case "food": result = await api.adminFood(params); break;
        case "reviews": result = await api.adminReviews(params); break;
        default: return;
      }
      setData(result);
    } catch {
      toast({ title: "Мэдээлэл ачаалахад алдаа гарлаа", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, search]);

  const openAddForm = () => {
    setEditItem(null);
    if (activeTab === "rooms") {
      setRoomName(""); setRoomDesc(""); setRoomCategory("standard");
      setRoomPrice(""); setRoomCapacity("2"); setRoomImage("");
      setRoomAmenities(""); setRoomAvailable(true);
      setRoomImages(["", "", ""]);
    } else if (activeTab === "food") {
      setFoodName(""); setFoodDesc(""); setFoodCategory("main");
      setFoodPrice(""); setFoodImage(""); setFoodAvailable(true);
    }
    setShowForm(true);
  };

  const openEditForm = (item: Record<string, unknown>) => {
    setEditItem(item);
    if (activeTab === "rooms") {
      setRoomName(String(item.name || ""));
      setRoomDesc(String(item.description || ""));
      setRoomCategory(String(item.category || "standard"));
      setRoomPrice(String(item.pricePerNight || ""));
      setRoomCapacity(String(item.capacity || "2"));
      setRoomImage(String(item.imageUrl || ""));
      setRoomAmenities(Array.isArray(item.amenities) ? item.amenities.join(", ") : "");
      setRoomAvailable(Boolean(item.available));
      const imgs = Array.isArray(item.images) ? (item.images as string[]) : [];
      setRoomImages([imgs[0] || "", imgs[1] || "", imgs[2] || ""]);
    } else if (activeTab === "food") {
      setFoodName(String(item.name || ""));
      setFoodDesc(String(item.description || ""));
      setFoodCategory(String(item.category || "main"));
      setFoodPrice(String(item.price || ""));
      setFoodImage(String(item.imageUrl || ""));
      setFoodAvailable(Boolean(item.available));
    }
    setShowForm(true);
  };

  const handleRoomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const payload = {
        name: roomName,
        description: roomDesc,
        category: roomCategory,
        pricePerNight: Number(roomPrice),
        capacity: Number(roomCapacity),
        imageUrl: roomImage,
        amenities: roomAmenities.split(",").map((a) => a.trim()).filter(Boolean),
        available: roomAvailable,
        images: roomImages.filter(Boolean),
      };
      if (editItem) {
        await api.adminUpdateRoom(Number(editItem.id), payload);
        toast({ title: "Өрөө шинэчлэгдлээ" });
      } else {
        await api.adminCreateRoom(payload);
        toast({ title: "Өрөө нэмэгдлээ" });
      }
      setShowForm(false);
      fetchTabData();
      fetchStats();
    } catch {
      toast({ title: "Алдаа гарлаа", variant: "destructive" });
    } finally {
      setFormLoading(false);
    }
  };

  const handleFoodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const payload = {
        name: foodName,
        description: foodDesc,
        category: foodCategory,
        price: Number(foodPrice),
        imageUrl: foodImage,
        available: foodAvailable,
      };
      if (editItem) {
        await api.adminUpdateFood(Number(editItem.id), payload);
        toast({ title: "Хоол шинэчлэгдлээ" });
      } else {
        await api.adminCreateFood(payload);
        toast({ title: "Хоол нэмэгдлээ" });
      }
      setShowForm(false);
      fetchTabData();
      fetchStats();
    } catch {
      toast({ title: "Алдаа гарлаа", variant: "destructive" });
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Устгах уу?")) return;
    try {
      switch (activeTab) {
        case "users": await api.adminDeleteUser(id); break;
        case "rooms": await api.adminDeleteRoom(id); break;
        case "bookings": await api.adminDeleteBooking(id); break;
        case "food": await api.adminDeleteFood(id); break;
        case "reviews": await api.adminDeleteReview(id); break;
      }
      toast({ title: "Устгагдлаа" });
      fetchTabData();
      fetchStats();
    } catch {
      toast({ title: "Устгах явцад алдаа гарлаа", variant: "destructive" });
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await api.adminUpdateBooking(id, { status });
      toast({ title: "Статус шинэчлэгдлээ" });
      fetchTabData();
    } catch {
      toast({ title: "Алдаа гарлаа", variant: "destructive" });
    }
  };

  const openUserDetails = async (id: number) => {
    setUserDetailLoading(true);
    setSelectedUser(null);
    try {
      const result = await api.adminUserDetails(id);
      setSelectedUser(result);
    } catch {
      toast({ title: "Алдаа", description: "Мэдээлэл татаж чадсангүй", variant: "destructive" });
    } finally {
      setUserDetailLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate("/"); };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "stats", label: "Тойм", icon: LayoutDashboard },
    { id: "users", label: "Хэрэглэгчид", icon: Users },
    { id: "rooms", label: "Өрөөнүүд", icon: BedDouble },
    { id: "bookings", label: "Захиалгууд", icon: CalendarDays },
    { id: "food", label: "Хоол", icon: UtensilsCrossed },
    { id: "reviews", label: "Сэтгэгдэл", icon: Star },
    { id: "chat", label: "Barmen чат", icon: MessageSquare },
  ];

  if (!isLoggedIn || !isAdmin) return null;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border flex-shrink-0 flex flex-col">
        <div className="p-6 border-b border-border">
          <Link href="/" className="flex items-center gap-2">
            <Hotel className="w-5 h-5 text-primary" />
            <span className="font-serif text-lg tracking-widest uppercase font-bold">Nomadstay</span>
          </Link>
          <p className="text-xs text-muted-foreground mt-1">Админ самбар</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setPage(1); setSearch(""); setData(null); setShowForm(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm rounded-none transition-colors text-left ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <tab.icon className="w-4 h-4 flex-shrink-0" />
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted-foreground mb-3">{user?.name} · Админ</div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="w-full rounded-none gap-2 text-xs">
            <LogOut className="w-3 h-3" /> Гарах
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">

          {/* Stats */}
          {activeTab === "stats" && stats && (
            <div>
              <h1 className="font-serif text-3xl font-medium mb-8">Ерөнхий тойм</h1>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Хэрэглэгч", value: stats.users, icon: Users, color: "text-blue-600" },
                  { label: "Өрөө", value: stats.rooms, icon: BedDouble, color: "text-green-600" },
                  { label: "Захиалга", value: stats.bookings, icon: CalendarDays, color: "text-purple-600" },
                  { label: "Хоолны захиалга", value: stats.orders, icon: UtensilsCrossed, color: "text-orange-600" },
                ].map((s) => (
                  <div key={s.label} className="border border-border p-6 bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">{s.label}</p>
                      <s.icon className={`w-5 h-5 ${s.color}`} />
                    </div>
                    <p className="font-serif text-3xl font-medium">{s.value}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="border border-border p-6 bg-card">
                  <h3 className="font-medium mb-4">Сүүлийн захиалгууд</h3>
                  <div className="space-y-3">
                    {stats.recentBookings.length === 0 && <p className="text-sm text-muted-foreground">Захиалга байхгүй</p>}
                    {stats.recentBookings.map((b) => (
                      <div key={String(b.id)} className="flex justify-between text-sm border-b border-border pb-2">
                        <span>{String(b.guestName)}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[String(b.status)] || ""}`}>
                          {statusLabels[String(b.status)] || String(b.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-border p-6 bg-card">
                  <h3 className="font-medium mb-4">Сүүлийн хоолны захиалгууд</h3>
                  <div className="space-y-3">
                    {stats.recentOrders.length === 0 && <p className="text-sm text-muted-foreground">Захиалга байхгүй</p>}
                    {stats.recentOrders.map((o) => (
                      <div key={String(o.id)} className="flex justify-between text-sm border-b border-border pb-2">
                        <span>{String(o.guestName)}</span>
                        <span className="text-muted-foreground">₮{Number(o.totalPrice).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Data Tables */}
          {activeTab !== "stats" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h1 className="font-serif text-3xl font-medium">
                  {tabs.find((t) => t.id === activeTab)?.label}
                </h1>
                {["rooms", "food"].includes(activeTab) && !showForm && (
                  <Button onClick={openAddForm} className="rounded-none gap-2">
                    <Plus className="w-4 h-4" /> Нэмэх
                  </Button>
                )}
              </div>

              {/* Room Form */}
              {showForm && activeTab === "rooms" && (
                <div className="border border-border bg-card p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-medium text-lg">{editItem ? "Өрөө засах" : "Шинэ өрөө нэмэх"}</h2>
                    <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleRoomSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Нэр *</label>
                      <input value={roomName} onChange={(e) => setRoomName(e.target.value)} required className={inputCls} placeholder="Өрөөний нэр" />
                    </div>
                    <div>
                      <label className={labelCls}>Ангилал</label>
                      <select value={roomCategory} onChange={(e) => setRoomCategory(e.target.value)} className={inputCls}>
                        <option value="standard">Стандарт</option>
                        <option value="deluxe">Делюкс</option>
                        <option value="suite">Сюит</option>
                        <option value="villa">Вилла</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Үнэ / шөнө (₮) *</label>
                      <input type="number" value={roomPrice} onChange={(e) => setRoomPrice(e.target.value)} required className={inputCls} placeholder="150000" min="0" />
                    </div>
                    <div>
                      <label className={labelCls}>Хүний тоо</label>
                      <input type="number" value={roomCapacity} onChange={(e) => setRoomCapacity(e.target.value)} className={inputCls} placeholder="2" min="1" />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Тайлбар</label>
                      <input value={roomDesc} onChange={(e) => setRoomDesc(e.target.value)} className={inputCls} placeholder="Өрөөний тайлбар" />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Гол зургийн URL</label>
                      <input value={roomImage} onChange={(e) => setRoomImage(e.target.value)} className={inputCls} placeholder="https://..." />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Gallery зургууд (3 ширхэг)</label>
                      <div className="space-y-2">
                        {[0, 1, 2].map((i) => (
                          <input
                            key={i}
                            value={roomImages[i] || ""}
                            onChange={(e) => {
                              const next = [...roomImages];
                              next[i] = e.target.value;
                              setRoomImages(next);
                            }}
                            className={inputCls}
                            placeholder={`Gallery зураг ${i + 1} (https://...)`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Тохиромж (таслалаар тусгаарлана)</label>
                      <input value={roomAmenities} onChange={(e) => setRoomAmenities(e.target.value)} className={inputCls} placeholder="WiFi, Зурагт, Агаарын хөргөлт" />
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="checkbox" id="roomAvail" checked={roomAvailable} onChange={(e) => setRoomAvailable(e.target.checked)} className="w-4 h-4" />
                      <label htmlFor="roomAvail" className="text-sm">Боломжтой</label>
                    </div>
                    <div className="md:col-span-2 flex gap-3 pt-2">
                      <Button type="submit" disabled={formLoading} className="rounded-none px-8">
                        {formLoading ? "Хадгалж байна..." : editItem ? "Шинэчлэх" : "Нэмэх"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-none">Болих</Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Food Form */}
              {showForm && activeTab === "food" && (
                <div className="border border-border bg-card p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-medium text-lg">{editItem ? "Хоол засах" : "Шинэ хоол нэмэх"}</h2>
                    <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <form onSubmit={handleFoodSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Нэр *</label>
                      <input value={foodName} onChange={(e) => setFoodName(e.target.value)} required className={inputCls} placeholder="Хоолны нэр" />
                    </div>
                    <div>
                      <label className={labelCls}>Ангилал</label>
                      <select value={foodCategory} onChange={(e) => setFoodCategory(e.target.value)} className={inputCls}>
                        <option value="breakfast">Өглөөний хоол</option>
                        <option value="main">Үндсэн хоол</option>
                        <option value="drinks">Ундаа</option>
                        <option value="dessert">Амттан</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Үнэ (₮) *</label>
                      <input type="number" value={foodPrice} onChange={(e) => setFoodPrice(e.target.value)} required className={inputCls} placeholder="25000" min="0" />
                    </div>
                    <div>
                      <label className={labelCls}>Зургийн URL</label>
                      <input value={foodImage} onChange={(e) => setFoodImage(e.target.value)} className={inputCls} placeholder="https://..." />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelCls}>Тайлбар</label>
                      <input value={foodDesc} onChange={(e) => setFoodDesc(e.target.value)} className={inputCls} placeholder="Хоолны тайлбар" />
                    </div>
                    <div className="flex items-center gap-3">
                      <input type="checkbox" id="foodAvail" checked={foodAvailable} onChange={(e) => setFoodAvailable(e.target.checked)} className="w-4 h-4" />
                      <label htmlFor="foodAvail" className="text-sm">Боломжтой</label>
                    </div>
                    <div className="md:col-span-2 flex gap-3 pt-2">
                      <Button type="submit" disabled={formLoading} className="rounded-none px-8">
                        {formLoading ? "Хадгалж байна..." : editItem ? "Шинэчлэх" : "Нэмэх"}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-none">Болих</Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Search */}
              {["users", "rooms", "bookings", "food"].includes(activeTab) && (
                <div className="relative mb-4 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Хайх..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="pl-10 rounded-none"
                  />
                </div>
              )}

              {/* Table */}
              {loading ? (
                <div className="text-center py-12 text-muted-foreground">Ачаалж байна...</div>
              ) : (
                <div className="border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted">
                        <tr>
                          {activeTab === "users" && (
                            <><th className="px-4 py-3 text-left">#</th><th className="px-4 py-3 text-left">Нэр</th><th className="px-4 py-3 text-left">И-мэйл</th><th className="px-4 py-3 text-left">Утас</th><th className="px-4 py-3 text-left">Нууц үг (hash)</th><th className="px-4 py-3 text-left">Нэвтрэх арга</th><th className="px-4 py-3 text-left">Эрх</th><th className="px-4 py-3 text-left">Огноо</th><th className="px-4 py-3 text-right">Үйлдэл</th></>
                          )}
                          {activeTab === "rooms" && (
                            <><th className="px-4 py-3 text-left">#</th><th className="px-4 py-3 text-left">Нэр</th><th className="px-4 py-3 text-left">Ангилал</th><th className="px-4 py-3 text-left">Үнэ/шөнө</th><th className="px-4 py-3 text-left">Байдал</th><th className="px-4 py-3 text-right">Үйлдэл</th></>
                          )}
                          {activeTab === "bookings" && (
                            <><th className="px-4 py-3 text-left">#</th><th className="px-4 py-3 text-left">Зочин</th><th className="px-4 py-3 text-left">Нийт үнэ</th><th className="px-4 py-3 text-left">Огноо</th><th className="px-4 py-3 text-left">Статус</th><th className="px-4 py-3 text-right">Үйлдэл</th></>
                          )}
                          {activeTab === "food" && (
                            <><th className="px-4 py-3 text-left">#</th><th className="px-4 py-3 text-left">Нэр</th><th className="px-4 py-3 text-left">Ангилал</th><th className="px-4 py-3 text-left">Үнэ</th><th className="px-4 py-3 text-left">Байдал</th><th className="px-4 py-3 text-right">Үйлдэл</th></>
                          )}
                          {activeTab === "reviews" && (
                            <><th className="px-4 py-3 text-left">#</th><th className="px-4 py-3 text-left">Хэрэглэгч</th><th className="px-4 py-3 text-left">Дүн</th><th className="px-4 py-3 text-left">Сэтгэгдэл</th><th className="px-4 py-3 text-right">Үйлдэл</th></>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {(data?.data || []).length === 0 && (
                          <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Мэдээлэл байхгүй</td></tr>
                        )}
                        {(data?.data || []).map((item) => (
                          <tr key={String(item.id)} className="border-t border-border hover:bg-muted/50">
                            {activeTab === "users" && (
                              <>
                                <td className="px-4 py-3 text-muted-foreground">{String(item.id)}</td>
                                <td className="px-4 py-3 font-medium">
                                  <button
                                    type="button"
                                    onClick={() => openUserDetails(Number(item.id))}
                                    className="text-primary hover:underline font-medium text-left"
                                  >
                                    {String(item.name)}
                                  </button>
                                </td>
                                <td className="px-4 py-3 text-muted-foreground">{String(item.email)}</td>
                                <td className="px-4 py-3 text-muted-foreground">{item.phone ? String(item.phone) : "—"}</td>
                                <td className="px-4 py-3 text-muted-foreground text-xs font-mono max-w-[180px] truncate" title={item.passwordHash ? String(item.passwordHash) : ""}>
                                  {item.passwordHash ? String(item.passwordHash) : "—"}
                                </td>
                                <td className="px-4 py-3">
                                  <span className={`text-xs px-2 py-1 rounded-full ${item.provider === "google" ? "bg-blue-100 text-blue-800" : item.provider === "facebook" ? "bg-indigo-100 text-indigo-800" : "bg-gray-100 text-gray-800"}`}>
                                    {item.provider === "google" ? "Google" : item.provider === "facebook" ? "Facebook" : "И-мэйл"}
                                  </span>
                                </td>
                                <td className="px-4 py-3">
                                  <select
                                    value={String(item.role)}
                                    onChange={async (e) => {
                                      try {
                                        await api.adminUpdateUser(Number(item.id), { role: e.target.value });
                                        fetchTabData();
                                        toast({ title: "Эрх шинэчлэгдлэн" });
                                      } catch {
                                        toast({ title: "Алдаа гарлаа", variant: "destructive" });
                                      }
                                    }}
                                    className="text-xs border border-border bg-background px-2 py-1 rounded-none focus:outline-none"
                                  >
                                    <option value="user">Хэрэглэгч</option>
                                    <option value="barmen">Barmen</option>
                                    <option value="admin">Админ</option>
                                  </select>
                                </td>
                                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(String(item.createdAt)).toLocaleDateString("mn-MN")}</td>
                                <td className="px-4 py-3 text-right">
                                  <Button variant="ghost" size="sm" onClick={() => handleDelete(Number(item.id))} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </td>
                              </>
                            )}
                            {activeTab === "rooms" && (
                              <>
                                <td className="px-4 py-3 text-muted-foreground">{String(item.id)}</td>
                                <td className="px-4 py-3 font-medium">{String(item.name)}</td>
                                <td className="px-4 py-3 text-muted-foreground capitalize">{String(item.category)}</td>
                                <td className="px-4 py-3">₮{Number(item.pricePerNight).toLocaleString()}</td>
                                <td className="px-4 py-3">
                                  <span className={`text-xs px-2 py-1 rounded-full ${item.available ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                    {item.available ? "Боломжтой" : "Захиалагдсан"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right flex items-center justify-end gap-1">
                                  <Button variant="ghost" size="sm" onClick={() => openEditForm(item)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => handleDelete(Number(item.id))} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </td>
                              </>
                            )}
                            {activeTab === "bookings" && (
                              <>
                                <td className="px-4 py-3 text-muted-foreground">{String(item.id)}</td>
                                <td className="px-4 py-3 font-medium">{String(item.guestName)}</td>
                                <td className="px-4 py-3">₮{Number(item.totalPrice).toLocaleString()}</td>
                                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(String(item.checkIn)).toLocaleDateString("mn-MN")}</td>
                                <td className="px-4 py-3">
                                  <select
                                    value={String(item.status)}
                                    onChange={(e) => handleUpdateStatus(Number(item.id), e.target.value)}
                                    className="text-xs border border-border bg-background px-2 py-1 rounded-none focus:outline-none"
                                  >
                                    <option value="pending">Хүлээгдэж буй</option>
                                    <option value="confirmed">Баталгаажсан</option>
                                    <option value="completed">Дууссан</option>
                                    <option value="cancelled">Цуцалсан</option>
                                  </select>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <Button variant="ghost" size="sm" onClick={() => handleDelete(Number(item.id))} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </td>
                              </>
                            )}
                            {activeTab === "food" && (
                              <>
                                <td className="px-4 py-3 text-muted-foreground">{String(item.id)}</td>
                                <td className="px-4 py-3 font-medium">{String(item.name)}</td>
                                <td className="px-4 py-3 text-muted-foreground">{String(item.category)}</td>
                                <td className="px-4 py-3">₮{Number(item.price).toLocaleString()}</td>
                                <td className="px-4 py-3">
                                  <span className={`text-xs px-2 py-1 rounded-full ${item.available ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                    {item.available ? "Боломжтой" : "Байхгүй"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right flex items-center justify-end gap-1">
                                  <Button variant="ghost" size="sm" onClick={() => openEditForm(item)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  <Button variant="ghost" size="sm" onClick={() => handleDelete(Number(item.id))} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </td>
                              </>
                            )}
                            {activeTab === "reviews" && (
                              <>
                                <td className="px-4 py-3 text-muted-foreground">{String(item.id)}</td>
                                <td className="px-4 py-3 font-medium">{String(item.guestName)}</td>
                                <td className="px-4 py-3">{"⭐".repeat(Number(item.rating))}</td>
                                <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{String(item.comment)}</td>
                                <td className="px-4 py-3 text-right">
                                  <Button variant="ghost" size="sm" onClick={() => handleDelete(Number(item.id))} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {data && data.pages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
                      <p className="text-xs text-muted-foreground">
                        Нийт {data.total} бичлэг · {data.page}/{data.pages} хуудас
                      </p>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="rounded-none h-8 w-8 p-0">
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(data.pages, p + 1))} disabled={page === data.pages} className="rounded-none h-8 w-8 p-0">
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* User Detail Slide-over */}
      {(userDetailLoading || selectedUser) && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "rgba(0,0,0,0.45)" }} onClick={() => setSelectedUser(null)}>
          <div
            className="relative w-full max-w-lg bg-background h-full overflow-y-auto shadow-2xl border-l border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-background z-10">
              <h2 className="text-base font-semibold tracking-wide">
                {selectedUser ? String(selectedUser.user.name) : "Уншиж байна..."}
              </h2>
              <button onClick={() => setSelectedUser(null)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {userDetailLoading && (
              <div className="flex items-center justify-center py-20 text-muted-foreground">Ачаалж байна...</div>
            )}

            {selectedUser && (
              <div className="px-6 py-5 space-y-6">
                {/* User info */}
                <div className="bg-muted/40 border border-border p-4 space-y-2 text-sm">
                  <div className="flex gap-2"><span className="text-muted-foreground w-28">И-мэйл:</span><span>{String(selectedUser.user.email)}</span></div>
                  <div className="flex gap-2"><span className="text-muted-foreground w-28">Утас:</span><span>{selectedUser.user.phone ? String(selectedUser.user.phone) : "—"}</span></div>
                  <div className="flex gap-2"><span className="text-muted-foreground w-28">Нэвтрэх арга:</span><span>{selectedUser.user.provider === "google" ? "Google" : selectedUser.user.provider === "facebook" ? "Facebook" : "И-мэйл"}</span></div>
                  <div className="flex gap-2"><span className="text-muted-foreground w-28">Эрх:</span><span>{selectedUser.user.role === "admin" ? "Админ" : "Хэрэглэгч"}</span></div>
                  <div className="flex gap-2"><span className="text-muted-foreground w-28">Бүртгэгдсэн:</span><span>{new Date(String(selectedUser.user.createdAt)).toLocaleDateString("mn-MN")}</span></div>
                </div>

                {/* Bookings */}
                <div>
                  <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                    <CalendarDays className="w-4 h-4" />
                    Өрөөний захиалга ({selectedUser.bookings.length})
                  </h3>
                  {selectedUser.bookings.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">Захиалга байхгүй</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedUser.bookings.map((b) => (
                        <div key={String(b.id)} className="border border-border p-3 text-sm space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">#{String(b.id)} · ₮{Number(b.totalPrice).toLocaleString()}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[String(b.status)] || "bg-gray-100 text-gray-800"}`}>
                              {statusLabels[String(b.status)] || String(b.status)}
                            </span>
                          </div>
                          <div className="text-muted-foreground text-xs">{String(b.checkIn)} → {String(b.checkOut)}</div>
                          <div className="text-muted-foreground text-xs">Утас: {String(b.guestPhone)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Food Orders */}
                <div>
                  <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                    <UtensilsCrossed className="w-4 h-4" />
                    Хоолны захиалга ({selectedUser.foodOrders.length})
                  </h3>
                  {selectedUser.foodOrders.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">Хоолны захиалга байхгүй</p>
                  ) : (
                    <div className="space-y-2">
                      {selectedUser.foodOrders.map((o) => (
                        <div key={String(o.id)} className="border border-border p-3 text-sm space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">#{String(o.id)} · ₮{Number(o.totalPrice).toLocaleString()}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-800">{String(o.status)}</span>
                          </div>
                          <div className="text-muted-foreground text-xs">Өрөө: {String(o.roomNumber)}</div>
                          <div className="text-muted-foreground text-xs">
                            {(o.items as Array<{ name: string; quantity: number }>).map((it) => `${it.name} x${it.quantity}`).join(", ")}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}