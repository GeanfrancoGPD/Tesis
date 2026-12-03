import { Router } from "express";
import SesionController from "../controllers/SesionController";
import { authMiddleware } from "../middlewares/AuthMiddleware";

const router = Router();

router.get("/", authMiddleware, (req, res) =>
  SesionController.getSesiones(req, res),
);
router.get("/:sesionId", authMiddleware, (req, res) =>
  SesionController.getSesionPorId(req, res),
);
router.post("/", authMiddleware, (req, res) =>
  SesionController.crearSesion(req, res),
);
router.put("/:sesionId", authMiddleware, (req, res) =>
  SesionController.actualizarSesion(req, res),
);
router.delete("/:sesionId", authMiddleware, (req, res) =>
  SesionController.eliminarSesion(req, res),
);

export default router;
