export interface Mundo {
  id: string;
  orden: number;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  nombre_gema: string;
  icono_slug: string;
  total_sesiones: number;
  sesiones_completadas: number;
  gema_desbloqueada: boolean;
}

export interface ResumenMundos {
  mundos: Mundo[];
  gemas_desbloqueadas: number;
  total_gemas: number;
  jefe_final_desbloqueado: boolean;
}
