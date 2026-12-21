import Router from "express";
import authRoutes from "./auth.routes.js";
import comentarioRoutes from "./Comentario.routes.js";
import jefeRoutes from "./Jefe.routes.js";
import mundoRoutes from "./Mundo.routes.js";
import sesionRoutes from "./Sesion.routes.js";
import legacyGamificacionRoutes from "./legacyGamificacion.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/comentarios", comentarioRoutes);
router.use("/jefes", jefeRoutes);
router.use("/mundos", mundoRoutes);
router.use("/sesiones", sesionRoutes);
router.use("/gamificacion", legacyGamificacionRoutes);

export default router;
