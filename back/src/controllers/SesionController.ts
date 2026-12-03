import { Request, Response } from "express";
import SesionRepository from "../repository/SesionRepository";
import Validator from "../utils/validator/validatorSesiones";

type SesionRepositoryContract = Pick<
  typeof SesionRepository,
  | "getSesiones"
  | "getSesionPorId"
  | "crearSesion"
  | "actualizarSesion"
  | "eliminarSesion"
>;

export class SesionController {
  constructor(
    private readonly repository: SesionRepositoryContract = SesionRepository,
    private readonly validator = Validator,
  ) {}

  private convertIdToString(id: string | string[] | undefined): string {
    return Array.isArray(id) ? id.join(",") : String(id ?? "");
  }

  private getDatabaseErrorCode(error: unknown): string | undefined {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string"
    ) {
      return error.code;
    }
    return undefined;
  }

  private handleSaveError(
    res: Response,
    error: unknown,
    operation: "crear" | "actualizar",
  ): Response {
    const code = this.getDatabaseErrorCode(error);
    if (code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Ya existe una sesión con ese orden en el mundo",
      });
    }
    if (code === "23503") {
      return res.status(404).json({
        success: false,
        message: "Mundo no encontrado",
      });
    }
    return res.status(500).json({
      success: false,
      message: `Error al ${operation} la sesión`,
    });
  }

  async getSesiones(req: Request, res: Response): Promise<Response> {
    try {
      const sesiones = await this.repository.getSesiones();
      return res.json({ success: true, data: sesiones });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener las sesiones",
      });
    }
  }

  async getSesionPorId(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.sesionId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de sesión inválido",
      });
    }

    try {
      const sesion = await this.repository.getSesionPorId(id);
      if (!sesion) {
        return res.status(404).json({
          success: false,
          message: "Sesión no encontrada",
        });
      }
      return res.json({ success: true, data: sesion });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener la sesión",
      });
    }
  }

  async crearSesion(req: Request, res: Response): Promise<Response> {
    const validacion = this.validator.validateCrear(req.body);
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "Datos de sesión inválidos",
        errors: validacion.error,
      });
    }

    try {
      const sesion = await this.repository.crearSesion(validacion.data);
      if (!sesion) {
        return res.status(500).json({
          success: false,
          message: "Error al crear la sesión",
        });
      }
      return res.status(201).json({
        success: true,
        message: "Sesión creada correctamente",
        data: sesion,
      });
    } catch (error) {
      return this.handleSaveError(res, error, "crear");
    }
  }

  async actualizarSesion(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.sesionId);
    const validacion = this.validator.validateActualizar({
      ...req.body,
      id,
    });
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "Datos de sesión inválidos",
        errors: validacion.error,
      });
    }

    try {
      const sesion = await this.repository.actualizarSesion(validacion.data);
      if (!sesion) {
        return res.status(404).json({
          success: false,
          message: "Sesión no encontrada",
        });
      }
      return res.json({
        success: true,
        message: "Sesión actualizada correctamente",
        data: sesion,
      });
    } catch (error) {
      return this.handleSaveError(res, error, "actualizar");
    }
  }

  async eliminarSesion(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.sesionId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de sesión inválido",
      });
    }

    try {
      const eliminada = await this.repository.eliminarSesion(id);
      if (!eliminada) {
        return res.status(404).json({
          success: false,
          message: "Sesión no encontrada",
        });
      }
      return res.json({
        success: true,
        message: "Sesión eliminada correctamente",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al eliminar la sesión",
      });
    }
  }
}

export default new SesionController();
