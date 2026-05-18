import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { BookingModal } from "@/components/booking-modal";
import { AuthModal } from "@/components/auth-modal";
import { useAuth } from "@/lib/auth";
import {
  Wifi, Tv, Wind, Coffee, Utensils, Car, BedDouble,
  Bath, Maximize2, Users, Eye, ArrowLeft, ChevronLeft, ChevronRight, Check,
  Shield, Clock, Phone
} from "lucide-react";

const amenityIcons: Record<string, React.ReactNode> = {
  "wifi": <Wifi className="w-3.5 h-3.5" />, "wi-fi": <Wifi className="w-3.5 h-3.5" />,
  "вай фай": <Wifi className="w-3.5 h-3.5" />, "интернет": <Wifi className="w-3.5 h-3.5" />,
  "tv": <Tv className="w-3.5 h-3.5" />, "телевизор": <Tv className="w-3.5 h-3.5" />,
  "кондиционер": <Wind className="w-3.5 h-3.5" />, "агаарын": <Wind className="w-3.5 h-3.5" />,
  "кофе": <Coffee className="w-3.5 h-3.5" />, "minibar": <Coffee className="w-3.5 h-3.5" />,
  "мини бар": <Coffee className="w-3.5 h-3.5" />, "хоол": <Utensils className="w-3.5 h-3.5" />,
  "гал тогоо": <Utensils className="w-3.5 h-3.5" />, "kitchen": <Utensils className="w-3.5 h-3.5" />,
  "машин": <Car className="w-3.5 h-3.5" />, "зогсоол": <Car className="w-3.5 h-3.5" />,
  "ванн": <Bath className="w-3.5 h-3.5" />, "bathroom": <Bath className="w-3.5 h-3.5" />,
  "харагдац": <Eye className="w-3.5 h-3.5" />, "view": <Eye className="w-3.5 h-3.5" />,
  "халуун": <Bath className="w-3.5 h-3.5" />,
};

function getAmenityIcon(a: string) {
  const lower = a.toLowerCase();
  for (const [k, icon] of Object.entries(amenityIcons)) {
    if (lower.includes(k)) return icon;
  }
  return <Check className="w-3.5 h-3.5" />;
}

function parseJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val as string[];
  if (typeof val === "string") {
    try { return JSON.parse(val) || []; } catch { return []; }
  }
  return [];
}

interface Room {
  id: number; name: string; nameEn: string; description: string;
  pricePerNight: number; imageUrl: string; images: unknown;
  capacity: number; size: number; amenities: unknown; category: string; available: boolean;
}

export default function RoomDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    fetch(`/api/rooms/${id}`)
      .then(r => r.json())
      .then(d => { setRoom(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleBook = () => { if (!user) setShowAuth(true); else setShowBooking(true); };

  const amenities = parseJsonArray(room?.amenities);
  const images = parseJsonArray(room?.images);
  const allImages = room ? [room.imageUrl, ...images].filter(Boolean) : [];

  const prevImg = () => setImgIdx(i => (i - 1 + allImages.length) % allImages.length);
  const nextImg = () => setImgIdx(i => (i + 1) % allImages.length);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!room) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <p className="text-muted-foreground">Өрөө олдсонгүй</p>
      <Button variant="outline" onClick={() => navigate("/")} className="rounded-none">Нүүр хуудас</Button>
    </div>
  );

  return (
    <div className="flex flex-col overflow-hidden bg-background" style={{ height: "100vh", maxHeight: "100vh" }}>

      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-3 border-b border-border bg-background shrink-0">
        <button
          onClick={() => navigate("/#rooms")}
          className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Буцах
        </button>
        <span className="font-serif text-base tracking-widest text-foreground">NOMADSTAY</span>
        <Button onClick={handleBook} className="rounded-none uppercase tracking-widest text-xs h-8 px-5">
          Захиалах
        </Button>
      </nav>

      {/* Main: 2fr / 3fr split */}
      <div className="grid flex-1 overflow-hidden" style={{ gridTemplateColumns: "2fr 3fr" }}>

        {/* LEFT: Info card */}
        <div className="bg-card text-card-foreground flex flex-col justify-between px-8 py-6 overflow-hidden min-w-0">

          {/* TOP group */}
          <div className="flex flex-col gap-3">

            {/* Category + Title */}
            <div>
              <p className="text-primary text-[10px] tracking-[0.3em] uppercase mb-1">{room.category}</p>
              <h1 className="font-serif text-3xl font-medium leading-tight">{room.name}</h1>
              <div className="w-8 h-[1px] bg-primary mt-2" />
            </div>

            {/* Stats row */}
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-primary" />{room.size} м²
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-primary" />{room.capacity} хүн
              </span>
              <span className="flex items-center gap-1.5">
                <BedDouble className="w-3.5 h-3.5 text-primary" />{room.category}
              </span>
            </div>

            {/* Description */}
            <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">{room.description}</p>

            {/* Amenities */}
            {amenities.length > 0 && (
              <div>
                <p className="text-primary text-[10px] tracking-[0.25em] uppercase mb-2">Үйлчилгээ</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {amenities.slice(0, 6).map((a, i) => (
                    <div key={i} className="flex items-center gap-2 border border-border hover:border-primary/50 transition-colors px-2.5 py-2">
                      <span className="text-primary shrink-0">{getAmenityIcon(a)}</span>
                      <span className="text-[11px] text-muted-foreground truncate">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Policies — compact 3 col */}
            <div className="grid grid-cols-3 gap-2">
              <div className="border border-border p-2.5">
                <Clock className="w-3.5 h-3.5 text-primary mb-1.5" />
                <p className="text-[9px] text-muted-foreground/60 uppercase tracking-wider mb-1">Бүртгэл</p>
                <p className="text-[10px] text-muted-foreground">14:00 орно</p>
                <p className="text-[10px] text-muted-foreground">12:00 гарна</p>
              </div>
              <div className="border border-border p-2.5">
                <Shield className="w-3.5 h-3.5 text-primary mb-1.5" />
                <p className="text-[9px] text-muted-foreground/60 uppercase tracking-wider mb-1">Баталгаа</p>
                <p className="text-[10px] text-muted-foreground">Аюулгүй</p>
                <p className="text-[10px] text-muted-foreground">Буцаан олгох</p>
              </div>
              <div className="border border-border p-2.5">
                <Phone className="w-3.5 h-3.5 text-primary mb-1.5" />
                <p className="text-[9px] text-muted-foreground/60 uppercase tracking-wider mb-1">Тусламж</p>
                <p className="text-[10px] text-muted-foreground">24/7</p>
                <p className="text-[10px] text-muted-foreground">Хүлээлэг</p>
              </div>
            </div>
          </div>

          {/* BOTTOM group — үргэлж доод ирмэгт наалдана */}
          <div className="flex flex-col gap-2.5">
            <div className="border-t border-border mb-0.5" />
            <div>
              <p className="text-muted-foreground/60 text-[10px] uppercase tracking-widest mb-0.5">Нэг шөнийн үнэ</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold text-primary">
                  ₮{Number(room.pricePerNight).toLocaleString()}
                </span>
                <span className="text-muted-foreground/60 text-xs">/ шөнө</span>
              </div>
            </div>

            <div className={`flex items-center gap-2 text-xs ${room.available ? "text-green-400" : "text-red-400"}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${room.available ? "bg-green-400 animate-pulse" : "bg-red-400"}`} />
              {room.available ? "Захиалах боломжтой" : "Захиалагдсан"}
            </div>

            <Button
              onClick={handleBook}
              disabled={!room.available}
              className="w-full rounded-none uppercase tracking-widest text-xs h-10"
            >
              Одоо захиалах
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/#rooms")}
              className="w-full rounded-none uppercase tracking-widest text-xs h-9 border-border text-muted-foreground hover:bg-background hover:text-foreground"
            >
              Буцах
            </Button>
          </div>
        </div>

        {/* RIGHT: Image gallery */}
        <div className="flex flex-col overflow-hidden bg-black min-w-0">

          {/* Main image — 75% өндөр */}
          <div className="relative overflow-hidden" style={{ height: "75%" }}>
            <img
              key={imgIdx}
              src={allImages[imgIdx] || ""}
              alt={room.name}
              className="w-full h-full object-cover transition-opacity duration-500"
            />
            {allImages.length > 1 && (
              <>
                <button
                  onClick={prevImg}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 transition-all z-10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextImg}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 transition-all z-10"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute top-3 right-3 bg-black/50 text-white text-[11px] px-2.5 py-1 tracking-widest z-10">
                  {imgIdx + 1} / {allImages.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail grid — зүүнээс эхэлж байрлана, баруун тийш хоосон зай үлдэхгүй */}
          {allImages.length > 1 && (
            <div
              className="flex flex-nowrap items-stretch gap-1 p-1 bg-[hsl(0,0%,8%)] overflow-x-auto overflow-y-hidden"
              style={{ height: "25%", minHeight: 0 }}
            >
              {allImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  style={{ width: "calc(25% - 3px)", flexShrink: 0 }}
                  className={`overflow-hidden border-2 transition-all ${
                    i === imgIdx
                      ? "border-primary opacity-100"
                      : "border-transparent opacity-40 hover:opacity-70"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {showBooking && (
        <BookingModal roomId={room.id} isOpen={showBooking} onClose={() => setShowBooking(false)} />
      )}
      {showAuth && (
        <AuthModal initialTab="login" onClose={() => setShowAuth(false)} />
      )}
    </div>
  );
}