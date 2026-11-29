// src/app/interfaces/user.interface.ts
export default interface EstadisticasJugador {
  id?: string;
  nombreUsuario?: string;
  correo?: string;
  nivel: number;
  xpActual: number;
  xpSiguienteNivel: number;
  jefeFinalDerrotado?: boolean;
  urlAvatar?: string;
}
