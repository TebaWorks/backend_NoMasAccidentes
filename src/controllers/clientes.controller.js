import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function list(req, res) {
  const data = await prisma.clientes.findMany({ orderBy: { id: "asc" } });
  res.json(data);
}

export async function create(req, res) {
  const { rut, razon_social, estado = true } = req.body || {};
  if (!rut || !razon_social) return res.status(400).json({ error: "RUT y Razón Social requeridos" });

  const exists = await prisma.clientes.findUnique({ where: { rut } });
  if (exists) return res.status(409).json({ error: "RUT ya existe" });

  const row = await prisma.clientes.create({ data: { rut, razon_social, estado: !!estado } });
  res.status(201).json(row);
}

export async function update(req, res) {
  const id = Number(req.params.id);
  const { rut, razon_social, estado } = req.body || {};
  const row = await prisma.clientes.update({
    where: { id },
    data: { ...(rut && { rut }), ...(razon_social && { razon_social }), ...(estado !== undefined && { estado: !!estado }) }
  });
  res.json(row);
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  await prisma.clientes.delete({ where: { id } });
  res.json({ ok: true });
}
