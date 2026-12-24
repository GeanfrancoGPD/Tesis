import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NivelesService } from './nivelesService';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

describe('NivelesService', () => {
  let service: NivelesService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(NivelesService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('fetches sessions for the requested world with the authenticated session cookie', () => {
    const mundoId = 'c3d6c6d9-6a50-4ae3-b7d9-372f10c65420';
    let sessions: unknown;
    service.obtenerSesiones(mundoId).subscribe((data) => (sessions = data));

    const request = httpTesting.expectOne(
      `${environment.API_URL}sesiones/mundo/${mundoId}`,
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush({ success: true, data: [] });

    expect(sessions).toEqual([]);
  });

  it('fetches a session detail with its lesson content and questionnaire', () => {
    const sesionId = 'c3d6c6d9-6a50-4ae3-b7d9-372f10c65420';
    let response: unknown;
    service.obtenerDetalleSesion(sesionId).subscribe((detalle) => (response = detalle));

    const request = httpTesting.expectOne(
      `${environment.API_URL}sesiones/${sesionId}/detalle`,
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      success: true,
      data: {
        id: sesionId,
        contenido_teorico: { tarjetas: [], guardian: null },
        cuestionario_json: { preguntas: [] },
      },
    });

    expect(response).toEqual({
      id: sesionId,
      contenido_teorico: { tarjetas: [], guardian: null },
      cuestionario_json: { preguntas: [] },
    });
  });

  it('posts the approved status and score to register session progress', async () => {
    const sesionId = 'c3d6c6d9-6a50-4ae3-b7d9-372f10c65420';
    const responsePromise = firstValueFrom(service.completarSesion(sesionId, true, 100));

    const request = httpTesting.expectOne(
      `${environment.API_URL}sesiones/${sesionId}/completar`,
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.body).toEqual({ aprobado: true, puntaje_obtenido: 100 });
    request.flush({
      success: true,
      aprobado: true,
      xp_ganada_ahora: 100,
      xp_total: 100,
      nivel_actual: 1,
      siguiente_sesion_id: null,
    });

    await expect(responsePromise).resolves.toMatchObject({ aprobado: true, xp_ganada_ahora: 100 });
  });
});
