export function Contact() {
  return (
    <section id="contact" className="py-24 md:py-32 bg-background border-t border-border">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="flex flex-col items-start text-left">
            <span className="text-primary text-sm tracking-[0.2em] uppercase mb-4 font-medium">
              Байршил
            </span>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-foreground font-medium mb-12">
              Холбоо барих
            </h2>
            
            <div className="space-y-10 w-full">
              <div className="border-b border-border pb-6">
                <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Хаяг</h3>
                <p className="text-lg font-light leading-relaxed">
                  Сүхбаатар дүүрэг, 1-р хороо,<br />
                  Nomadstay Hotel Building,<br />
                  Улаанбаатар хот, Монгол Улс
                </p>
              </div>
              
              <div className="border-b border-border pb-6">
                <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">Утас</h3>
                <p className="text-xl font-serif tracking-wide">+976 7700 8800</p>
              </div>
              
              <div className="border-b border-border pb-6">
                <h3 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">И-мэйл</h3>
                <p className="text-lg font-light">info@nomadstay.mn</p>
              </div>
            </div>
          </div>
          
          <div className="relative aspect-square lg:aspect-auto lg:h-[600px] w-full bg-muted/20 overflow-hidden">
            <img 
              src="/contact-image.png" 
              alt="Nomadstay Exterior" 
              className="w-full h-full object-cover grayscale-[30%]"
            />
            {/* Minimalist Map Overlay Simulation */}
            <div className="absolute inset-0 bg-background/10 mix-blend-overlay"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
