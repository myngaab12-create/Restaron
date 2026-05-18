export function About() {
  return (
    <section id="about" className="py-24 md:py-32 bg-background border-t border-border">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1 relative">
            <div className="aspect-[3/4] relative overflow-hidden bg-muted/20">
              <img 
                src="/about-image.png" 
                alt="Nomadstay Interior" 
                className="w-full h-full object-cover"
              />
              {/* Decorative frame */}
              <div className="absolute inset-4 border border-primary/30 pointer-events-none"></div>
            </div>
            <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-primary/10 -z-10 hidden md:block"></div>
            <div className="absolute -top-8 -left-8 w-48 h-48 border border-border -z-10 hidden md:block"></div>
          </div>
          
          <div className="order-1 lg:order-2 flex flex-col items-start text-left">
            <span className="text-primary text-sm tracking-[0.2em] uppercase mb-4 font-medium">
              Бидний тухай
            </span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground font-medium mb-8 leading-tight">
              Nomadstay-ийн тухай
            </h2>
            
            <div className="space-y-6 text-muted-foreground font-light leading-relaxed text-lg">
              <p>
                Нүүдэлчин ахуйн эрх чөлөөт мэдрэмж, орчин үеийн тансаг зэрэглэлийн үйлчилгээтэй төгс хосолсон газар. Бид танд зөвхөн байрлах газар бус, амьдралын нэгэн мартагдашгүй туршлагыг санал болгож байна.
              </p>
              <p>
                Алтайн сүрлэг уулс, говийн уудам тал шиг цэлгэр, уужуу сэтгэлээр таныг угтан авах болно. Интерьерийн шийдэл бүр нь Монголчуудын уламжлалт гар урлал, өв соёлыг орчин үеийн минималист хэв маягтай уусган шингээсэн.
              </p>
              <p>
                Байгалийн гэрэл, алтан шаргал өнгө, зөөлөн торгон хөшиг, хар лакан тавилга—энэ бүхэн танд жинхэнэ тайвшралыг бэлэглэх болно.
              </p>
            </div>
            
            <div className="mt-12 flex items-center space-x-6">
              <div className="w-16 h-[1px] bg-primary"></div>
              <span className="font-serif text-xl italic text-foreground">Амгалан тайван байдал</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
