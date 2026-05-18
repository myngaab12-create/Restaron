export function Hero() {
  return (
    <section id="hero" className="relative h-screen w-full flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        {/* Fallback gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, #1a1208 0%, #2c1f0a 25%, #3d2b10 50%, #1e1506 75%, #0d0b06 100%)",
          }}
        />
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 object-cover w-full h-full"
          style={{ opacity: 0, transition: "opacity 1.5s ease" }}
          onCanPlay={(e) => {
            const v = e.currentTarget as HTMLVideoElement;
            v.style.opacity = "1";
          }}
          onLoadedData={(e) => {
            const v = e.currentTarget as HTMLVideoElement;
            v.style.opacity = "1";
          }}
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        {/* Overlays */}
        <div className="absolute inset-0 bg-black/50" />
        {/* Small bottom fade — зөвхөн доод ирмэгт бага зэрэг */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/60 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 md:px-6 text-center">
        {/* Дээд бичиг */}
        <p className="text-primary/80 text-xs md:text-sm tracking-[0.4em] uppercase mb-6 font-medium">
          Монгол · Тансаг · Нүүдэлчин
        </p>

        {/* Гол нэр */}
        <h1 className="font-serif text-6xl md:text-8xl lg:text-[10rem] text-white font-medium tracking-tight mb-8 leading-none">
          Nomadstay
        </h1>

        {/* Товч */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth" })}
            className="px-10 py-4 bg-primary text-primary-foreground text-xs tracking-[0.25em] uppercase font-medium hover:bg-primary/90 transition-all duration-300 hover:shadow-lg hover:shadow-primary/30"
          >
            Өрөө захиалах
          </button>
          <button
            onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
            className="px-10 py-4 border border-white/40 text-white text-xs tracking-[0.25em] uppercase font-medium hover:bg-white/10 hover:border-white/70 transition-all duration-300 backdrop-blur-sm"
          >
            Дэлгэрэнгүй
          </button>
        </div>

      </div>

    </section>
  );
}
