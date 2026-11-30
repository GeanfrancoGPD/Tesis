import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { ApiResponse } from '../interfaces/api.interface';
import { ResumenMundos } from '../interfaces/world.interface';

@Injectable({ providedIn: 'root' })
export class MundosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.API_URL.replace(/\/+$/, '');

  obtenerMundos(): Observable<ResumenMundos> {
    return this.http
      .get<ApiResponse<ResumenMundos>>(`${this.apiUrl}/gamificacion/mundos`, {
        withCredentials: true,
      })
      .pipe(map((respuesta) => respuesta.data));
  }
}
