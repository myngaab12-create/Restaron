import { Router } from "express";
import bcrypt from "bcryptjs";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken, requireAuth } from "../middlewares/auth";
import { z } from "zod";

const router = Router();
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
const googleOAuthConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_CALLBACK_URL
);

// ── Google OAuth Strategy ──────────────────────────────────────────
if (googleOAuthConfigured) {
  passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        const name = profile.displayName || "Google User";
        if (!email) return done(new Error("Google акаунтаас email олдсонгүй"));

        let [user] = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.email, email))
          .limit(1);

        if (!user) {
          const result = await db.insert(usersTable).values({
            name,
            email,
            passwordHash: "",
            role: "user",
          });
          const newId = Number((result as any)[0].insertId);
          [user] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.id, newId))
            .limit(1);
        }

        return done(null, user);
      } catch (err) {
        return done(err as Error);
      }
    }
  )
  );
}

// ── Google OAuth Routes ────────────────────────────────────────────
router.get(
  "/auth/google",
  (req, res, next) => {
    if (!googleOAuthConfigured) {
      res.status(503).json({ error: "Google OAuth is not configured" });
      return;
    }
    next();
  },
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

router.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${frontendUrl}/?error=google_failed`,
  }),
  (req, res) => {
    const user = req.user as any;
    const token = signToken({
      userId: (user as any).id,
      email: (user as any).email,
      role: (user as any).role,
    });
    // Frontend-д token болон user мэдээллийг URL-ээр дамжуулна
    res.redirect(
      `${frontendUrl}/auth/callback?token=${token}&name=${encodeURIComponent(user.name)}&email=${encodeURIComponent(user.email)}&role=${user.role}&id=${user.id}`
    );
  }
);

// ── Register ───────────────────────────────────────────────────────
const registerSchema = z.object({
  name: z.string().min(2, "Нэр хамгийн багадаа 2 тэмдэгт байх ёстой"),
  email: z.string().email("И-мэйл формат буруу байна"),
  password: z.string().min(6, "Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/auth/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Мэдээлэл буруу байна", details: parsed.error.issues });
    return;
  }
  const { name, email, password } = parsed.data;
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Энэ и-мэйл бүртгэлтэй байна" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const insertResult = await db.insert(usersTable).values({ name, email, passwordHash, role: "user" });
  const newUserId = Number((insertResult as any)[0].insertId);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, newUserId)).limit(1);
  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// ── Login ──────────────────────────────────────────────────────────
router.post("/auth/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Мэдээлэл буруу байна" });
    return;
  }
  const { email, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) {
    res.status(401).json({ error: "И-мэйл эсвэл нууц үг буруу байна" });
    return;
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "И-мэйл эсвэл нууц үг буруу байна" });
    return;
  }
  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// ── Me ─────────────────────────────────────────────────────────────
router.get("/auth/me", requireAuth, async (req, res) => {
  const userId = Number(req.user!.userId);
  const [user] = await db.select({
    id: usersTable.id, name: usersTable.name, email: usersTable.email,
    role: usersTable.role, createdAt: usersTable.createdAt,
  }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "Хэрэглэгч олдсонгүй" }); return; }
  res.json(user);
});

export default router;
