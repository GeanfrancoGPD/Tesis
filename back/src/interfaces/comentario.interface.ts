export interface ComentarioSesionDTO {
  id: string;
  sesion_id: string;
  usuario_id: string;
  nombre_usuario: string;
  nivel_actual: number;
  contenido: string;
  creado_en: Date;
}

export interface CrearComentarioInput {
  sesion_id: string;
  usuario_id: string;
  contenido: string;
}

export interface ComentarioCreadoDTO {
  id: string;
  sesion_id: string;
  usuario_id: string;
  contenido: string;
  creado_en: Date;
}

export interface ActualizarComentarioInput {
  id: string;
  usuario_id: string;
  contenido: string;
}
