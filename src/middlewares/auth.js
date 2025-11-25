import jwt from "jsonwebtoken";

export function authRequired(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Token requerido" });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, email, role_id, role_name }
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    const r = req.user?.role_name;
    if (!r || !roles.includes(r)) return res.status(403).json({ error: "Sin permisos" });
    next();
  };
}
