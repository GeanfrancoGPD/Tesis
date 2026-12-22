export interface BloquesOpcionesJefeJSON {
  fichas: string[];
  solucion: Record<string, string>;
}

export interface JefeFinalReto {
  id: string;
  mundo_id: string;
  ronda: number;
  enunciado_mision: string;
  plantilla_codigo: string;
  bloques_opciones: BloquesOpcionesJefeJSON;
  pista_artur: string;
}

export interface JefeFinalRetoConMundo extends JefeFinalReto {
  mundo_titulo: string;
}

export type CrearJefeFinalDTO = Omit<JefeFinalReto, "id">;
export type ActualizarJefeFinalDTO = JefeFinalReto;
