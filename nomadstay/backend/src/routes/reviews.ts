import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

router.get("/reviews", async (req, res) => {
  const reviews = await db.select().from(reviewsTable).orderBy(reviewsTable.id);
  res.json(reviews);
});

const CreateReviewBody = z.object({
  guestName: z.string().min(2),
  country: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10),
  roomName: z.string().min(1),
  stayDate: z.string().min(1),
  avatarUrl: z.string().url().optional().or(z.literal("")),
});

router.post("/reviews", async (req, res) => {
  const parsed = CreateReviewBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Мэдээлэл буруу байна" }); return; }
  const { guestName, country, rating, comment, roomName, stayDate, avatarUrl } = parsed.data;
  const result = await db.insert(reviewsTable).values({ guestName, country, rating, comment, roomName, stayDate, avatarUrl: avatarUrl || null });
  const insertId = Number((result as any)[0].insertId);
  const [review] = await db.select().from(reviewsTable).where(eq(reviewsTable.id, insertId)).limit(1);
  res.status(201).json(review);
});

export default router;
