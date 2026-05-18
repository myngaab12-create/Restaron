import { Router } from "express";
import { db, bookingsTable, foodOrdersTable, roomsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";

const router = Router();

router.get("/stats", async (_req, res) => {
  try {
    const bookings = await db.select().from(bookingsTable);
    const foodOrders = await db.select().from(foodOrdersTable);
    const activeBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "pending");
    const todayOrders = foodOrders.filter((o) => {
      if (!o.createdAt) return false;
      return new Date(o.createdAt).toDateString() === new Date().toDateString();
    });
    res.json({ totalBookings: bookings.length, activeBookings: activeBookings.length, totalFoodOrders: foodOrders.length, todayFoodOrders: todayOrders.length });
  } catch (err) {
    console.error("stats error:", err);
    res.status(500).json({ error: String(err) });
  }
});

router.get("/bookings", async (_req, res) => {
  try {
    const bookings = await db
      .select({ id: bookingsTable.id, guestName: bookingsTable.guestName, guestEmail: bookingsTable.guestEmail, guestPhone: bookingsTable.guestPhone, checkIn: bookingsTable.checkIn, checkOut: bookingsTable.checkOut, totalPrice: bookingsTable.totalPrice, status: bookingsTable.status, roomId: bookingsTable.roomId, createdAt: bookingsTable.createdAt, roomName: roomsTable.name, roomCategory: roomsTable.category })
      .from(bookingsTable)
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .orderBy(desc(bookingsTable.createdAt));
    const foodOrders = await db.select().from(foodOrdersTable);
    res.json(bookings.map((b) => ({ ...b, totalPrice: Number(b.totalPrice), createdAt: b.createdAt ? new Date(b.createdAt).toISOString() : "", foodOrders: foodOrders.filter((f) => f.guestName?.toLowerCase() === b.guestName?.toLowerCase()).map((f) => ({ ...f, totalPrice: String(f.totalPrice), createdAt: f.createdAt ? new Date(f.createdAt).toISOString() : "" })) })));
  } catch (err) {
    console.error("bookings error:", err);
    res.status(500).json({ error: String(err) });
  }
});

router.get("/food-orders", async (_req, res) => {
  try {
    const orders = await db.select().from(foodOrdersTable);
    res.json(orders.map((o) => ({ ...o, totalPrice: String(o.totalPrice), createdAt: o.createdAt ? new Date(o.createdAt).toISOString() : "" })));
  } catch (err) {
    console.error("food-orders error:", err);
    res.status(500).json({ error: String(err) });
  }
});

router.put("/food-orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.update(foodOrdersTable).set({ status: req.body.status }).where(eq(foodOrdersTable.id, id));
    const [updated] = await db.select().from(foodOrdersTable).where(eq(foodOrdersTable.id, id)).limit(1);
    res.json({ ...updated, totalPrice: String(updated.totalPrice), createdAt: updated.createdAt ? new Date(updated.createdAt).toISOString() : "" });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.put("/bookings/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.update(bookingsTable).set({ status: req.body.status }).where(eq(bookingsTable.id, id));
    const [updated] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
    res.json({ ...updated, totalPrice: Number(updated.totalPrice), createdAt: updated.createdAt ? new Date(updated.createdAt).toISOString() : "" });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export default router;