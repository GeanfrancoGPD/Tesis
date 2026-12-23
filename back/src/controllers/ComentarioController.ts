import { Request, Response } from "express";
import ComentarioRepository from "../repository/ComentarioRepository.js";
import Validator from "../utils/validator/validatorComentarios.js";

type ComentarioRepositoryContract = Pick<
  typeof ComentarioRepository,
  | "getComentarios"
  | "getComentariosPorSesion"
  | "getComentarioPorId"
  | "crearComentario"
  | "actualizarComentario"
  | "eliminarComentario"
>;

export class ComentarioController {
  constructor(
    private readonly repository: ComentarioRepositoryContract = ComentarioRepository,
    private readonly validator = Validator,
  ) {}

  private convertIdToString(id: string | string[] | undefined): string {
    return Array.isArray(id) ? id.join(",") : String(id ?? "");
  }

  private getUsuarioId(req: Request): string | undefined {
    return req.session?.user?.id;
  }

  async getComentarios(req: Request, res: Response): Promise<Response> {
    try {
      const comentarios = await this.repository.getComentarios();
      return res.json({ success: true, data: comentarios });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener los comentarios",
      });
    }
  }

  async getComentariosPorSesion(
    req: Request,
    res: Response,
  ): Promise<Response> {
    const sesionId = this.convertIdToString(req.params.sesionId);
    if (!this.validator.validateId(sesionId).success) {
      return res.status(400).json({
        success: false,
        message: "ID de sesión inválido",
      });
    }

    try {
      const comentarios =
        await this.repository.getComentariosPorSesion(sesionId);
      return res.json({ success: true, data: comentarios });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener los comentarios",
      });
    }
  }

  async getComentarioPorId(req: Request, res: Response): Promise<Response> {
    const id = this.convertIdToString(req.params.comentarioId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de comentario inválido",
      });
    }

    try {
      const comentario = await this.repository.getComentarioPorId(id);
      if (!comentario) {
        return res.status(404).json({
          success: false,
          message: "Comentario no encontrado",
        });
      }
      return res.json({ success: true, data: comentario });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al obtener el comentario",
      });
    }
  }

  async crearComentario(req: Request, res: Response): Promise<Response> {
    return this.crearComentarioConSesion(
      req,
      res,
      this.convertIdToString(req.body?.sesion_id),
    );
  }

  async crearComentarioPorSesion(
    req: Request,
    res: Response,
  ): Promise<Response> {
    return this.crearComentarioConSesion(
      req,
      res,
      this.convertIdToString(req.params.sesionId),
    );
  }

  private async crearComentarioConSesion(
    req: Request,
    res: Response,
    sesionId: string,
  ): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    const validacion = this.validator.validateCrear({
      sesion_id: sesionId,
      contenido: req.body?.contenido,
    });
    if (!validacion.success) {
      return res.status(400).json({
        success: false,
        message: "El comentario no es válido",
        errors: validacion.error,
      });
    }

    try {
      const nuevo = await this.repository.crearComentario({
        sesion_id: validacion.data.sesion_id,
        usuario_id: usuarioId,
        contenido: validacion.data.contenido,
      });
      if (!nuevo) {
        return res.status(500).json({
          success: false,
          message: "Error al publicar el comentario",
        });
      }
      return res.status(201).json({
        success: true,
        message: "Comentario publicado",
        data: nuevo,
      });
    } catch (error: unknown) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23503"
      ) {
        return res.status(404).json({
          success: false,
          message: "Sesión no encontrada",
        });
      }
      return res.status(500).json({
        success: false,
        message: "Error al publicar el comentario",
      });
    }
  }

  async actualizarComentario(req: Request, res: Response): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    const id = this.convertIdToString(req.params.comentarioId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de comentario inválido",
      });
    }

    const contenido = this.validator.validateContenido(req.body?.contenido);
    if (!contenido.success) {
      return res.status(400).json({
        success: false,
        message: "El comentario no es válido",
        errors: contenido.error,
      });
    }

    try {
      const comentario = await this.repository.actualizarComentario({
        id,
        usuario_id: usuarioId,
        contenido: contenido.data,
      });
      if (!comentario) {
        return res.status(404).json({
          success: false,
          message: "Comentario no encontrado",
        });
      }
      return res.json({
        success: true,
        message: "Comentario actualizado correctamente",
        data: comentario,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al actualizar el comentario",
      });
    }
  }

  async eliminarComentario(req: Request, res: Response): Promise<Response> {
    const usuarioId = this.getUsuarioId(req);
    if (!usuarioId) {
      return res.status(401).json({
        success: false,
        message: "No autenticado",
      });
    }

    const id = this.convertIdToString(req.params.comentarioId);
    if (!this.validator.validateId(id).success) {
      return res.status(400).json({
        success: false,
        message: "ID de comentario inválido",
      });
    }

    try {
      const eliminado = await this.repository.eliminarComentario(id, usuarioId);
      if (!eliminado) {
        return res.status(404).json({
          success: false,
          message: "Comentario no encontrado",
        });
      }
      return res.json({
        success: true,
        message: "Comentario eliminado correctamente",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Error al eliminar el comentario",
      });
    }
  }
}

export default new ComentarioController();
