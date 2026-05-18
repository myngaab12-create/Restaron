import { Router } from "express";
import { db } from "@workspace/db";
import { conversations, messages, roomsTable, bookingsTable, foodMenuTable } from "@workspace/db";
import { eq, like, lte, gte, and } from "drizzle-orm";
import OpenAI from "openai";
import type { ChatCompletionMessageParam, ChatCompletionTool } from "openai/resources/chat/completions";
import { z } from "zod";

const router = Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `Та Nomadstay зочид буудлын ухаалаг AI туслагч (агент) юм. Монгол хэлээр ярилцана уу.

Та зочдод дараах үйлдлүүдийг хийж чадна:
- Боломжтой өрөөнүүдийг хайх, харьцуулах
- Хоолны цэс харах, зөвлөх
- Өрөө захиалах (зочний мэдээлэл бүрэн байвал)
- Захиалгын мэдээлэл шалгах

Зочдод эелдэг, мэргэжлийн, дулаахан хандлагатай байна.`;

const TOOLS: ChatCompletionTool[] = [
  { type: "function", function: { name: "search_rooms", description: "Nomadstay-ийн боломжтой өрөөнүүдийг хайх", parameters: { type: "object", properties: { category: { type: "string", enum: ["standard", "deluxe", "suite", "villa"] }, min_price: { type: "number" }, max_price: { type: "number" }, search: { type: "string" } }, required: [] } } },
  { type: "function", function: { name: "get_food_menu", description: "Nomadstay-ийн хоолны цэсийг авах", parameters: { type: "object", properties: { category: { type: "string" } }, required: [] } } },
  { type: "function", function: { name: "create_booking", description: "Зочдын өрөөний захиалга үүсгэх", parameters: { type: "object", properties: { room_id: { type: "number" }, guest_name: { type: "string" }, guest_email: { type: "string" }, guest_phone: { type: "string" }, check_in: { type: "string" }, check_out: { type: "string" } }, required: ["room_id", "guest_name", "guest_email", "guest_phone", "check_in", "check_out"] } } },
  { type: "function", function: { name: "get_room_details", description: "Тодорхой өрөөний дэлгэрэнгүй мэдээлэл авах", parameters: { type: "object", properties: { room_id: { type: "number" } }, required: ["room_id"] } } },
];

async function executeTool(name: string, args: Record<string, unknown>): Promise<string> {
  try {
    switch (name) {
      case "search_rooms": {
        const conditions = [eq(roomsTable.available, true)];
        if (args.category) conditions.push(eq(roomsTable.category, String(args.category)));
        if (args.min_price) conditions.push(gte(roomsTable.pricePerNight, String(args.min_price)));
        if (args.max_price) conditions.push(lte(roomsTable.pricePerNight, String(args.max_price)));
        if (args.search) conditions.push(like(roomsTable.name, `%${args.search}%`));
        const rooms = await db.select().from(roomsTable).where(and(...conditions)).limit(5);
        if (rooms.length === 0) return "Таны шүүлтэд тохирох өрөө олдсонгүй.";
        return rooms.map((r) => `🏨 **${r.name}** (ID: ${r.id})\n- Ангилал: ${r.category}\n- Үнэ: ₮${Number(r.pricePerNight).toLocaleString()}/шөнө\n- Хүний тоо: ${r.capacity}\n- Талбай: ${r.size}м²`).join("\n\n");
      }
      case "get_food_menu": {
        const conditions = [eq(foodMenuTable.available, true)];
        if (args.category) conditions.push(like(foodMenuTable.category, `%${args.category}%`));
        const items = await db.select().from(foodMenuTable).where(and(...conditions)).limit(10);
        if (items.length === 0) return "Хоолны цэс олдсонгүй.";
        return items.map((i) => `🍽️ **${i.name}** — ₮${Number(i.price).toLocaleString()}\n${i.description}`).join("\n\n");
      }
      case "create_booking": {
        const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, Number(args.room_id))).limit(1);
        if (!room) return "Өрөө олдсонгүй.";
        if (!room.available) return "Уучлаарай, энэ өрөө одоогоор захиалагдсан байна.";
        const checkIn = String(args.check_in);
        const checkOut = String(args.check_out);
        const nights = Math.max(1, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)));
        const totalPrice = (Number(room.pricePerNight) * nights).toFixed(2);
        const aiBookingInsert = await db.insert(bookingsTable).values({ roomId: Number(args.room_id), guestName: String(args.guest_name), guestEmail: String(args.guest_email), guestPhone: String(args.guest_phone), checkIn, checkOut, totalPrice, status: "confirmed" });
        const aiBookingId = Number((aiBookingInsert as any)[0].insertId);
        return `✅ **Захиалга амжилттай!**\n📋 Дугаар: #${aiBookingId}\n🏨 Өрөө: ${room.name}\n👤 Зочин: ${args.guest_name}\n📅 ${checkIn} → ${checkOut}\n💰 Нийт: ₮${Number(totalPrice).toLocaleString()}`;
      }
      case "get_room_details": {
        const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, Number(args.room_id))).limit(1);
        if (!room) return "Өрөө олдсонгүй.";
        return `🏨 **${room.name}**\n- Үнэ: ₮${Number(room.pricePerNight).toLocaleString()}/шөнө\n- Хүний тоо: ${room.capacity}\n- Талбай: ${room.size}м²\n- Байдал: ${room.available ? "✅ Захиалах боломжтой" : "❌ Захиалагдсан"}`;
      }
      default: return "Тодорхойгүй үйлдэл.";
    }
  } catch (err) {
    return `Алдаа: ${err instanceof Error ? err.message : "Тодорхойгүй"}`;
  }
}

router.get("/openai/conversations", async (req, res) => {
  const convs = await db.select().from(conversations).orderBy(conversations.createdAt);
  res.json(convs.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() })));
});

router.post("/openai/conversations", async (req, res) => {
  const parsed = z.object({ title: z.string().min(1) }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid data" }); return; }
  const convInsert = await db.insert(conversations).values({ title: parsed.data.title });
  const convId = Number((convInsert as any)[0].insertId);
  const [conv] = await db.select().from(conversations).where(eq(conversations.id, convId)).limit(1);
  res.status(201).json({ ...conv, createdAt: conv.createdAt.toISOString() });
});

router.get("/openai/conversations/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [conv] = await db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
  if (!conv) { res.status(404).json({ error: "Not found" }); return; }
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(messages.createdAt);
  res.json({ ...conv, createdAt: conv.createdAt.toISOString(), messages: msgs.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })) });
});

router.delete("/openai/conversations/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(messages).where(eq(messages.conversationId, id));
  await db.delete(conversations).where(eq(conversations.id, id));
  res.status(204).send();
});

router.get("/openai/conversations/:id/messages", async (req, res) => {
  const msgs = await db.select().from(messages).where(eq(messages.conversationId, Number(req.params.id))).orderBy(messages.createdAt);
  res.json(msgs.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })));
});

router.post("/openai/conversations/:id/messages", async (req, res) => {
  const conversationId = Number(req.params.id);
  const bodyParsed = z.object({ content: z.string().min(1) }).safeParse(req.body);
  if (!bodyParsed.success) { res.status(400).json({ error: "Invalid data" }); return; }
  const userContent = bodyParsed.data.content;

  const [conv] = await db.select().from(conversations).where(eq(conversations.id, conversationId)).limit(1);
  if (!conv) { res.status(404).json({ error: "Conversation not found" }); return; }

  await db.insert(messages).values({ conversationId, role: "user", content: userContent });
  const existingMessages = await db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);

  const chatMessages: ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...existingMessages.slice(0, -1).map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    { role: "user", content: userContent },
  ];

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  try {
    for (let round = 0; round < 5; round++) {
      const response = await openai.chat.completions.create({ model: "gpt-4o-mini", messages: chatMessages, tools: TOOLS, tool_choice: "auto" });
      const choice = response.choices[0];
      const assistantMsg = choice.message;

      if (choice.finish_reason === "tool_calls" && assistantMsg.tool_calls?.length) {
        chatMessages.push(assistantMsg as ChatCompletionMessageParam);
        for (const call of assistantMsg.tool_calls) {
          const toolResult = await executeTool(call.function.name, JSON.parse(call.function.arguments));
          chatMessages.push({ role: "tool", tool_call_id: call.id, content: toolResult });
        }
        continue;
      }

      const finalContent = assistantMsg.content || "";
      fullResponse = finalContent;
      const words = finalContent.split(" ");
      for (const word of words) {
        res.write(`data: ${JSON.stringify({ content: word + " " })}\n\n`);
        await new Promise((r) => setTimeout(r, 15));
      }
      break;
    }
    await db.insert(messages).values({ conversationId, role: "assistant", content: fullResponse });
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: "Алдаа гарлаа. Дахин оролдоно уу." })}\n\n`);
  }

  res.end();
});

export default router;
