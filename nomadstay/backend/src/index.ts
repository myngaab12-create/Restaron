import "dotenv/config";
import app from "./app";
import { logger } from "./lib/logger";

const port = Number(process.env.PORT || 8080);

app.listen(port, (err?: Error) => {
  if (err) {
    logger.error({ err }, "Error starting server");
    process.exit(1);
  }
  logger.info({ port }, `Nomadstay API server running on http://localhost:${port}`);
});

export default app;
