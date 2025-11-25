import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
const prisma = new PrismaClient();

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email y password requeridos" });

  const user = await prisma.usuarios.findUnique({ where: { email }, include: { role: true } });
  if (!user || !user.estado) return res.status(401).json({ error: "Credenciales inválidas" });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: "Credenciales inválidas" });

  const token = jwt.sign(
    { id: user.id, email: user.email, role_id: user.role_id, role_name: user.role.nombre },
    process.env.JWT_SECRET, { expiresIn: "4h" }
  );
  res.json({ token, user: { id: user.id, email: user.email, nombre: user.nombre, role: user.role.nombre } });
}

