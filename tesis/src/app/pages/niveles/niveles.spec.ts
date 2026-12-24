import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Niveles } from './niveles';

describe('Niveles', () => {
  let component: Niveles;
  let fixture: ComponentFixture<Niveles>;
  let httpTesting: HttpTestingController;
  const mundoId = 'c3d6c6d9-6a50-4ae3-b7d9-372f10c65420';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Niveles],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ mundoId })),
            snapshot: { paramMap: convertToParamMap({ mundoId }) },
          },
        },
      ],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Niveles);
    component = fixture.componentInstance;
    httpTesting
      .expectOne(`${environment.API_URL}gamificacion/mundos`)
      .flush({
        success: true,
        data: {
          mundos: [
            {
              id: mundoId,
              orden: 1,
              titulo: 'Fundamentos',
              subtitulo: 'Aprende lo básico',
              descripcion: 'Conoce las bases.',
              nombre_gema: 'Gema inicial',
              icono_slug: 'fundamentos',
              total_sesiones: 2,
              sesiones_completadas: 1,
              gema_desbloqueada: true,
            },
          ],
          gemas_desbloqueadas: 1,
          total_gemas: 1,
          jefe_final_desbloqueado: false,
        },
      });
    httpTesting
      .expectOne(`${environment.API_URL}gamificacion/mundos/${mundoId}/sesiones`)
      .flush({
        success: true,
        data: [
          {
            id: 'sesion-1',
            mundo_id: mundoId,
            orden: 1,
            titulo: 'Variables',
            tipo_sesion: 'normal',
            xp_recompensa: 50,
            estado: 'completado',
            puntaje_obtenido: 92,
            xp_ganada: 45,
            intentos: 1,
          },
          {
            id: 'sesion-2',
            mundo_id: mundoId,
            orden: 2,
            titulo: 'Condicionales',
            tipo_sesion: 'normal',
            xp_recompensa: 75,
            estado: 'activo',
            puntaje_obtenido: null,
            xp_ganada: null,
            intentos: 0,
          },
        ],
      });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => httpTesting.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the world and session data from the API', () => {
    expect(component.mapa()?.mundoNombre).toBe('Fundamentos');
    expect(component.mapa()?.niveles[0].nota).toBe(92);
    expect(component.mapa()?.niveles[0].estado).toBe('completado');
    expect(component.mapa()?.niveles[1].estado).toBe('actual');
  });
});
