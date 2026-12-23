import DB from "../components/DBComponent.js";
import {
  ActualizarJefeFinalDTO,
  CrearJefeFinalDTO,
  JefeFinalReto,
  JefeFinalRetoConMundo,
} from "../interfaces/jefe.interface.js";

class JefeRepository {
  constructor(private readonly db = DB) {}

  async getJefes(): Promise<JefeFinalRetoConMundo[]> {
    const result = await this.db.excecuteNameQuery<JefeFinalRetoConMundo>(
      "getJefesFinal",
      {},
    );
    return result ?? [];
  }

  async getJefePorId(id: string): Promise<JefeFinalRetoConMundo | undefined> {
    const result = await this.db.excecuteNameQuery<JefeFinalRetoConMundo>(
      "getJefeFinalPorId",
      { id },
    );
    return result?.[0];
  }

  async crearJefe(
    datos: CrearJefeFinalDTO,
  ): Promise<JefeFinalReto | undefined> {
    const result = await this.db.excecuteNameQuery<JefeFinalReto>(
      "crearJefeFinal",
      datos,
    );
    return result?.[0];
  }

  async actualizarJefe(
    datos: ActualizarJefeFinalDTO,
  ): Promise<JefeFinalReto | undefined> {
    const result = await this.db.excecuteNameQuery<JefeFinalReto>(
      "actualizarJefeFinal",
      datos,
    );
    return result?.[0];
  }

  async eliminarJefe(id: string): Promise<string | undefined> {
    const result = await this.db.excecuteNameQuery<{ id: string }>(
      "eliminarJefeFinal",
      { id },
    );
    return result?.[0]?.id;
  }

  async getRetosJefeFinal(): Promise<JefeFinalRetoConMundo[]> {
    const result = await this.db.excecuteNameQuery<JefeFinalRetoConMundo>(
      "getRetosJefeFinal",
      {},
    );
    return result ?? [];
  }
}

export default new JefeRepository();
