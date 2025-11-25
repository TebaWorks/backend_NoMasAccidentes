import { Router } from "express";
import * as ctrl from "../controllers/config.controller.js";
import { authRequired, requireRoles } from "../middlewares/auth.js";

const r = Router();
r.use(authRequired, requireRoles("Administrador"));

r.get("/", ctrl.getAll);
r.put("/", ctrl.upsert);

export default r;
