import { useState } from "react";
import { useListRooms } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { BookingModal } from "./booking-modal";
import { AuthModal } from "./auth-modal";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";

export function Rooms() {
  const { data: rooms, isLoading } = useListRooms();
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const handleBook = (roomId: number) => {
    if (!user) {
      setShowAuth(true);
    } else {
      setSelectedRoomId(roomId);
    }
  };

  const fallbackImages = [
    "/room-1.png",
    "/room-2.png",
    "/room-1.png",
    "/room-2.png",
  ];

  return (
    <section id="rooms" className="py-16 md:py-24 lg:py-32 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center text-center mb-12 md:mb-16">
          <span className="text-primary text-xs md:text-sm tracking-[0.2em] uppercase mb-3 md:mb-4 font-medium">
            Сонголт
          </span>
          <h2 className="font-serif text-3xl md:text-5xl lg:text-6xl text-foreground font-medium leading-tight">
            Өрөөнүүд ба апартаментууд
          </h2>
          <div className="w-24 h-[1px] bg-primary mt-6 md:mt-8"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col space-y-4">
                <Skeleton className="w-full aspect-[4/3] rounded-none" />
                <Skeleton className="h-8 w-2/3 rounded-none" />
                <Skeleton className="h-4 w-1/3 rounded-none" />
                <Skeleton className="h-10 w-32 rounded-none" />
              </div>
            ))
          ) : (
            rooms?.map((room, index) => (
              <div key={room.id} className="group cursor-pointer flex flex-col h-full">
                {/* Image Container */}
                <div
                  className="relative overflow-hidden aspect-[4/3] mb-4 md:mb-6"
                  onClick={() => navigate(`/rooms/${room.id}`)}
                >
                  <img
                    src={room.imageUrl || fallbackImages[index % fallbackImages.length]}
                    alt={room.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Hover Overlay (Hidden on touch devices, shown on desktop hover) */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 lg:group-hover:opacity-100 transition-opacity duration-500 flex flex-col items-center justify-center gap-3 px-6 hidden lg:flex">
                    <p className="text-white/90 text-sm text-center line-clamp-2 font-light">{room.description}</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/rooms/${room.id}`); }}
                      className="bg-white text-black text-xs uppercase tracking-widest px-6 py-3 hover:bg-primary hover:text-white transition-colors font-medium"
                    >
                      Дэлгэрэнгүй
                    </button>
                  </div>
                </div>

                {/* Info Container */}
                <div className="flex flex-col items-start text-left flex-1">
                  <div className="flex flex-col sm:flex-row sm:justify-between w-full sm:items-end gap-2 mb-3 md:mb-4">
                    <h3
                      className="font-serif text-xl md:text-2xl lg:text-3xl font-medium hover:text-primary transition-colors cursor-pointer"
                      onClick={() => navigate(`/rooms/${room.id}`)}
                    >
                      {room.name}
                    </h3>
                    <p className="text-base md:text-lg font-light shrink-0">
                      ₮{room.pricePerNight.toLocaleString()} <span className="text-xs md:text-sm text-muted-foreground">/ шөнө</span>
                    </p>
                  </div>
                  
                  <p className="text-muted-foreground font-light text-sm leading-relaxed mb-4 md:mb-6 line-clamp-2">
                    {room.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-5 md:mb-6">
                    {room.amenities.slice(0, 3).map((amenity, i) => (
                      <span key={i} className="text-[10px] md:text-xs uppercase tracking-wider text-primary/80 border border-primary/20 px-2.5 py-0.5 md:py-1">
                        {amenity}
                      </span>
                    ))}
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 w-full mt-auto">
                    <Button
                      variant="outline"
                      className="flex-1 rounded-none border-foreground text-foreground hover:bg-foreground hover:text-background uppercase tracking-widest text-[10px] md:text-xs px-4 py-5 md:py-6"
                      onClick={() => navigate(`/rooms/${room.id}`)}
                    >
                      Дэлгэрэнгүй
                    </Button>
                    <Button
                      className="flex-1 rounded-none uppercase tracking-widest text-[10px] md:text-xs px-4 py-5 md:py-6"
                      onClick={() => handleBook(room.id)}
                    >
                      Захиалах
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <BookingModal 
        roomId={selectedRoomId} 
        isOpen={selectedRoomId !== null} 
        onClose={() => setSelectedRoomId(null)} 
      />

      {showAuth && (
        <AuthModal initialTab="login" onClose={() => setShowAuth(false)} />
      )}
    </section>
  );
}