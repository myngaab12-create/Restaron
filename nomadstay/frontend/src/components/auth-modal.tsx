import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { X, Eye, EyeOff } from "lucide-react";
import { Button } from "./ui/button";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { API_BASE } from "@/lib/config";

type Tab = "login" | "register";

interface AuthModalProps {
  initialTab?: Tab;
  onClose: () => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

function SocialButtons({ label }: { label: string }) {
  return (
    <div className="space-y-2.5">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-background px-3 text-muted-foreground tracking-widest uppercase">{label}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => { window.location.href = `${API_BASE}/auth/google`; }}
        className="w-full flex items-center justify-center gap-2 h-11 border border-border hover:border-primary/50 hover:bg-muted/40 transition-all duration-200 text-xs text-foreground font-medium"
        title="Google-ээр нэвтрэх"
      >
        <GoogleIcon />
        <span>Google</span>
      </button>
    </div>
  );
}

export function AuthModal({ initialTab = "login", onClose }: AuthModalProps) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [visible, setVisible] = useState(false);
  const [sliding, setSliding] = useState(false);
  const [slideDir, setSlideDir] = useState<"left" | "right">("right");

  const { login } = useAuth();
  const [, navigate] = useLocation();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [showRegPass, setShowRegPass] = useState(false);

  const portalRef = useRef<HTMLDivElement | null>(null);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    portalRef.current = el;
    setPortalReady(true);
    return () => {
      document.body.removeChild(el);
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
    document.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 300);
  };

  const switchTab = (next: Tab) => {
    if (next === tab || sliding) return;
    setSlideDir(next === "register" ? "left" : "right");
    setSliding(true);
    setTimeout(() => {
      setTab(next);
      setLoginError("");
      setRegError("");
      setSliding(false);
    }, 200);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await api.login({ email: loginEmail, password: loginPassword });
      login(res.token, res.user);
      setVisible(false);
      setTimeout(() => {
        onClose();
        if (res.user.role === "admin") navigate("/admin");
        else if (res.user.role === "barmen") navigate("/barmen");
        else navigate("/dashboard");
      }, 300);
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : "Нэвтрэх явцад алдаа гарлаа");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    if (regPassword !== regConfirm) { setRegError("Нууц үг таарахгүй байна"); return; }
    if (regPassword.length < 6) { setRegError("Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой"); return; }
    setRegLoading(true);
    try {
      const res = await api.register({ name: regName, email: regEmail, phone: regPhone, password: regPassword });
      login(res.token, res.user);
      setVisible(false);
      setTimeout(() => {
        onClose();
        navigate("/dashboard");
      }, 300);
    } catch (err: unknown) {
      setRegError(err instanceof Error ? err.message : "Бүртгүүлэх явцад алдаа гарлаа");
    } finally {
      setRegLoading(false);
    }
  };

  const inputClass = "w-full border border-border bg-background px-4 h-12 text-sm focus:outline-none focus:border-primary transition-colors placeholder:text-muted-foreground/40";

  if (!portalReady || !portalRef.current) return null;

  const content = (
    <div
      className="fixed inset-0 overflow-y-auto"
      style={{
        zIndex: 9999,
        transition: "background 0.3s ease",
        background: visible ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0)",
      }}
    >
      <div
        className="flex min-h-full items-center justify-center px-4 py-8"
        onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
      >
        <div
          className="relative w-full max-w-md bg-background border border-border shadow-2xl"
          style={{
            transition: "transform 0.32s cubic-bezier(0.34,1.1,0.64,1), opacity 0.28s ease",
            transform: visible ? "translateY(0) scale(1)" : "translateY(32px) scale(0.96)",
            opacity: visible ? 1 : 0,
          }}
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted rounded-sm transition-all duration-200"
          >
            <X size={17} />
          </button>

          {/* Logo */}
          <div className="text-center pt-8 pb-5 px-8">
            <span className="font-serif text-xl tracking-widest uppercase font-bold text-foreground">
              Nomadstay
            </span>
            <div className="w-8 h-[1px] bg-primary mx-auto mt-3" />
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border mx-8 mb-6">
            {(["login", "register"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                className={`flex-1 py-3 text-xs tracking-widest uppercase font-medium transition-all duration-200 relative ${
                  tab === t ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "login" ? "Нэвтрэх" : "Бүртгүүлэх"}
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary transition-transform duration-300 origin-left"
                  style={{ transform: tab === t ? "scaleX(1)" : "scaleX(0)" }}
                />
              </button>
            ))}
          </div>

          {/* Form */}
          <div
            className="px-8 pb-8"
            style={{
              transition: "transform 0.2s ease, opacity 0.2s ease",
              transform: sliding ? `translateX(${slideDir === "left" ? "-20px" : "20px"})` : "translateX(0)",
              opacity: sliding ? 0 : 1,
            }}
          >
            {tab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">И-мэйл</label>
                  <input
                    type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                    required placeholder="tanar@email.com" className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Нууц үг</label>
                  <div className="relative">
                    <input
                      type={showLoginPass ? "text" : "password"} value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)} required
                      placeholder="••••••••" className={`${inputClass} pr-12`}
                    />
                    <button type="button" onClick={() => setShowLoginPass(!showLoginPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showLoginPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                {loginError && (
                  <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 px-3 py-2">
                    {loginError}
                  </p>
                )}
                <Button type="submit" disabled={loginLoading} className="w-full h-12 rounded-none tracking-widest uppercase text-sm mt-1">
                  {loginLoading
                    ? <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />Нэвтэрч байна...</span>
                    : "Нэвтрэх"}
                </Button>

                <SocialButtons label="эсвэл" />

                <p className="text-center text-xs text-muted-foreground pt-1">
                  Бүртгэлгүй юу?{" "}
                  <button type="button" onClick={() => switchTab("register")} className="text-primary hover:underline font-medium">Бүртгүүлэх</button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Нэр</label>
                  <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)}
                    required minLength={2} placeholder="Таны нэр" className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">И-мэйл</label>
                  <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)}
                    required placeholder="tanar@email.com" className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Утасны дугаар</label>
                  <input type="tel" value={regPhone} onChange={(e) => setRegPhone(e.target.value)}
                    required minLength={8} placeholder="99999999" className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Нууц үг</label>
                  <div className="relative">
                    <input type={showRegPass ? "text" : "password"} value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)} required minLength={6}
                      placeholder="Хамгийн багадаа 6 тэмдэгт" className={`${inputClass} pr-12`} />
                    <button type="button" onClick={() => setShowRegPass(!showRegPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showRegPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5">Нууц үг давтах</label>
                  <input type={showRegPass ? "text" : "password"} value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)} required
                    placeholder="Нууц үгийг дахин оруулна уу" className={inputClass} />
                </div>
                {regError && (
                  <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 px-3 py-2">
                    {regError}
                  </p>
                )}
                <Button type="submit" disabled={regLoading} className="w-full h-12 rounded-none tracking-widest uppercase text-sm mt-1">
                  {regLoading
                    ? <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />Бүртгүүлж байна...</span>
                    : "Бүртгүүлэх"}
                </Button>

                <SocialButtons label="эсвэл" />

                <p className="text-center text-xs text-muted-foreground pt-1">
                  Бүртгэлтэй юу?{" "}
                  <button type="button" onClick={() => switchTab("login")} className="text-primary hover:underline font-medium">Нэвтрэх</button>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(content, portalRef.current);
}
