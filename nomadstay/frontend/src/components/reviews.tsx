import { useListReviews } from "@workspace/api-client-react";
import { Star, X, PenLine, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Button } from "./ui/button";

function StarRating({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(0)}
          className="transition-all duration-150 hover:scale-125 active:scale-110"
        >
          <Star
            size={28}
            fill={(hovered || value) >= n ? "currentColor" : "none"}
            strokeWidth={1.5}
            className={`transition-colors duration-150 ${
              (hovered || value) >= n ? "text-primary" : "text-muted-foreground/40"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: { id: number; guestName: string; country: string; rating: number; comment: string; roomName: string; stayDate: string; avatarUrl?: string | null } }) {
  return (
    <div className="group bg-background border border-border p-8 flex flex-col h-full transition-all duration-500 hover:border-primary/40 hover:shadow-lg hover:-translate-y-1">
      <div className="flex text-primary mb-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={14}
            fill={i < review.rating ? "currentColor" : "none"}
            className={i < review.rating ? "text-primary" : "text-muted-foreground/30"}
          />
        ))}
      </div>
      <p className="text-foreground font-light leading-relaxed mb-8 flex-grow text-base italic">
        "{review.comment}"
      </p>
      <div className="flex items-center mt-auto border-t border-border/60 pt-6">
        <div className="w-11 h-11 rounded-full overflow-hidden bg-muted mr-4 ring-2 ring-primary/10 group-hover:ring-primary/30 transition-all duration-300">
          {review.avatarUrl ? (
            <img src={review.avatarUrl} alt={review.guestName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-serif text-lg">
              {review.guestName.charAt(0)}
            </div>
          )}
        </div>
        <div>
          <h4 className="font-medium text-sm tracking-wider uppercase">{review.guestName}</h4>
          <p className="text-muted-foreground text-xs mt-0.5">{review.country} · {review.roomName}</p>
        </div>
      </div>
    </div>
  );
}

function ReviewModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState({
    guestName: "",
    country: "Монгол",
    rating: 0,
    comment: "",
    roomName: "Стандарт өрөө",
    stayDate: new Date().toISOString().split("T")[0],
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 320);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.rating === 0) { setError("Үнэлгээ сонгоно уу"); return; }
    if (form.comment.trim().length < 10) { setError("Сэтгэгдэл хамгийн багадаа 10 тэмдэгт байна"); return; }
    setSubmitting(true);
    try {
      await api.submitReview(form);
      setSubmitted(true);
      onSuccess();
      setTimeout(() => { setVisible(false); setTimeout(onClose, 320); }, 2200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Алдаа гарлаа");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ transition: "background 0.32s", background: visible ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0)" }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="relative w-full sm:max-w-lg bg-background border border-border shadow-2xl overflow-hidden"
        style={{
          transition: "transform 0.35s cubic-bezier(0.34,1.2,0.64,1), opacity 0.32s ease",
          transform: visible ? "translateY(0) scale(1)" : "translateY(60px) scale(0.97)",
          opacity: visible ? 1 : 0,
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-border">
          <div>
            <p className="text-primary text-xs tracking-[0.2em] uppercase mb-1">Таны дуу хоолой</p>
            <h3 className="font-serif text-2xl text-foreground font-medium">Сэтгэгдэл үлдээх</h3>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted rounded-sm transition-all duration-200"
          >
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
            <div style={{ animation: "popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both" }}>
              <CheckCircle size={56} className="text-primary mx-auto mb-5" strokeWidth={1.2} />
            </div>
            <h4 className="font-serif text-2xl text-foreground mb-2">Баярлалаа!</h4>
            <p className="text-muted-foreground text-sm">Таны сэтгэгдлийг амжилттай хүлээн авлаа.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-5 max-h-[75vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Нэр *</label>
                <input
                  name="guestName" value={form.guestName} onChange={handleChange} required minLength={2}
                  placeholder="Таны нэр"
                  className="w-full border border-border bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground/40"
                />
              </div>
              <div>
                <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Улс</label>
                <input
                  name="country" value={form.country} onChange={handleChange}
                  placeholder="Монгол"
                  className="w-full border border-border bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Өрөөний нэр</label>
              <input
                name="roomName" value={form.roomName} onChange={handleChange}
                placeholder="Стандарт өрөө"
                className="w-full border border-border bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground/40"
              />
            </div>

            <div>
              <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-2">Үнэлгээ *</label>
              <StarRating value={form.rating} onChange={(n) => setForm((p) => ({ ...p, rating: n }))} />
            </div>

            <div>
              <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Сэтгэгдэл *</label>
              <textarea
                name="comment" value={form.comment} onChange={handleChange} required minLength={10} rows={4}
                placeholder="Таны туршлага, сэтгэгдлийг хуваалцаарай..."
                className="w-full border border-border bg-background px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors resize-none placeholder:text-muted-foreground/40"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 px-4 py-2.5">
                {error}
              </p>
            )}

            <div className="flex gap-3 pt-1 pb-1">
              <Button type="button" variant="outline" onClick={handleClose} className="flex-1 rounded-none tracking-widest uppercase text-xs py-5">
                Болих
              </Button>
              <Button type="submit" disabled={submitting} className="flex-1 rounded-none tracking-widest uppercase text-xs py-5">
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Илгээж байна...
                  </span>
                ) : "Илгээх"}
              </Button>
            </div>
          </form>
        )}
      </div>

      <style>{`
        @keyframes popIn {
          0% { transform: scale(0.5); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export function Reviews() {
  const { data: reviews, isLoading, refetch } = useListReviews();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section id="reviews" className="py-24 md:py-32 bg-muted/20 border-t border-border">
      <div className="container mx-auto px-4 md:px-6">
        {/* Section header */}
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-primary text-sm tracking-[0.2em] uppercase mb-4 font-medium">Үнэлгээ</span>
          <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground font-medium mb-6">
            Зочдын сэтгэгдэл
          </h2>
          <div className="w-24 h-[1px] bg-primary mb-0"></div>
        </div>

        {/* Reviews grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-16">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-primary/60"
                    style={{ animation: `bounce 1s ease-in-out ${i * 0.15}s infinite` }}
                  />
                ))}
              </div>
            </div>
          ) : reviews && reviews.length > 0 ? (
            reviews.map((review) => <ReviewCard key={review.id} review={review} />)
          ) : (
            <div className="col-span-full text-center py-12 text-muted-foreground text-sm">
              Одоогоор сэтгэгдэл байхгүй. Та эхний сэтгэгдлийг үлдээгч!
            </div>
          )}
        </div>

        {/* Write review button */}
        <div className="flex justify-center mt-14">
          <button
            onClick={() => setModalOpen(true)}
            className="group inline-flex items-center gap-3 px-8 py-4 border border-primary/50 text-foreground text-sm tracking-widest uppercase hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
          >
            <PenLine
              size={16}
              className="transition-transform duration-300 group-hover:rotate-[-8deg]"
            />
            Сэтгэгдэл үлдээх
          </button>
        </div>
      </div>

      {modalOpen && (
        <ReviewModal
          onClose={() => setModalOpen(false)}
          onSuccess={() => refetch()}
        />
      )}

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </section>
  );
}