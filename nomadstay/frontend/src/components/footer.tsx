import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground py-16 border-t border-secondary-border">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <h2 className="font-serif text-3xl tracking-widest uppercase mb-6 text-white">Nomadstay</h2>
            <p className="text-secondary-foreground/60 font-light max-w-sm leading-relaxed">
              Тансаг амгалант — Нүүдлийн зан заншлын оюун санааг агуулсан орчин үеийн тансаглал.
            </p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest text-secondary-foreground/40 mb-6">Холбоосууд</h3>
            <ul className="space-y-4">
              <li><a href="#hero" className="text-sm tracking-wide hover:text-white transition-colors">Нүүр</a></li>
              <li><a href="#rooms" className="text-sm tracking-wide hover:text-white transition-colors">Өрөөнүүд</a></li>
              <li><a href="#food" className="text-sm tracking-wide hover:text-white transition-colors">Хоол</a></li>
              <li><a href="#about" className="text-sm tracking-wide hover:text-white transition-colors">Тухай</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest text-secondary-foreground/40 mb-6">Сошиал</h3>
            <ul className="space-y-4">
              <li><a href="#" className="text-sm tracking-wide hover:text-white transition-colors">Instagram</a></li>
              <li><a href="#" className="text-sm tracking-wide hover:text-white transition-colors">Facebook</a></li>
              <li><a href="#" className="text-sm tracking-wide hover:text-white transition-colors">Twitter</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-secondary-border/30 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-secondary-foreground/40 tracking-wider">
          <p>&copy; {new Date().getFullYear()} Nomadstay. Бүх эрх хуулиар хамгаалагдсан.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-white transition-colors">Үйлчилгээний нөхцөл</a>
            <a href="#" className="hover:text-white transition-colors">Нууцлалын бодлого</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
