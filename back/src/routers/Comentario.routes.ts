import { Router } from "express";
import ComentarioController from "../controllers/ComentarioController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

const router = Router();

router.get("/", authMiddleware, (req, res) =>
  ComentarioController.getComentarios(req, res),
);
router.get("/sesion/:sesionId", authMiddleware, (req, res) =>
  ComentarioController.getComentariosPorSesion(req, res),
);
router.get("/:comentarioId", authMiddleware, (req, res) =>
  ComentarioController.getComentarioPorId(req, res),
);
router.post("/", authMiddleware, (req, res) =>
  ComentarioController.crearComentario(req, res),
);
router.put("/:comentarioId", authMiddleware, (req, res) =>
  ComentarioController.actualizarComentario(req, res),
);
router.delete("/:comentarioId", authMiddleware, (req, res) =>
  ComentarioController.eliminarComentario(req, res),
);

export default router;
