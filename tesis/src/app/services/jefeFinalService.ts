import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { ApiResponse } from '../interfaces/api.interface';
import { RespuestaVictoriaJefe, RetoJefeFinal } from '../interfaces/boss.interface';

@Injectable({ providedIn: 'root' })
export class JefeFinalService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL.replace(/\/+$/, '');

  obtenerArenaFinal(): Observable<RetoJefeFinal[]> {
    return this.http
      .get<ApiResponse<RetoJefeFinal[]>>(`${this.apiUrl}/jefes/final`, {
        withCredentials: true,
      })
      .pipe(map((respuesta) => respuesta.data));
  }

  obtenerRetosPorMundo(mundoId: string): Observable<RetoJefeFinal[]> {
    return this.http
      .get<ApiResponse<RetoJefeFinal[]>>(`${this.apiUrl}/jefes`, {
        withCredentials: true,
      })
      .pipe(map((respuesta) => respuesta.data.filter((reto) => reto.mundo_id === mundoId)));
  }

  registrarVictoria(): Observable<RespuestaVictoriaJefe> {
    return this.http.post<RespuestaVictoriaJefe>(
      `${this.apiUrl}/jefes/final/completar`,
      {},
      { withCredentials: true },
    );
  }
}
