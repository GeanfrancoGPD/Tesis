import { Request, Response } from "express";
import SesionRepository from "../repository/SesionRepository.js";
import UserRepository from "../repository/UserRepository.js";
import Validator from "../utils/validator/validatorSesiones.js";

type SesionRepositoryContract = Pick<
  typeof SesionRepository,
  | "getSesiones"
  | "getSesionPorId"
  | "getSesionesPorMundo"
  | "getSesionDetallePorUsuario"
  | "getSiguienteSesionEnMundo"
  | "upsertProgresoCompletado"
  | "desbloquearSiguienteSesion"
  | "registrarIntentoFallido"
  | "crearSesion"
  | "actualizarSesion"
  | "eliminarSesion"
>;

export class SesionController {
  constructor(
    private readonly repository: SesionRepositoryContract = SesionRepository,
    private readonly validator = Validator,
    private readonly usuarioRepository = UserRepository,
  ) {}

  private readonly XP_POR_NIVEL = 500;

  private convertIdToString(id: string | string[] | undefined): string {
    return Array.isArray(id) ? id.join(",") : String(id ?? "");
  }

  private getUsuarioId(req: Request): string | undefined {
    return req.session?.user?.id;
  }

  private calcularNivel(xpTotal: number): number {
    return Math.floor(xpTotal / this.XP_POR_NIVEL) + 1;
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

  async getSesionesPorMundo(req: Request, res: Response): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    const mundoId = this.convertIdToString(req.params.mundoId);
    if (!this.validator.validateId(mundoId).success) {
      return res.status(400).json({
        success: false,
        message: "ID de mundo inválido",
      });
    }

    try {
      const sesiones = await this.repository.getSesionesPorMundo(
        usuarioId,
        mundoId,
      );
      return res.json({ success: true, data: sesiones });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener las sesiones del mundo",
      });
    }
  }

  async getSesionDetalle(req: Request, res: Response): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    const sesionId = this.convertIdToString(req.params.sesionId);
    if (!this.validator.validateId(sesionId).success) {
      return res.status(400).json({
        success: false,
        message: "ID de sesión inválido",
      });
    }

    try {
      const sesion = await this.repository.getSesionDetallePorUsuario(
        usuarioId,
        sesionId,
      );
      if (!sesion) {
        return res.status(404).json({
          success: false,
          message: "Sesión no encontrada",
        });
      }
      if (sesion.estado === "bloqueado") {
        return res.status(403).json({
          success: false,
          message:
            "Debes completar el nivel anterior para desbloquear esta sesión",
        });
      }
      return res.json({ success: true, data: sesion });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al cargar el contenido de la sesión",
      });
    }
  }

  async completarSesion(req: Request, res: Response): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    const sesionId = this.convertIdToString(req.params.sesionId);
    const validacion = this.validator.validateCompletarSesion({
      ...req.body,
      sesionId,
    });
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "Datos de evaluación inválidos",
        errors: validacion.error,
      });
    }

    try {
      const { aprobado, puntaje_obtenido } = validacion.data;
      const sesion = await this.repository.getSesionDetallePorUsuario(
        usuarioId,
        sesionId,
      );
      if (!sesion) {
        return res.status(404).json({
          success: false,
          message: "Sesión no encontrada",
        });
      }
      if (sesion.estado === "bloqueado") {
        return res.status(403).json({
          success: false,
          message: "No puedes completar una sesión bloqueada",
        });
      }

      if (!aprobado) {
        const intento = await this.repository.registrarIntentoFallido(
          usuarioId,
          sesion.id,
        );
        if (!intento) {
          throw new Error("No se pudo registrar el intento de la sesión");
        }
        return res.json({
          success: true,
          aprobado: false,
          message:
            "Intento registrado. Revisa el feedback de Artur e inténtalo de nuevo.",
          intentos: intento.intentos,
        });
      }

      const xpOtorgada =
        sesion.estado === "completado" ? 0 : sesion.xp_recompensa;
      const progresoActualizado =
        await this.repository.upsertProgresoCompletado({
          usuario_id: usuarioId,
          sesion_id: sesion.id,
          puntaje_obtenido: puntaje_obtenido ?? 100,
          xp_ganada: sesion.xp_recompensa,
        });
      if (!progresoActualizado) {
        throw new Error("No se pudo actualizar el progreso de la sesión");
      }

      const siguienteSesion = await this.repository.getSiguienteSesionEnMundo(
        sesion.mundo_id,
        sesion.orden + 1,
      );
      if (siguienteSesion) {
        await this.repository.desbloquearSiguienteSesion(
          usuarioId,
          siguienteSesion.id,
        );
      }

      const usuarioActual =
        await this.usuarioRepository.getUsuarioPorId(usuarioId);
      if (!usuarioActual) {
        return res.status(404).json({
          success: false,
          message: "Usuario no encontrado",
        });
      }

      let nuevoXp = usuarioActual.xp_total;
      let nuevoNivel = usuarioActual.nivel_actual;
      if (xpOtorgada > 0) {
        nuevoXp += xpOtorgada;
        nuevoNivel = this.calcularNivel(nuevoXp);
        await this.usuarioRepository.actualizarProgresoGamificacion({
          id: usuarioId,
          xp_total: nuevoXp,
          nivel_actual: nuevoNivel,
          jefe_final_derrotado: usuarioActual.jefe_final_derrotado,
        });

        if (req.session.user) {
          req.session.user.xp_total = nuevoXp;
          req.session.user.nivel_actual = nuevoNivel;
        }
      }

      return res.json({
        success: true,
        aprobado: true,
        gema_obtenida: sesion.tipo_sesion === "guardian",
        xp_ganada_ahora: xpOtorgada,
        xp_total: nuevoXp,
        nivel_actual: nuevoNivel,
        siguiente_sesion_id: siguienteSesion?.id ?? null,
        progreso: progresoActualizado,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al registrar el progreso de la sesión",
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
