export interface BloquesOpcionesJefe {
  fichas: string[];
  solucion: Record<string, string>;
}

export interface RetoJefeFinal {
  id: string;
  mundo_id: string;
  mundo_titulo: string;
  ronda: number;
  enunciado_mision: string;
  plantilla_codigo: string;
  bloques_opciones: BloquesOpcionesJefe;
  pista_artur: string;
}

export interface RespuestaVictoriaJefe {
  success: boolean;
  message: string;
  xp_total: number;
  nivel_actual: number;
  jefe_final_derrotado: boolean;
}
