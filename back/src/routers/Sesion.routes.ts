import { Router } from "express";
import SesionController from "../controllers/SesionController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

const router = Router();

router.get("/mundo/:mundoId", authMiddleware, (req, res) =>
  SesionController.getSesionesPorMundo(req, res),
);
router.get("/:sesionId/detalle", authMiddleware, (req, res) =>
  SesionController.getSesionDetalle(req, res),
);
router.post("/:sesionId/completar", authMiddleware, (req, res) =>
  SesionController.completarSesion(req, res),
);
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
