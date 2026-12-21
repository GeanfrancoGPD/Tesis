import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { ApiResponse } from '../interfaces/api.interface';
import { SesionMundo } from '../interfaces/level.interface';
import { RespuestaCompletarSesion, SesionDetalle } from '../interfaces/session-content.interface';

@Injectable({ providedIn: 'root' })
export class NivelesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL.replace(/\/+$/, '');

  obtenerSesiones(mundoId: string): Observable<SesionMundo[]> {
    const id = encodeURIComponent(mundoId);
    return this.http
      .get<ApiResponse<SesionMundo[]>>(
        `${this.apiUrl}/sesiones/mundo/${id}`,
        { withCredentials: true },
      )
      .pipe(map((respuesta) => respuesta.data));
  }

  obtenerDetalleSesion(sesionId: string): Observable<SesionDetalle> {
    const id = encodeURIComponent(sesionId);
    return this.http
      .get<ApiResponse<SesionDetalle>>(`${this.apiUrl}/sesiones/${id}/detalle`, {
        withCredentials: true,
      })
      .pipe(map((respuesta) => respuesta.data));
  }

  completarSesion(
    sesionId: string,
    aprobado: boolean,
    puntajeObtenido: number,
  ): Observable<RespuestaCompletarSesion> {
    const id = encodeURIComponent(sesionId);
    return this.http.post<RespuestaCompletarSesion>(
      `${this.apiUrl}/sesiones/${id}/completar`,
      { aprobado, puntaje_obtenido: puntajeObtenido },
      { withCredentials: true },
    );
  }
}
