import { Request, Response } from "express";
import JefeRepository from "../repository/JefeRepository.js";
import MundoRepository from "../repository/MundoRepository.js";
import UserRepository from "../repository/UserRepository.js";
import Validator from "../utils/validator/validatorJefes.js";

type JefeRepositoryContract = Pick<
  typeof JefeRepository,
  | "getJefes"
  | "getJefePorId"
  | "crearJefe"
  | "actualizarJefe"
  | "eliminarJefe"
  | "getRetosJefeFinal"
>;

type MundoRepositoryContract = Pick<
  typeof MundoRepository,
  "getMundosConProgreso"
>;

type UserRepositoryContract = Pick<
  typeof UserRepository,
  "getUsuarioPorId" | "actualizarProgresoGamificacion"
>;

export class JefeController {
  constructor(
    private readonly repository: JefeRepositoryContract = JefeRepository,
    private readonly validator = Validator,
    private readonly mundoRepository: MundoRepositoryContract = MundoRepository,
    private readonly usuarioRepository: UserRepositoryContract = UserRepository,
  ) {}

  private readonly XP_JEFE_FINAL = 500;

  private convertIdToString(id: string | string[] | undefined): string {
    return Array.isArray(id) ? id.join(",") : String(id ?? "");
  }

  private getUsuarioId(req: Request): string | undefined {
    return req.session?.user?.id;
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

  private handleSaveError(res: Response, error: unknown): Response {
    const code = this.getDatabaseErrorCode(error);
    if (code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Ya existe un reto con esa ronda o mundo",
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
      message: "Error al guardar el reto del jefe final",
    });
  }

  async getJefes(req: Request, res: Response): Promise<Response> {
    try {
      const jefes = await this.repository.getJefes();
      return res.json({ success: true, data: jefes });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener los retos del jefe final",
      });
    }
  }

  async getJefePorId(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.jefeId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de reto inválido",
      });
    }

    try {
      const jefe = await this.repository.getJefePorId(id);
      if (!jefe) {
        return res.status(404).json({
          success: false,
          message: "Reto de jefe final no encontrado",
        });
      }
      return res.json({ success: true, data: jefe });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener el reto del jefe final",
      });
    }
  }

  async crearJefe(req: Request, res: Response): Promise<Response> {
    const validacion = this.validator.validateCrear(req.body);
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "Datos del reto inválidos",
        errors: validacion.error,
      });
    }

    try {
      const jefe = await this.repository.crearJefe(validacion.data);
      if (!jefe) {
        return res.status(500).json({
          success: false,
          message: "Error al crear el reto del jefe final",
        });
      }
      return res.status(201).json({
        success: true,
        message: "Reto de jefe final creado correctamente",
        data: jefe,
      });
    } catch (error) {
      return this.handleSaveError(res, error);
    }
  }

  async actualizarJefe(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.jefeId);
    const validacion = this.validator.validateActualizar({ ...req.body, id });
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "Datos del reto inválidos",
        errors: validacion.error,
      });
    }

    try {
      const jefe = await this.repository.actualizarJefe(validacion.data);
      if (!jefe) {
        return res.status(404).json({
          success: false,
          message: "Reto de jefe final no encontrado",
        });
      }
      return res.json({
        success: true,
        message: "Reto de jefe final actualizado correctamente",
        data: jefe,
      });
    } catch (error) {
      return this.handleSaveError(res, error);
    }
  }

  async eliminarJefe(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.jefeId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de reto inválido",
      });
    }

    try {
      const eliminado = await this.repository.eliminarJefe(id);
      if (!eliminado) {
        return res.status(404).json({
          success: false,
          message: "Reto de jefe final no encontrado",
        });
      }
      return res.json({
        success: true,
        message: "Reto de jefe final eliminado correctamente",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al eliminar el reto del jefe final",
      });
    }
  }

  async getJefeFinal(req: Request, res: Response): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    try {
      const mundos = await this.mundoRepository.getMundosConProgreso(usuarioId);
      const todasLasGemas =
        mundos.length > 0 && mundos.every((mundo) => mundo.gema_desbloqueada);
      if (!todasLasGemas) {
        return res.status(403).json({
          success: false,
          message:
            "Portal sellado: debes derrotar a los 4 Guardianes de Mundo para enfrentar al Bug Supremo.",
        });
      }

      const retos = await this.repository.getRetosJefeFinal();
      return res.json({ success: true, data: retos });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al cargar la arena del Jefe Final",
      });
    }
  }

  async completarJefeFinal(req: Request, res: Response): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    try {
      const usuario = await this.usuarioRepository.getUsuarioPorId(usuarioId);
      if (!usuario) {
        return res.status(404).json({
          success: false,
          message: "Usuario no encontrado",
        });
      }

      const nuevoXp = usuario.jefe_final_derrotado
        ? usuario.xp_total
        : usuario.xp_total + this.XP_JEFE_FINAL;
      const nuevoNivel = Math.floor(nuevoXp / 500) + 1;
      await this.usuarioRepository.actualizarProgresoGamificacion({
        id: usuarioId,
        xp_total: nuevoXp,
        nivel_actual: nuevoNivel,
        jefe_final_derrotado: true,
      });

      if (req.session.user) {
        req.session.user.xp_total = nuevoXp;
        req.session.user.nivel_actual = nuevoNivel;
      }

      return res.json({
        success: true,
        message: "¡Has derrotado al Bug Supremo y dominado los fundamentos!",
        xp_total: nuevoXp,
        nivel_actual: nuevoNivel,
        jefe_final_derrotado: true,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al registrar la derrota del Jefe Final",
      });
    }
  }
}

export default new JefeController();
