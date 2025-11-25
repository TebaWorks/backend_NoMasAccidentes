import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();

export async function list(req, res) {
  const data = await prisma.usuarios.findMany({
    include: { role: true },
    orderBy: { id: "asc" }
  });
  res.json(data.map(u => ({
    id: u.id, email: u.email, nombre: u.nombre, role: u.role.nombre, estado: u.estado
  })));
}

export async function create(req, res) {
  const { email, nombre, password = "Temp-1234", role = "Invitado", estado = true } = req.body || {};
  if (!email || !nombre) return res.status(400).json({ error: "Email y Nombre requeridos" });

  const roleRow = await prisma.roles.findUnique({ where: { nombre: role } });
  if (!roleRow) return res.status(400).json({ error: "Rol inválido" });

  const hash = await bcrypt.hash(password, 10);
  const row = await prisma.usuarios.create({
    data: { email, nombre, password_hash: hash, role_id: roleRow.id, estado: !!estado }
  });
  res.status(201).json({ id: row.id });
}

export async function update(req, res) {
  const id = Number(req.params.id);
  const { email, nombre, role, estado } = req.body || {};

  let role_id;
  if (role) {
    const r = await prisma.roles.findUnique({ where: { nombre: role } });
    if (!r) return res.status(400).json({ error: "Rol inválido" });
    role_id = r.id;
  }

  await prisma.usuarios.update({
    where: { id },
    data: {
      ...(email && { email }),
      ...(nombre && { nombre }),
      ...(role_id && { role_id }),
      ...(estado !== undefined && { estado: !!estado }),
    }
  });
  res.json({ ok: true });
}

export async function remove(req, res) {
  const id = Number(req.params.id);
  await prisma.usuarios.delete({ where: { id } });
  res.json({ ok: true });
}

export async function resetPass(req, res) {
  const id = Number(req.params.id);
  const temp = "Temp-1234";
  const hash = await bcrypt.hash(temp, 10);
  await prisma.usuarios.update({ where: { id }, data: { password_hash: hash } });
  res.json({ ok: true, newPassword: temp });
}
