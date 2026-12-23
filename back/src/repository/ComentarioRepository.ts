import DB from "../components/DBComponent.js";
import {
  ActualizarComentarioInput,
  ComentarioCreadoDTO,
  ComentarioSesionDTO,
  CrearComentarioInput,
} from "../interfaces/comentario.interface.js";

class ComentarioRepository {
  constructor(private readonly db = DB) {}

  async getComentarios(): Promise<ComentarioSesionDTO[]> {
    const result = await this.db.excecuteNameQuery<ComentarioSesionDTO>(
      "getComentarios",
      {},
    );
    return result ?? [];
  }

  async getComentariosPorSesion(
    sesion_id: string,
  ): Promise<ComentarioSesionDTO[]> {
    const result = await this.db.excecuteNameQuery<ComentarioSesionDTO>(
      "getComentariosPorSesion",
      { sesion_id },
    );
    return result ?? [];
  }

  async getComentarioPorId(
    id: string,
  ): Promise<ComentarioSesionDTO | undefined> {
    const result = await this.db.excecuteNameQuery<ComentarioSesionDTO>(
      "getComentarioPorId",
      { id },
    );
    return result?.[0];
  }

  async crearComentario(
    datos: CrearComentarioInput,
  ): Promise<ComentarioCreadoDTO | undefined> {
    const result = await this.db.excecuteNameQuery<ComentarioCreadoDTO>(
      "crearComentarioSesion",
      datos,
    );
    return result?.[0];
  }

  async actualizarComentario(
    datos: ActualizarComentarioInput,
  ): Promise<ComentarioCreadoDTO | undefined> {
    const result = await this.db.excecuteNameQuery<ComentarioCreadoDTO>(
      "actualizarComentario",
      datos,
    );
    return result?.[0];
  }

  async eliminarComentario(
    id: string,
    usuario_id: string,
  ): Promise<string | undefined> {
    const result = await this.db.excecuteNameQuery<{ id: string }>(
      "eliminarComentario",
      { id, usuario_id },
    );
    return result?.[0]?.id;
  }
}

export default new ComentarioRepository();
