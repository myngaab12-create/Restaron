import "dotenv/config";
import express from "express";
import app from "./app";                    // Эндээс чинь үндсэн app ирж байгаа
import { logger } from "./lib/logger";

// OpenAI / Groq router import
import openaiConversationsRouter from "./routes/openai-conversations";

const port = Number(process.env.PORT || 8080);

// Router-оо mount хийж байна
app.use("/api/openai", openaiConversationsRouter);

app.listen(port, (err?: any) => {
  if (err) {
    logger.error({ err }, "Error starting server");
    process.exit(1);
  }
  logger.info({ port }, `🚀 Nomadstay API server running on http://localhost:${port}`);
});

export default app;