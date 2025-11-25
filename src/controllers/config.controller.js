import { PrismaClient } from "@prisma/client";
import { z } from "zod";
const prisma = new PrismaClient();

const schema = z.object({
  app_name: z.string().min(1).optional(),
  cors_origins: z.array(z.string().url()).optional(),
  password_policy: z.object({
    minLength: z.number().int().min(6).max(128),
    requireUpper: z.boolean(),
    requireNumber: z.boolean(),
    requireSymbol: z.boolean()
  }).optional(),
  features: z.object({
    maintenanceMode: z.boolean(),
    allowUserSelfRegister: z.boolean()
  }).optional()
}).strict();

export async function getAll(req, res) {
  const rows = await prisma.config.findMany();
  const map = Object.fromEntries(rows.map(r => [r.key, r.value]));
  return res.json(map);
}

export async function upsert(req, res) {
  const parsed = schema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: "Datos inválidos", issues: parsed.error.issues });
  }
  const data = parsed.data;
  const entries = Object.entries(data);
  for (const [key, value] of entries) {
    await prisma.config.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });
  }
  const rows = await prisma.config.findMany();
  const map = Object.fromEntries(rows.map(r => [r.key, r.value]));
  return res.json(map);
}
