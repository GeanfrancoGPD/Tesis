import DB from "../components/DBComponent";
import {
  ActualizarSesionDTO,
  CrearSesionDTO,
  Sesion,
} from "../interfaces/sesion.interface";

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

  async crearSesion(datos: CrearSesionDTO): Promise<Sesion | undefined> {
    const result = await this.db.excecuteNameQuery<Sesion>("crearSesion", datos);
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
