export type EstadoSesion = 'bloqueado' | 'activo' | 'completado';
export type EstadoNivel = 'completado' | 'actual' | 'bloqueado';

export interface SesionMundo {
  id: string;
  mundo_id: string;
  orden: number;
  titulo: string;
  tipo_sesion: 'normal' | 'guardian';
  xp_recompensa: number;
  estado: EstadoSesion;
  puntaje_obtenido: number | null;
  xp_ganada: number | null;
  intentos: number;
}

export interface NivelVista {
  id: string;
  numero: number;
  nombre: string;
  tipoSesion: 'normal' | 'guardian';
  descripcion: string;
  nota: number | null;
  xpRecompensa: number;
  xpGanada: number | null;
  intentos: number;
  estado: EstadoNivel;
}

export interface MapaNiveles {
  mundoId: string;
  mundoOrden: number;
  mundoNombre: string;
  descripcion: string;
  niveles: NivelVista[];
  guardian: NivelVista | null;
  jefeFinalDisponible: boolean;
}
