import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment.development';
import EstadisticasJugador from '../interfaces/user.interface';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  readonly apiUrl = environment.API_URL;

  readonly estaAutenticado = signal(false);
  readonly sesionVerificada = signal(false);
  readonly estadisticas = signal<EstadisticasJugador>({
    nivel: 1,
    xpActual: 0,
    xpSiguienteNivel: 500,
    jefeFinalDerrotado: false,
    urlAvatar: 'assets/sprites/artur-professor.png',
  });

  readonly porcentajeXp = computed(() => {
    const { xpActual, xpSiguienteNivel } = this.estadisticas();
    return xpSiguienteNivel > 0
      ? Math.min(100, Math.round((xpActual / xpSiguienteNivel) * 100))
      : 0;
  });

  login(correo: string, password: string): Observable<unknown> {
    return this.http
      .post<unknown>(
        `${this.apiUrl}auth/login`,
        { correo, password },
        { withCredentials: true },
      )
      .pipe(tap((respuesta) => this.establecerSesionDesdeLogin(respuesta)));
  }

  register(correo: string, password: string, nombre_usuario: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}auth/register`, {
      correo,
      password,
      nombre_usuario,
    });
  }

  logout(): Observable<unknown> {
    return this.http
      .post(`${this.apiUrl}auth/logout`, {}, { withCredentials: true })
      .pipe(tap(() => this.limpiarSesion()));
  }

  updateProfile(
    nombre_usuario: string,
    correo: string,
    newPassword?: string,
  ): Observable<unknown> {
    return this.http
      .put<unknown>(
        `${this.apiUrl}auth/update-profile`,
        { nombre_usuario, correo, newPassword },
        { withCredentials: true },
      )
      .pipe(
        tap((respuesta) => {
          const usuario = this.extraerUsuario(respuesta);
          if (usuario) {
            this.establecerUsuarioDesdeBackend({ ...this.estadisticas(), ...usuario });
            return;
          }

          this.estadisticas.update((actuales) => ({
            ...actuales,
            nombreUsuario: nombre_usuario,
            correo,
          }));
        }),
      );
  }

  deleteAccount(): Observable<unknown> {
    return this.http
      .delete(`${this.apiUrl}auth/delete-user`, { withCredentials: true })
      .pipe(tap(() => this.limpiarSesion()));
  }

  checkSession(): Observable<unknown> {
    return this.http
      .get<unknown>(`${this.apiUrl}auth/check-session`, { withCredentials: true })
      .pipe(
        tap((respuesta) => this.actualizarEstadoDesdeVerificacion(respuesta)),
        catchError((error: unknown) => {
          this.limpiarSesion();
          return throwError(() => error);
        }),
      );
  }

  verificarSesionBackend(forzarVerificacion = false): Observable<boolean> {
    if (!forzarVerificacion && this.estaAutenticado() && this.sesionVerificada()) {
      return of(true);
    }

    return this.checkSession().pipe(
      map(() => this.estaAutenticado()),
      catchError(() => of(false)),
    );
  }

  limpiarSesion(): void {
    this.estaAutenticado.set(false);
    this.sesionVerificada.set(true);
    this.estadisticas.set({
      nivel: 1,
      xpActual: 0,
      xpSiguienteNivel: 500,
      jefeFinalDerrotado: false,
      urlAvatar: 'assets/sprites/artur-professor.png',
    });
  }

  sumarXp(cantidad: number): void {
    this.estadisticas.update((stats) => {
      let nuevaXp = stats.xpActual + cantidad;
      let nuevoNivel = stats.nivel;
      let metaXp = stats.xpSiguienteNivel;

      while (metaXp > 0 && nuevaXp >= metaXp) {
        nuevaXp -= metaXp;
        nuevoNivel += 1;
        metaXp = 500;
      }

      return {
        ...stats,
        nivel: nuevoNivel,
        xpActual: nuevaXp,
        xpSiguienteNivel: metaXp,
      };
    });
  }

  actualizarProgresoGamificacion(xpTotal: number, nivelActual: number): void {
    const nivel = Math.max(1, nivelActual);
    const xpEnNivel = Math.max(0, xpTotal - (nivel - 1) * 500);

    this.estadisticas.update((actuales) => ({
      ...actuales,
      nivel,
      xpActual: xpEnNivel,
      xpSiguienteNivel: 500,
    }));
  }

  private establecerSesionDesdeLogin(respuesta: unknown): void {
    const usuario = this.extraerUsuario(respuesta);
    if (usuario) {
      this.establecerUsuarioDesdeBackend(usuario);
      return;
    }

    this.estaAutenticado.set(true);
    this.sesionVerificada.set(true);
  }

  private actualizarEstadoDesdeVerificacion(respuesta: unknown): void {
    const { autenticado, usuario } = this.leerEstadoSesion(respuesta);
    if (!autenticado) {
      this.limpiarSesion();
      return;
    }

    if (usuario) {
      this.establecerUsuarioDesdeBackend(usuario);
      return;
    }

    this.estaAutenticado.set(true);
    this.sesionVerificada.set(true);
  }

  private establecerUsuarioDesdeBackend(valor: Record<string, unknown>): void {
    const nivel = Number(valor['nivel_actual'] ?? valor['nivel'] ?? 1);
    const xpTotal = Number(valor['xp_total'] ?? valor['xpActual'] ?? 0);
    const xpActual =
      valor['xpActual'] !== undefined
        ? xpTotal
        : Math.max(0, xpTotal - (nivel - 1) * 500);
    this.estadisticas.set({
      id: valor['id'] === undefined ? undefined : String(valor['id']),
      nombreUsuario: this.valorTexto(valor['nombre_usuario'] ?? valor['nombreUsuario']),
      correo: this.valorTexto(valor['correo']),
      nivel,
      xpActual,
      xpSiguienteNivel: Number(valor['xpSiguienteNivel'] ?? 500),
      jefeFinalDerrotado: Boolean(valor['jefe_final_derrotado'] ?? valor['jefeFinalDerrotado']),
      urlAvatar: this.valorTexto(valor['urlAvatar']) ?? 'assets/sprites/artur-professor.png',
    });
    this.estaAutenticado.set(true);
    this.sesionVerificada.set(true);
  }

  private leerEstadoSesion(respuesta: unknown): {
    autenticado: boolean;
    usuario: Record<string, unknown> | null;
  } {
    if (typeof respuesta === 'boolean') {
      return { autenticado: respuesta, usuario: null };
    }

    const registro = this.comoRegistro(respuesta);
    const data = this.comoRegistro(registro?.['data']);
    const usuario = this.extraerUsuario(respuesta);
    const estado =
      registro?.['autenticado'] ??
      registro?.['estaAutenticado'] ??
      registro?.['authenticated'] ??
      registro?.['isAuthenticated'] ??
      registro?.['loggedIn'] ??
      registro?.['isLoggedIn'] ??
      data?.['autenticado'] ??
      data?.['estaAutenticado'] ??
      data?.['authenticated'] ??
      data?.['isAuthenticated'] ??
      data?.['loggedIn'] ??
      data?.['isLoggedIn'];

    return {
      autenticado: typeof estado === 'boolean' ? estado : Boolean(usuario?.['id']),
      usuario,
    };
  }

  private extraerUsuario(valor: unknown): Record<string, unknown> | null {
    const registro = this.comoRegistro(valor);
    const data = this.comoRegistro(registro?.['data']);
    return (
      this.comoRegistro(registro?.['usuario']) ??
      this.comoRegistro(registro?.['user']) ??
      this.comoRegistro(data?.['usuario']) ??
      this.comoRegistro(data?.['user']) ??
      (data?.['id'] ? data : registro?.['id'] ? registro : null)
    );
  }

  private comoRegistro(valor: unknown): Record<string, unknown> | null {
    return typeof valor === 'object' && valor !== null
      ? (valor as Record<string, unknown>)
      : null;
  }

  private valorTexto(valor: unknown): string | undefined {
    return typeof valor === 'string' ? valor : undefined;
  }
}
