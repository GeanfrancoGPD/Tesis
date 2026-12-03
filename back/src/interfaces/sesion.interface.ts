export type TipoSesion = "normal" | "guardian";
export type EstadoProgreso = "bloqueado" | "activo" | "completado";

export interface SimuladorMemoria {
  tipo: string;
  direccion: string;
  identificador: string;
  valor_inicial: string | number;
  tipo_inferido: string;
  valores_prueba: (string | number)[];
}

export interface TarjetaTeorica {
  orden: number;
  badge: string;
  titulo: string;
  descripcion: string;
  analogia?: string;
  archivo?: string;
  codigo?: string;
  simulador?: SimuladorMemoria;
}

export interface ContenidoTeoricoJSON {
  tarjetas?: TarjetaTeorica[];
  guardian?: {
    nombre: string;
    gema_recompensa: string;
    mision: string;
  } | null;
}

export interface OpcionPregunta {
  id: string;
  texto: string;
}

export interface FeedbackArtur {
  titulo_correcto: string;
  explicacion_correcta: string;
  explicacion_incorrectas: string;
}

export interface PreguntaCuestionario {
  id: string;
  dificultad: string;
  enunciado: string;
  opciones: OpcionPregunta[];
  respuesta_correcta: string;
  feedback_artur: FeedbackArtur;
}

export interface CuestionarioJSON {
  preguntas: PreguntaCuestionario[];
}

export interface Sesion {
  id: string;
  mundo_id: string;
  orden: number;
  titulo: string;
  tipo_sesion: TipoSesion;
  xp_recompensa: number;
  contenido_teorico: ContenidoTeoricoJSON;
  cuestionario_json: CuestionarioJSON;
}

export type CrearSesionDTO = Omit<Sesion, "id">;
export type ActualizarSesionDTO = Sesion;

export interface SesionResumenDTO {
  id: string;
  mundo_id: string;
  orden: number;
  titulo: string;
  tipo_sesion: TipoSesion;
  xp_recompensa: number;
  estado: EstadoProgreso;
  puntaje_obtenido: number;
  xp_ganada: number;
  intentos: number;
}

export interface SesionDetalleDTO extends SesionResumenDTO {
  contenido_teorico: ContenidoTeoricoJSON;
  cuestionario_json: CuestionarioJSON;
}

export interface ProgresoUsuarioDTO {
  id: string;
  usuario_id: string;
  sesion_id: string;
  estado: EstadoProgreso;
  puntaje_obtenido: number;
  xp_ganada: number;
  intentos: number;
  completado_en: Date | null;
}

export interface CompletarSesionInput {
  usuario_id: string;
  sesion_id: string;
  puntaje_obtenido: number;
  xp_ganada: number;
}
