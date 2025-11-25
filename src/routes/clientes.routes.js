import { Router } from "express";
import * as ctrl from "../controllers/clientes.controller.js";
import { authRequired, requireRoles } from "../middlewares/auth.js";

const r = Router();
r.use(authRequired);

r.get("/", ctrl.list);
r.post("/", requireRoles("Administrador"), ctrl.create);
r.put("/:id", requireRoles("Administrador"), ctrl.update);
r.delete("/:id", requireRoles("Administrador"), ctrl.remove);

export default r;
