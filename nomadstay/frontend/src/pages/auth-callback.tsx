import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";

export default function AuthCallback() {
  const [, navigate] = useLocation();
  const { login } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const name = params.get("name");
    const email = params.get("email");
    const role = params.get("role") as "admin" | "barmen" | "user";
    const id = params.get("id");

    if (token && name && email && role && id) {
      login(token, { id: Number(id), name, email, role: role as any });
      if (role === "admin") navigate("/admin");
      else if (role === "barmen") navigate("/barmen");
      else navigate("/dashboard");
    } else {
      navigate("/?error=login_failed");
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground tracking-widest uppercase">Google-ээр нэвтэрч байна...</p>
      </div>
    </div>
  );
}