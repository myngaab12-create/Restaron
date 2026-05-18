import { Router } from "express";
import { db } from "@workspace/db";
import { roomsTable } from "@workspace/db";
import { eq, like, lte, gte, and, count } from "drizzle-orm";

const router = Router();

router.get("/rooms", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 20);
  const offset = (page - 1) * limit;
  const search = String(req.query.search || "");
  const category = req.query.category as string | undefined;
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const available = req.query.available !== undefined ? req.query.available === "true" : undefined;

  const conditions = [];
  if (search) conditions.push(like(roomsTable.name, `%${search}%`));
  if (category) conditions.push(eq(roomsTable.category, category));
  if (minPrice !== undefined) conditions.push(gte(roomsTable.pricePerNight, String(minPrice)));
  if (maxPrice !== undefined) conditions.push(lte(roomsTable.pricePerNight, String(maxPrice)));
  if (available !== undefined) conditions.push(eq(roomsTable.available, available));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const [total] = await db.select({ count: count() }).from(roomsTable).where(whereClause);
  const rooms = await db.select().from(roomsTable).where(whereClause).orderBy(roomsTable.id).limit(limit).offset(offset);
  const result = rooms.map((r) => ({ ...r, pricePerNight: Number(r.pricePerNight) }));

  if (req.query.page || req.query.limit || req.query.search || req.query.category) {
    res.json({ data: result, total: Number(total.count), page, limit, pages: Math.ceil(Number(total.count) / limit) });
  } else {
    res.json(result);
  }
});

router.get("/rooms/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const room = await db.select().from(roomsTable).where(eq(roomsTable.id, id)).limit(1);
  if (!room.length) { res.status(404).json({ error: "Room not found" }); return; }
  res.json({ ...room[0], pricePerNight: Number(room[0].pricePerNight) });
});

export default router;
