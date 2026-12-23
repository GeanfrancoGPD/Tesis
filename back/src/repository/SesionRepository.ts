import DB from "../components/DBComponent.js";
import {
  ActualizarSesionDTO,
  CompletarSesionInput,
  CrearSesionDTO,
  ProgresoUsuarioDTO,
  Sesion,
  SesionDetalleDTO,
  SesionResumenDTO,
} from "../interfaces/sesion.interface.js";

class SesionRepository {
  constructor(private readonly db = DB) {}

  async getSesiones(): Promise<Sesion[]> {
    const result = await this.db.excecuteNameQuery<Sesion>(
      "getSesionesCrud",
      {},
    );
    return result ?? [];
  }

  async getSesionPorId(id: string): Promise<Sesion | undefined> {
    const result = await this.db.excecuteNameQuery<Sesion>(
      "getSesionCrudPorId",
      { id },
    );
    return result?.[0];
  }

  async getSesionesPorMundo(
    usuario_id: string,
    mundo_id: string,
  ): Promise<SesionResumenDTO[]> {
    const result = await this.db.excecuteNameQuery<SesionResumenDTO>(
      "getSesionesPorMundo",
      { usuario_id, mundo_id },
    );
    return result ?? [];
  }

  async getSesionDetallePorUsuario(
    usuario_id: string,
    sesion_id: string,
  ): Promise<SesionDetalleDTO | undefined> {
    const result = await this.db.excecuteNameQuery<SesionDetalleDTO>(
      "getSesionPorId",
      { usuario_id, sesion_id },
    );
    return result?.[0];
  }

  async getSiguienteSesionEnMundo(
    mundo_id: string,
    siguiente_orden: number,
  ): Promise<{ id: string; orden: number } | undefined> {
    const result = await this.db.excecuteNameQuery<{
      id: string;
      orden: number;
    }>("getSiguienteSesionEnMundo", { mundo_id, siguiente_orden });
    return result?.[0];
  }

  async upsertProgresoCompletado(
    datos: CompletarSesionInput,
  ): Promise<ProgresoUsuarioDTO | undefined> {
    const result = await this.db.excecuteNameQuery<ProgresoUsuarioDTO>(
      "upsertProgresoCompletado",
      datos,
    );
    return result?.[0];
  }

  async desbloquearSiguienteSesion(
    usuario_id: string,
    siguiente_sesion_id: string,
  ): Promise<{ id: string; sesion_id: string; estado: string } | undefined> {
    const result = await this.db.excecuteNameQuery<{
      id: string;
      sesion_id: string;
      estado: string;
    }>("desbloquearSiguienteSesion", { usuario_id, siguiente_sesion_id });
    return result?.[0];
  }

  async registrarIntentoFallido(
    usuario_id: string,
    sesion_id: string,
  ): Promise<
    | { id: string; sesion_id: string; estado: string; intentos: number }
    | undefined
  > {
    const result = await this.db.excecuteNameQuery<{
      id: string;
      sesion_id: string;
      estado: string;
      intentos: number;
    }>("registrarIntentoFallido", { usuario_id, sesion_id });
    return result?.[0];
  }

  async crearSesion(datos: CrearSesionDTO): Promise<Sesion | undefined> {
    const result = await this.db.excecuteNameQuery<Sesion>(
      "crearSesion",
      datos,
    );
    return result?.[0];
  }

  async actualizarSesion(
    datos: ActualizarSesionDTO,
  ): Promise<Sesion | undefined> {
    const result = await this.db.excecuteNameQuery<Sesion>(
      "actualizarSesion",
      datos,
    );
    return result?.[0];
  }

  async eliminarSesion(id: string): Promise<string | undefined> {
    const result = await this.db.excecuteNameQuery<{ id: string }>(
      "eliminarSesion",
      { id },
    );
    return result?.[0]?.id;
  }
}

export default new SesionRepository();
