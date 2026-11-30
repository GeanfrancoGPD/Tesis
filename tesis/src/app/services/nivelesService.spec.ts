import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { NivelesService } from './nivelesService';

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
      `http://localhost:5000/api/gamificacion/mundos/${mundoId}/sesiones`,
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush({ success: true, data: [] });

    expect(sessions).toEqual([]);
  });
});
