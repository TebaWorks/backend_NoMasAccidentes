import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import routes from "./routes/index.js";
import { PrismaClient } from "@prisma/client";
import cors from "cors";

const prisma = new PrismaClient();
const app = express();

// Seguridad básica
app.use(helmet());
app.disable("x-powered-by");
app.set("trust proxy", 1);

// Body parser
app.use(express.json({ limit: "1mb" }));

// Logs y rate limit
app.use(morgan("dev"));
app.use(rateLimit({ windowMs: 60_000, max: 100 }));

// CORS dinámico (lee de BD; fallback a .env o localhost)
app.use(async (req, res, next) => {
  try {
    const row = await prisma.config.findUnique({ where: { key: "cors_origins" } });
    const fromDb = Array.isArray(row?.value) ? row.value : null;
    const fromEnv = process.env.CORS_ORIGIN?.split(",").map(s => s.trim()).filter(Boolean);
    const origins = fromDb || fromEnv || ["http://localhost:5173"];
    return cors({ origin: origins, credentials: true })(req, res, next);
  } catch {
    return cors({ origin: ["http://localhost:5173"], credentials: true })(req, res, next);
  }
});

// Health y raíz
app.get("/health", (req, res) => res.json({ ok: true }));
app.get("/", (req, res) => res.send("API NoMasAccidentes funcionando ✅"));

// Rutas de la app
app.use("/", routes);

// Manejo de 404 y errores
app.use((req, res) => res.status(404).json({ error: "Not Found" }));
app.use((err, req, res, _next) => {
  console.error("Unhandled:", err);
  res.status(500).json({ error: "Server error" });
});

export default app;



