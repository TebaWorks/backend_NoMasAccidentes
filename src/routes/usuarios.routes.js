import { Router } from "express";
import * as ctrl from "../controllers/usuarios.controller.js";
import { authRequired, requireRoles } from "../middlewares/auth.js";

const r = Router();
r.use(authRequired, requireRoles("Administrador"));

r.get("/", ctrl.list);
r.post("/", ctrl.create);
r.put("/:id", ctrl.update);
r.delete("/:id", ctrl.remove);
r.post("/:id/reset-pass", ctrl.resetPass);

export default r;
