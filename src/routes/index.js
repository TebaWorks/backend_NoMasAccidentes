import { Router } from "express";
import auth from "./auth.routes.js";
import clientes from "./clientes.routes.js";
import profesionales from "./profesionales.routes.js";
import usuarios from "./usuarios.routes.js";
import config from "./config.routes.js";

const r = Router();
r.use("/auth", auth);
r.use("/clientes", clientes);
r.use("/profesionales", profesionales);
r.use("/usuarios", usuarios);
r.use("/config", config);
export default r;
