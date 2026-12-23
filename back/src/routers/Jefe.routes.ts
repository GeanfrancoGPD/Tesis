import { Router } from "express";
import JefeController from "../controllers/JefeController.js";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";

const router = Router();

router.get("/final", authMiddleware, (req, res) =>
  JefeController.getJefeFinal(req, res),
);
router.post("/final/completar", authMiddleware, (req, res) =>
  JefeController.completarJefeFinal(req, res),
);
router.get("/", authMiddleware, (req, res) =>
  JefeController.getJefes(req, res),
);
router.get("/:jefeId", authMiddleware, (req, res) =>
  JefeController.getJefePorId(req, res),
);
router.post("/", authMiddleware, (req, res) =>
  JefeController.crearJefe(req, res),
);
router.put("/:jefeId", authMiddleware, (req, res) =>
  JefeController.actualizarJefe(req, res),
);
router.delete("/:jefeId", authMiddleware, (req, res) =>
  JefeController.eliminarJefe(req, res),
);

export default router;
