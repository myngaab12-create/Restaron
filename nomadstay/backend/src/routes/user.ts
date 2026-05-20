import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, foodOrdersTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import bcrypt from "bcryptjs";

const router = Router();

router.get("/bookings", async (req, res) => {
  const bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.guestEmail, req.user!.email)).orderBy(desc(bookingsTable.createdAt));
  res.json(bookings.map((b) => ({ ...b, totalPrice: Number(b.totalPrice), createdAt: b.createdAt.toISOString() })));
});

router.get("/orders", async (req, res) => {
  const orders = await db.select().from(foodOrdersTable).where(eq(foodOrdersTable.guestEmail, req.user!.email)).orderBy(desc(foodOrdersTable.createdAt));
  res.json(orders.map((o) => ({ ...o, totalPrice: Number(o.totalPrice), createdAt: o.createdAt.toISOString() })));
});

router.put("/profile", async (req, res) => {
  const userId = Number(req.user!.userId);
  const schema = z.object({ name: z.string().min(2).optional(), currentPassword: z.string().optional(), newPassword: z.string().min(6).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Мэдээлэл буруу" }); return; }
  const updates: Record<string, unknown> = {};
  if (parsed.data.name) updates.name = parsed.data.name;
  if (parsed.data.currentPassword && parsed.data.newPassword) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!valid) { res.status(401).json({ error: "Одоогийн нууц үг буруу байна" }); return; }
    updates.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  }
  await db.update(usersTable).set(updates).where(eq(usersTable.id, userId));
  const [updated] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  res.json(updated);
});

export default router;
