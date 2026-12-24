import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { MundosService } from './mundosService';

describe('MundosService', () => {
  let service: MundosService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MundosService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('fetches the worlds with the authenticated session cookie', () => {
    let response: unknown;
    service.obtenerMundos().subscribe((data) => (response = data));

    const request = httpTesting.expectOne(`${environment.API_URL}mundos/progreso`);
    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      success: true,
      data: {
        mundos: [],
        gemas_desbloqueadas: 0,
        total_gemas: 0,
        jefe_final_desbloqueado: false,
      },
    });

    expect(response).toEqual({
      mundos: [],
      gemas_desbloqueadas: 0,
      total_gemas: 0,
      jefe_final_desbloqueado: false,
    });
  });
});
