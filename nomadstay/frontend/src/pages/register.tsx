import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Link } from "wouter";
import { Eye, EyeOff, Hotel } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast({ title: "Нууц үг таарахгүй байна", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await api.register({ name, email, phone, password });
      login(res.token, res.user);
      toast({ title: "Амжилттай бүртгүүллээ!", description: `Тавтай морил, ${res.user.name}` });
      navigate("/dashboard");
    } catch (err: unknown) {
      toast({
        title: "Алдаа гарлаа",
        description: err instanceof Error ? err.message : "Бүртгүүлэх явцад алдаа гарлаа",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <Hotel className="w-8 h-8 text-primary" />
            <span className="font-serif text-2xl tracking-widest uppercase font-bold">Nomadstay</span>
          </Link>
          <h1 className="font-serif text-3xl font-medium mb-2">Бүртгүүлэх</h1>
          <p className="text-muted-foreground text-sm">Шинэ бүртгэл үүсгэх</p>
        </div>

        <div className="border border-border p-8 rounded-none bg-card">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm tracking-widest uppercase">Нэр</Label>
              <Input
                id="name"
                placeholder="Таны нэр"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                className="rounded-none h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm tracking-widest uppercase">И-мэйл</Label>
              <Input
                id="email"
                type="email"
                placeholder="tanar@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-none h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm tracking-widest uppercase">Утасны дугаар</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="99999999"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                minLength={8}
                className="rounded-none h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm tracking-widest uppercase">Нууц үг</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  placeholder="Хамгийн багадаа 6 тэмдэгт"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="rounded-none h-12 pr-12"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm" className="text-sm tracking-widest uppercase">Нууц үг давтах</Label>
              <Input
                id="confirm"
                type={showPass ? "text" : "password"}
                placeholder="Нууц үгийг дахин оруулна уу"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                className="rounded-none h-12"
              />
            </div>

            <Button type="submit" className="w-full h-12 rounded-none tracking-widest uppercase" disabled={loading}>
              {loading ? "Бүртгүүлж байна..." : "Бүртгүүлэх"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Бүртгэлтэй юу?{" "}
            <Link href="/login" className="text-primary hover:underline font-medium">
              Нэвтрэх
            </Link>
          </div>
        </div>

        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Нүүр хуудас руу буцах
          </Link>
        </div>
      </div>
    </div>
  );
}
