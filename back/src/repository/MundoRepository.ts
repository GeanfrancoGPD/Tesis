import DB from "../components/DBComponent";
import {
  ActualizarMundoDTO,
  CrearMundoDTO,
  Mundo,
  MundoConProgresoDTO,
} from "../interfaces/mundo.interface";

class MundoRepository {
  constructor(private readonly db = DB) {}

  async getMundos(): Promise<Mundo[]> {
    const result = await this.db.excecuteNameQuery<Mundo>("getMundos", {});
    return result ?? [];
  }

  async getMundoPorId(id: string): Promise<Mundo | undefined> {
    const result = await this.db.excecuteNameQuery<Mundo>("getMundoPorId", {
      id,
    });
    return result?.[0];
  }

  async getMundosConProgreso(
    usuario_id: string,
  ): Promise<MundoConProgresoDTO[]> {
    const result = await this.db.excecuteNameQuery<MundoConProgresoDTO>(
      "getMundosConProgreso",
      { usuario_id },
    );
    return result ?? [];
  }

  async crearMundo(datos: CrearMundoDTO): Promise<Mundo | undefined> {
    const result = await this.db.excecuteNameQuery<Mundo>("crearMundo", datos);
    return result?.[0];
  }

  async actualizarMundo(
    datos: ActualizarMundoDTO,
  ): Promise<Mundo | undefined> {
    const result = await this.db.excecuteNameQuery<Mundo>(
      "actualizarMundo",
      datos,
    );
    return result?.[0];
  }

  async eliminarMundo(id: string): Promise<string | undefined> {
    const result = await this.db.excecuteNameQuery<{ id: string }>(
      "eliminarMundo",
      { id },
    );
    return result?.[0]?.id;
  }
}

export default new MundoRepository();
