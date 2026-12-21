import { EstadoSesion } from './level.interface';

export type OpcionLetra = 'A' | 'B' | 'C' | 'D';
export type BadgeTarjeta = 'TEORÍA' | 'SINTAXIS' | 'SIMULADOR';
export type TipoDatoMemoria =
  | 'String (Texto)'
  | 'Number (Entero)'
  | 'Number (Decimal)'
  | 'Boolean'
  | 'Array'
  | 'Object'
  | 'Null';
export type JsonValor =
  | string
  | number
  | boolean
  | null
  | JsonValor[]
  | { [clave: string]: JsonValor };

export interface ConfiguracionSimuladorMemoria {
  tipo: 'celda_memoria';
  identificador: string;
  direccion: string;
  tipo_inferido: TipoDatoMemoria;
  valor_inicial: JsonValor;
  valores_prueba: JsonValor[];
}

export interface TarjetaTeorica {
  badge: BadgeTarjeta;
  orden: number;
  titulo: string;
  descripcion: string;
  analogia?: string;
  codigo?: string;
  archivo?: string;
  simulador?: ConfiguracionSimuladorMemoria;
}

export interface ContenidoTeorico {
  tarjetas: TarjetaTeorica[];
}

export interface OpcionCuestionario {
  id: OpcionLetra;
  texto: string;
}

export interface FeedbackArturJson {
  titulo_correcto: string;
  explicacion_correcta: string;
  explicacion_incorrectas: string;
}

export interface PreguntaCuestionario {
  id: string;
  titulo?: string;
  enunciado: string;
  dificultad?: string;
  opciones: OpcionCuestionario[];
  respuesta_correcta: OpcionLetra;
  feedback_artur: FeedbackArturJson;
}

export interface CuestionarioJson {
  preguntas: PreguntaCuestionario[];
}

export interface SesionDetalle {
  id: string;
  mundo_id: string;
  orden: number;
  titulo: string;
  tipo_sesion: 'normal' | 'guardian';
  xp_recompensa: number;
  estado: EstadoSesion;
  puntaje_obtenido: number | null;
  contenido_teorico: ContenidoTeorico;
  cuestionario_json: CuestionarioJson;
  intentos: number;
}

export interface RespuestaCompletarSesion {
  success: boolean;
  aprobado: boolean;
  gema_obtenida?: boolean;
  xp_ganada_ahora?: number;
  xp_total?: number;
  nivel_actual?: number;
  siguiente_sesion_id?: string | null;
  progreso?: unknown;
  message?: string;
  intentos?: number;
}

export interface OpcionSeleccionada {
  preguntaId: string;
  opcionId: OpcionLetra;
}

export interface ResultadoCuestionario {
  aprobado: boolean;
  puntaje_obtenido: number;
  selecciones: OpcionSeleccionada[];
}
