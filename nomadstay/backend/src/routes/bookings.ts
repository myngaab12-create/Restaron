import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, roomsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

const CreateBookingBody = z.object({
  roomId: z.number().int().positive(),
  guestName: z.string().min(2),
  guestEmail: z.string().email(),
  guestPhone: z.string().optional().or(z.literal("")),
  checkIn: z.string(),
  checkOut: z.string(),
});

router.get("/bookings", async (req, res) => {
  const bookings = await db.select().from(bookingsTable).orderBy(bookingsTable.createdAt);
  res.json(bookings.map((b) => ({ ...b, totalPrice: Number(b.totalPrice), createdAt: b.createdAt.toISOString() })));
});

router.post("/bookings", async (req, res) => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid booking data" }); return; }
  const { roomId, guestName, guestEmail, guestPhone, checkIn, checkOut } = parsed.data;
  const room = await db.select().from(roomsTable).where(eq(roomsTable.id, roomId)).limit(1);
  if (!room.length) { res.status(404).json({ error: "Room not found" }); return; }
  const checkInDate = checkIn.substring(0, 10);
  const checkOutDate = checkOut.substring(0, 10);
  const nights = Math.max(1, Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24)));
  const totalPrice = (Number(room[0].pricePerNight) * nights).toFixed(2);
  const bookingInsert = await db.insert(bookingsTable).values({ roomId, guestName, guestEmail, guestPhone: guestPhone || null, checkIn: checkInDate, checkOut: checkOutDate, totalPrice, status: "confirmed" });
  const bookingId = Number((bookingInsert as any)[0].insertId);
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId)).limit(1);
  res.status(201).json({ ...booking, totalPrice: Number(booking.totalPrice), createdAt: booking.createdAt.toISOString() });
});

export default router;