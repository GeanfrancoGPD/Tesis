import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UsuarioService } from './usuarioService';

describe('UsuarioService', () => {
  let service: UsuarioService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UsuarioService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('marks the user authenticated after a successful login', () => {
    service.login('dev@example.com', 'password').subscribe();
    httpTesting.expectOne((request) => request.url.endsWith('/auth/login')).flush({
      usuario: {
        id: 'user-1',
        nombre_usuario: 'dev',
        nivel_actual: 2,
        xp_total: 50,
      },
    });

    expect(service.estaAutenticado()).toBe(true);
    expect(service.sesionVerificada()).toBe(true);
    expect(service.estadisticas().nombreUsuario).toBe('dev');
  });

  it('clears authentication and player data after logout', () => {
    service.login('dev@example.com', 'password').subscribe();
    httpTesting.expectOne((request) => request.url.endsWith('/auth/login')).flush({
      usuario: { id: 'user-1', nombre_usuario: 'dev' },
    });

    service.logout().subscribe();
    httpTesting.expectOne((request) => request.url.endsWith('/auth/logout')).flush({});

    expect(service.estaAutenticado()).toBe(false);
    expect(service.estadisticas().nombreUsuario).toBeUndefined();
  });

  it('updates authentication state from the session check response', () => {
    service.checkSession().subscribe();
    httpTesting.expectOne((request) => request.url.endsWith('/auth/check-session')).flush({
      authenticated: true,
      user: { id: 'user-1', nombre_usuario: 'dev' },
    });

    expect(service.estaAutenticado()).toBe(true);
    expect(service.estadisticas().nombreUsuario).toBe('dev');
  });

  it('updates player profile signals after a successful profile change', () => {
    service.login('dev@example.com', 'password').subscribe();
    httpTesting.expectOne((request) => request.url.endsWith('/auth/login')).flush({
      usuario: { id: 'user-1', nombre_usuario: 'dev', nivel_actual: 3, xp_total: 1200 },
    });

    service.updateProfile('new-dev', 'new@example.com').subscribe();
    httpTesting.expectOne((request) => request.url.endsWith('/auth/update-profile')).flush({});

    expect(service.estaAutenticado()).toBe(true);
    expect(service.estadisticas()).toMatchObject({
      nombreUsuario: 'new-dev',
      correo: 'new@example.com',
      nivel: 3,
      xpActual: 200,
    });
  });

  it('synchronizes XP and level values from the gamification response', () => {
    service.actualizarProgresoGamificacion(1250, 3);

    expect(service.estadisticas()).toMatchObject({
      nivel: 3,
      xpActual: 250,
      xpSiguienteNivel: 500,
    });
  });
});
