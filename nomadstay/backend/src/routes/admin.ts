import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, roomsTable, bookingsTable, foodMenuTable, foodOrdersTable, reviewsTable } from "@workspace/db";
import { eq, like, or, desc, asc, count } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";

const router = Router();

router.get("/stats", async (req, res) => {
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [roomCount] = await db.select({ count: count() }).from(roomsTable);
  const [bookingCount] = await db.select({ count: count() }).from(bookingsTable);
  const [orderCount] = await db.select({ count: count() }).from(foodOrdersTable);
  const recentBookings = await db.select().from(bookingsTable).orderBy(desc(bookingsTable.createdAt)).limit(5);
  const recentOrders = await db.select().from(foodOrdersTable).orderBy(desc(foodOrdersTable.createdAt)).limit(5);
  res.json({ users: Number(userCount.count), rooms: Number(roomCount.count), bookings: Number(bookingCount.count), orders: Number(orderCount.count), recentBookings, recentOrders });
});

router.get("/users", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const offset = (page - 1) * limit;
  const search = String(req.query.search || "");
  const whereClause = search ? or(like(usersTable.name, `%${search}%`), like(usersTable.email, `%${search}%`)) : undefined;
  const [total] = await db.select({ count: count() }).from(usersTable).where(whereClause);
  const users = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, createdAt: usersTable.createdAt }).from(usersTable).where(whereClause).orderBy(desc(usersTable.createdAt)).limit(limit).offset(offset);
  res.json({ data: users, total: Number(total.count), page, limit, pages: Math.ceil(Number(total.count) / limit) });
});

router.post("/users", async (req, res) => {
  const schema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6), role: z.enum(["admin", "user", "barmen"]).default("user") });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Мэдээлэл буруу" }); return; }
  const { name, email, password, role } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await db.insert(usersTable).values({ name, email, passwordHash, role });
  const insertId = Number((result as any)[0].insertId);
  const [user] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, createdAt: usersTable.createdAt }).from(usersTable).where(eq(usersTable.id, insertId)).limit(1);
  res.status(201).json(user);
});

router.put("/users/:id", async (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({ name: z.string().min(2).optional(), role: z.enum(["admin", "user", "barmen"]).optional(), password: z.string().min(6).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Мэдээлэл буруу" }); return; }
  const updates: Record<string, unknown> = {};
  if (parsed.data.name) updates.name = parsed.data.name;
  if (parsed.data.role) updates.role = parsed.data.role;
  if (parsed.data.password) updates.passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await db.update(usersTable).set(updates).where(eq(usersTable.id, id));
  const [user] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role }).from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) { res.status(404).json({ error: "Хэрэглэгч олдсонгүй" }); return; }
  res.json(user);
});

router.delete("/users/:id", async (req, res) => {
  await db.delete(usersTable).where(eq(usersTable.id, Number(req.params.id)));
  res.json({ success: true });
});

router.get("/rooms", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const offset = (page - 1) * limit;
  const search = String(req.query.search || "");
  const whereClause = search ? like(roomsTable.name, `%${search}%`) : undefined;
  const [total] = await db.select({ count: count() }).from(roomsTable).where(whereClause);
  const rooms = await db.select().from(roomsTable).where(whereClause).orderBy(asc(roomsTable.id)).limit(limit).offset(offset);
  res.json({ data: rooms, total: Number(total.count), page, limit, pages: Math.ceil(Number(total.count) / limit) });
  router.get("/users/:id/details", async (req, res) => {
  const id = Number(req.params.id);
  const [user] = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role, createdAt: usersTable.createdAt }).from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) { res.status(404).json({ error: "Хэрэглэгч олдсонгүй" }); return; }
  const bookings = await db.select().from(bookingsTable).where(eq(bookingsTable.guestEmail, user.email));
  const foodOrders = await db.select().from(foodOrdersTable).where(eq(foodOrdersTable.guestEmail, user.email));
  res.json({ user, bookings: bookings.map(b => ({ ...b, totalPrice: Number(b.totalPrice), createdAt: b.createdAt.toISOString() })), foodOrders: foodOrders.map(o => ({ ...o, totalPrice: Number(o.totalPrice), createdAt: o.createdAt.toISOString() })) });
});
});

router.post("/rooms", async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    nameEn: z.string().optional(),
    description: z.string().min(1),
    pricePerNight: z.coerce.number(),
    imageUrl: z.string().url(),
    capacity: z.coerce.number().default(2),
    size: z.coerce.number().default(30),
    category: z.string().default("standard"),
    available: z.boolean().default(true),
    amenities: z.array(z.string()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Мэдээлэл буруу" }); return; }
  const { amenities, ...rest } = parsed.data;
  const result = await db.insert(roomsTable).values({
    ...rest,
    nameEn: rest.nameEn || rest.name,
    pricePerNight: String(rest.pricePerNight),
    amenities: amenities || [],
    images: [],
  });
  const insertId = Number((result as any)[0].insertId);
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, insertId)).limit(1);
  res.status(201).json(room);
});

router.put("/rooms/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.update(roomsTable).set(req.body).where(eq(roomsTable.id, id));
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, id)).limit(1);
  if (!room) { res.status(404).json({ error: "Өрөө олдсонгүй" }); return; }
  res.json(room);
});

router.delete("/rooms/:id", async (req, res) => {
  await db.delete(roomsTable).where(eq(roomsTable.id, Number(req.params.id)));
  res.json({ success: true });
});

router.get("/bookings", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const offset = (page - 1) * limit;
  const search = String(req.query.search || "");
  const conditions = [];
  if (search) conditions.push(or(like(bookingsTable.guestName, `%${search}%`), like(bookingsTable.guestEmail, `%${search}%`)));
  const whereClause = conditions.length > 0 ? conditions[0] : undefined;
  const [total] = await db.select({ count: count() }).from(bookingsTable).where(whereClause);
  const bookings = await db.select().from(bookingsTable).where(whereClause).orderBy(desc(bookingsTable.createdAt)).limit(limit).offset(offset);
  res.json({ data: bookings, total: Number(total.count), page, limit, pages: Math.ceil(Number(total.count) / limit) });
});

router.put("/bookings/:id", async (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({ status: z.enum(["pending", "confirmed", "cancelled", "completed"]) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Status буруу" }); return; }
  await db.update(bookingsTable).set(parsed.data).where(eq(bookingsTable.id, id));
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking) { res.status(404).json({ error: "Захиалга олдсонгүй" }); return; }
  res.json(booking);
});

router.delete("/bookings/:id", async (req, res) => {
  await db.delete(bookingsTable).where(eq(bookingsTable.id, Number(req.params.id)));
  res.json({ success: true });
});

router.get("/food", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const offset = (page - 1) * limit;
  const search = String(req.query.search || "");
  const whereClause = search ? like(foodMenuTable.name, `%${search}%`) : undefined;
  const [total] = await db.select({ count: count() }).from(foodMenuTable).where(whereClause);
  const items = await db.select().from(foodMenuTable).where(whereClause).orderBy(asc(foodMenuTable.id)).limit(limit).offset(offset);
  res.json({ data: items, total: Number(total.count), page, limit, pages: Math.ceil(Number(total.count) / limit) });
});

router.post("/food", async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    nameEn: z.string().optional(),
    description: z.string().min(1),
    price: z.coerce.number(),
    category: z.string(),
    imageUrl: z.string().url(),
    available: z.boolean().default(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Мэдээлэл буруу" }); return; }
  const result = await db.insert(foodMenuTable).values({
    ...parsed.data,
    nameEn: parsed.data.nameEn || parsed.data.name,
    price: String(parsed.data.price),
  });
  const insertId = Number((result as any)[0].insertId);
  const [item] = await db.select().from(foodMenuTable).where(eq(foodMenuTable.id, insertId)).limit(1);
  res.status(201).json(item);
});

router.put("/food/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.update(foodMenuTable).set(req.body).where(eq(foodMenuTable.id, id));
  const [item] = await db.select().from(foodMenuTable).where(eq(foodMenuTable.id, id)).limit(1);
  if (!item) { res.status(404).json({ error: "Хоол олдсонгүй" }); return; }
  res.json(item);
});

router.delete("/food/:id", async (req, res) => {
  await db.delete(foodMenuTable).where(eq(foodMenuTable.id, Number(req.params.id)));
  res.json({ success: true });
});

router.get("/reviews", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const offset = (page - 1) * limit;
  const [total] = await db.select({ count: count() }).from(reviewsTable);
  const reviews = await db.select().from(reviewsTable).limit(limit).offset(offset);
  res.json({ data: reviews, total: Number(total.count), page, limit, pages: Math.ceil(Number(total.count) / limit) });
});

router.delete("/reviews/:id", async (req, res) => {
  await db.delete(reviewsTable).where(eq(reviewsTable.id, Number(req.params.id)));
  res.json({ success: true });
});

export default router;