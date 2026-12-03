export interface Mundo {
  id: string;
  orden: number;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  nombre_gema: string;
  icono_slug: string;
}

export interface MundoConProgresoDTO extends Mundo {
  total_sesiones: number;
  sesiones_completadas: number;
  gema_desbloqueada: boolean;
}

export type CrearMundoDTO = Omit<Mundo, "id">;
export type ActualizarMundoDTO = Mundo;
