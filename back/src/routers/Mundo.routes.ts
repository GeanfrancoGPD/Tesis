import { Router } from "express";
import MundoController from "../controllers/MundoController";
import { authMiddleware } from "../middlewares/AuthMiddleware";

const router = Router();

router.get("/", authMiddleware, (req, res) =>
  MundoController.getMundos(req, res),
);
router.get("/progreso", authMiddleware, (req, res) =>
  MundoController.getMundosConProgreso(req, res),
);
router.get("/:mundoId", authMiddleware, (req, res) =>
  MundoController.getMundoPorId(req, res),
);
router.post("/", authMiddleware, (req, res) =>
  MundoController.crearMundo(req, res),
);
router.put("/:mundoId", authMiddleware, (req, res) =>
  MundoController.actualizarMundo(req, res),
);
router.delete("/:mundoId", authMiddleware, (req, res) =>
  MundoController.eliminarMundo(req, res),
);

export default router;
