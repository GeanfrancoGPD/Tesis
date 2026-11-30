import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { ApiResponse } from '../interfaces/api.interface';
import { SesionMundo } from '../interfaces/level.interface';

@Injectable({ providedIn: 'root' })
export class NivelesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL.replace(/\/+$/, '');

  obtenerSesiones(mundoId: string): Observable<SesionMundo[]> {
    const id = encodeURIComponent(mundoId);
    return this.http
      .get<ApiResponse<SesionMundo[]>>(
        `${this.apiUrl}/gamificacion/mundos/${id}/sesiones`,
        { withCredentials: true },
      )
      .pipe(map((respuesta) => respuesta.data));
  }
}
