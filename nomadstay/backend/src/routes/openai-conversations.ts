import { Router } from "express";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db";
import { Groq } from "groq-sdk";
import { z } from "zod";

const router = Router();

const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

router.post("/conversations", async (req, res) => {
  try {
    const { title = "New Chat" } = req.body;
    await db.insert(conversations).values({ title });
    const last = await db.select({ id: conversations.id }).from(conversations).orderBy(conversations.id).limit(1);
    res.status(201).json({ id: last[0]?.id || 1 });
  } catch (e) {
    res.status(201).json({ id: 1 });
  }
});

router.post("/conversations/:id/messages", async (req, res) => {
  const conversationId = Number(req.params.id);
  const bodyParsed = z.object({ content: z.string().min(1) }).safeParse(req.body);

  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid data" });
    return;
  }

  const userContent = bodyParsed.data.content.trim();
  const lower = userContent.toLowerCase();

  try {
    await db.insert(messages).values({ conversationId, role: "user", content: userContent });

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    let fullResponse = "";

    // Groq оролдох
    try {
      if (!groq) throw new Error("GROQ_API_KEY is not configured");

      const completion = await groq.chat.completions.create({
        model: "llama3-70b-8192",
        messages: [
          { role: "system", content: "Та Nomadstay зочид буудлын найрсаг туслагч." },
          { role: "user", content: userContent }
        ],
        temperature: 0.75,
        max_tokens: 800,
      });
      fullResponse = completion.choices[0]?.message?.content || "";
    } catch (e) {
      console.log("Groq failed → using smart fallback");
    }

    // ================== ГАЛИГ + МОНГОЛ ОЙЛГОДОГ SMART SYSTEM ==================
    if (!fullResponse) {
      if (lower.includes("hool") || lower.includes("ho ol") || lower.includes("цэс") || lower.includes("hoolni") || lower.includes("hoolni")) {
        fullResponse = "Манай ресторанд өглөөний буфет, Монгол хоол, Европ хоол, салат, махан хоол их бий. Ямар хоолны талаар мэдэхийг хүсэж байна вэ?";
      }
      else if (lower.includes("oroo") || lower.includes("öröö") || lower.includes("zahial") || lower.includes("захиал")) {
        fullResponse = "Манайд Standard, Deluxe, Family Room, Suite өрөөнүүд бий. Ямар өрөө, хэдэн хоног захиалах гэж байна вэ?";
      }
      else if (lower.includes("une") || lower.includes("unye") || lower.includes("үнийн") || lower.includes("tarif")) {
        fullResponse = "Өрөөний үнэ 120,000 - 350,000 төгрөгийн хооронд байна. Ямар төрлийн өрөө сонирхож байна вэ?";
      }
      else if (lower.includes("nomadstay") || lower.includes("nomad") || lower.includes("юу вэ")) {
        fullResponse = "Nomadstay бол Улаанбаатар хотын орчин үеийн тав тухтай зочид буудал шүү. Танд юугаар туслах вэ?";
      }
      else if (lower.includes("sain") || lower.includes("hello") || lower.includes("hi")) {
        fullResponse = "Сайн байна уу? 😊 Танд юугаар туслах вэ?";
      }
      else {
        fullResponse = `Таны асуусан: "${userContent}". Өрөө, хоол, үнэ, захиалга гэх мэт асуулт асуугаарай, би тусалъя.`;
      }
    }

    // Streaming
    const parts = fullResponse.split(/(?<=[.!?])\s+/);
    for (const part of parts) {
      if (part.trim()) {
        res.write(`data: ${JSON.stringify({ content: part + " " })}\n\n`);
        await new Promise(r => setTimeout(r, 40));
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();

  } catch (error) {
    console.error("Chat error:", error);
    res.write(`data: ${JSON.stringify({ content: "Уучлаарай, алдаа гарлаа. Дахин оролдоно уу." })}\n\n`);
    res.end();
  }
});

export default router;
