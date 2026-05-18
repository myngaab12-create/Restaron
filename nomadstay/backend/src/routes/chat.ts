import { Router } from "express";
import { db } from "@workspace/db";
import { chatMessages } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

router.get("/chat/messages", async (_req, res) => {
  try {
    const msgs = await db.select().from(chatMessages).orderBy(desc(chatMessages.createdAt)).limit(100);
    res.json(msgs.reverse().map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })));
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.post("/chat/messages", async (req, res) => {
  try {
    const schema = z.object({
      senderRole: z.enum(["admin", "barmen"]),
      senderName: z.string().min(1),
      content: z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Мэдээлэл буруу" }); return; }
    const result = await db.insert(chatMessages).values(parsed.data);
    const insertId = Number((result as any)[0].insertId);
    const [msg] = await db.select().from(chatMessages).where(eq(chatMessages.id, insertId)).limit(1);
    res.status(201).json({ ...msg, createdAt: msg.createdAt.toISOString() });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export default router;