import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function list(req, res) {
  const data = await prisma.profesionales.findMany({ orderBy: { id: "asc" } });
  res.json(data);
}

export async function create(req, res) {
  const { rut, nombre, estado = true } = req.body || {};
  if (!rut || !nombre) return res.status(400).json({ error: "RUT y Nombre requeridos" });

  const exists = await prisma.profesionales.findUnique({ where: { rut } });
  if (exists) return res.status(409).json({ error: "RUT ya existe" });

  const row = await prisma.profesionales.create({ data: { rut, nombre, estado: !!estado } });
  res.status(201).json(row);
}

export async function update(req, res) {
  const id = Number(req.params.id);
  const { rut, nombre, estado } = req.body || {};
  const row = await prisma.profesionales.update({
    where: { id },
    data: { ...(rut && { rut }), ...(nombre && { nombre }), ...(estado !== undefined && { estado: !!estado }) }
  });
  res.json(row);
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  await prisma.profesionales.delete({ where: { id } });
  res.json({ ok: true });
}
