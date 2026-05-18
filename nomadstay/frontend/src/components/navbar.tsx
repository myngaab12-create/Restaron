import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, User, LayoutDashboard, LogOut, ShieldCheck, Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";
import { useAuth } from "@/lib/auth";
import { AuthModal } from "./auth-modal";

function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem("nomadstay-dark-mode");
    if (saved !== null) return saved === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("nomadstay-dark-mode", String(isDark));
  }, [isDark]);

  return { isDark, toggle: () => setIsDark((v) => !v) };
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [authModal, setAuthModal] = useState<"login" | "register" | null>(null);
  const { user, logout, isLoggedIn, isAdmin } = useAuth();
  const [, navigate] = useLocation();
  const { isDark, toggle } = useDarkMode();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const close = () => setShowUserMenu(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const navLinks = [
    { name: "Нүүр", href: "#hero" },
    { name: "Өрөөнүүд", href: "#rooms" },
    { name: "Хоол", href: "#food" },
    { name: "Тухай", href: "#about" },
    { name: "Холбоо барих", href: "#contact" },
  ];

  const textClass = isScrolled ? "text-foreground/80" : "text-white/90";
  const logoClass = isScrolled ? "text-foreground" : "text-white";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-sm border-b border-border shadow-sm py-4"
          : "bg-transparent py-6"
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <span className={`font-serif text-2xl tracking-widest uppercase font-bold transition-colors ${logoClass}`}>
              Nomadstay
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className={`text-sm tracking-widest uppercase transition-colors hover:text-primary ${textClass}`}
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Desktop Right: Auth + Dark Mode */}
          <div className="hidden md:flex items-center gap-3">
            {isLoggedIn ? (
              <div className="relative" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className={`flex items-center gap-2 text-sm tracking-widest uppercase transition-colors hover:text-primary ${textClass}`}
                >
                  <User className="w-4 h-4" />
                  {user?.name}
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border shadow-lg z-50">
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-muted transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-primary" />
                        Админ самбар
                      </Link>
                    )}
                    <Link
                      href="/dashboard"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-muted transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Хяналтын самбар
                    </Link>
                    <button
                      onClick={() => { logout(); setShowUserMenu(false); navigate("/"); }}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-muted transition-colors text-red-500"
                    >
                      <LogOut className="w-4 h-4" />
                      Гарах
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`rounded-none tracking-widest uppercase text-xs ${
                    isScrolled ? "text-foreground hover:bg-muted" : "text-white hover:bg-white/10"
                  }`}
                  onClick={() => setAuthModal("login")}
                >
                  Нэвтрэх
                </Button>
                <Button
                  variant={isScrolled ? "default" : "outline"}
                  size="sm"
                  className={`rounded-none tracking-widest uppercase text-xs ${
                    isScrolled
                      ? ""
                      : "bg-transparent text-white border-white hover:bg-white hover:text-black"
                  }`}
                  onClick={() => setAuthModal("register")}
                >
                  Захиалах
                </Button>
              </>
            )}

            {/* Dark Mode Toggle — far right */}
            <button
              onClick={toggle}
              className={`ml-1 p-1.5 rounded-sm transition-colors hover:bg-white/10 ${isScrolled ? "hover:bg-muted text-foreground/70 hover:text-foreground" : "text-white/70 hover:text-white"}`}
              title={isDark ? "Цайвар горим" : "Харанхуй горим"}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Mobile right side: dark toggle + hamburger */}
          <div className="md:hidden flex items-center gap-3">
            <button
              onClick={toggle}
              className={`p-1.5 transition-colors ${isScrolled ? "text-foreground/70" : "text-white/80"}`}
              title={isDark ? "Цайвар горим" : "Харанхуй горим"}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? (
                <X className={isScrolled ? "text-foreground" : "text-white"} />
              ) : (
                <Menu className={isScrolled ? "text-foreground" : "text-white"} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-background border-b border-border shadow-lg">
          <div className="flex flex-col py-4 px-4 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm tracking-widest uppercase text-foreground/80 hover:text-primary py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <div className="border-t border-border pt-2 space-y-2">
              {isLoggedIn ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2 text-sm py-2 text-foreground/80">
                      <ShieldCheck className="w-4 h-4 text-primary" /> Админ самбар
                    </Link>
                  )}
                  <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm py-2 text-foreground/80">
                    <LayoutDashboard className="w-4 h-4" /> Хяналтын самбар
                  </Link>
                  <button onClick={() => { logout(); setIsMobileMenuOpen(false); navigate("/"); }}
                    className="flex items-center gap-2 text-sm py-2 text-red-500">
                    <LogOut className="w-4 h-4" /> Гарах
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); setAuthModal("login"); }}
                    className="block text-sm tracking-widest uppercase py-2 text-foreground/80 text-left"
                  >
                    Нэвтрэх
                  </button>
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); setAuthModal("register"); }}
                    className="block text-sm tracking-widest uppercase py-2 text-primary text-left"
                  >
                    Бүртгүүлэх
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {authModal && (
        <AuthModal
          initialTab={authModal}
          onClose={() => setAuthModal(null)}
        />
      )}
    </nav>
  );
}
