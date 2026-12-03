import Router from "express";
import authRoutes from "./auth.routes.js";
import gamificacionRoutes from "./Gamificacion.routes.js";
import mundoRoutes from "./Mundo.routes.js";
import sesionRoutes from "./Sesion.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/gamificacion", gamificacionRoutes);
router.use("/mundos", mundoRoutes);
router.use("/sesiones", sesionRoutes);

export default router;
