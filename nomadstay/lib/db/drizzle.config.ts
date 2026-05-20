import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./src/migrations",
  dialect: "mysql",
  dbCredentials: {
    host: process.env.AIVEN_DB_HOST || "localhost",
    port: Number(process.env.AIVEN_DB_PORT || 3306),
    user: process.env.AIVEN_DB_USER || "root",
    password: process.env.AIVEN_DB_PASSWORD || "",
    database: process.env.AIVEN_DB_NAME || "nomadstay",
  },
});
