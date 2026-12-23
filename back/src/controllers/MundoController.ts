import { Request, Response } from "express";
import MundoRepository from "../repository/MundoRepository.js";
import Validator from "../utils/validator/validatorMundos.js";

export class MundoController {
  constructor(
    private readonly repository = MundoRepository,
    private readonly validator = Validator,
  ) {}

  private convertIdToString(id: string | string[] | undefined): string {
    return Array.isArray(id) ? id.join(",") : String(id ?? "");
  }

  async getMundos(req: Request, res: Response): Promise<Response> {
    try {
      const mundos = await this.repository.getMundos();
      return res.json({ success: true, data: mundos });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener los mundos",
      });
    }
  }

  async getMundoPorId(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.mundoId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de mundo inválido",
      });
    }

    try {
      const mundo = await this.repository.getMundoPorId(id);
      if (!mundo) {
        return res.status(404).json({
          success: false,
          message: "Mundo no encontrado",
        });
      }
      return res.json({ success: true, data: mundo });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener el mundo",
      });
    }
  }

  async crearMundo(req: Request, res: Response): Promise<Response> {
    const validacion = this.validator.validateCrear(req.body);
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "Datos del mundo inválidos",
        errors: validacion.error,
      });
    }

    try {
      const mundo = await this.repository.crearMundo(validacion.data);
      if (!mundo) {
        return res.status(500).json({
          success: false,
          message: "Error al crear el mundo",
        });
      }
      return res.status(201).json({
        success: true,
        message: "Mundo creado correctamente",
        data: mundo,
      });
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505"
      ) {
        return res.status(409).json({
          success: false,
          message: "Ya existe un mundo con ese orden",
        });
      }
      return res.status(500).json({
        success: false,
        message: "Error al crear el mundo",
      });
    }
  }

  async actualizarMundo(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.mundoId);
    const validacion = this.validator.validateActualizar({
      ...req.body,
      id,
    });
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "Datos del mundo inválidos",
        errors: validacion.error,
      });
    }

    try {
      const mundo = await this.repository.actualizarMundo(validacion.data);
      if (!mundo) {
        return res.status(404).json({
          success: false,
          message: "Mundo no encontrado",
        });
      }
      return res.json({
        success: true,
        message: "Mundo actualizado correctamente",
        data: mundo,
      });
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505"
      ) {
        return res.status(409).json({
          success: false,
          message: "Ya existe un mundo con ese orden",
        });
      }
      return res.status(500).json({
        success: false,
        message: "Error al actualizar el mundo",
      });
    }
  }

  async eliminarMundo(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.mundoId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de mundo inválido",
      });
    }

    try {
      const eliminado = await this.repository.eliminarMundo(id);
      if (!eliminado) {
        return res.status(404).json({
          success: false,
          message: "Mundo no encontrado",
        });
      }
      return res.json({
        success: true,
        message: "Mundo eliminado correctamente",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al eliminar el mundo",
      });
    }
  }

  async getMundosConProgreso(req: Request, res: Response): Promise<Response> {
    const usuarioId = req.session?.user?.id;
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    try {
      const mundos = await this.repository.getMundosConProgreso(usuarioId);
      const gemasDesbloqueadas = mundos.filter(
        (mundo) => mundo.gema_desbloqueada,
      ).length;
      return res.json({
        success: true,
        data: {
          mundos,
          gemas_desbloqueadas: gemasDesbloqueadas,
          total_gemas: mundos.length,
          jefe_final_desbloqueado:
            mundos.length > 0 && gemasDesbloqueadas === mundos.length,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener los mundos de la plataforma",
      });
    }
  }
}

export default new MundoController();
