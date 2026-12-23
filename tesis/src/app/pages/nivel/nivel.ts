import { Component, DestroyRef, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EMPTY, catchError, map, of, switchMap } from 'rxjs';
import { Footer } from '../../components/footer/footer';
import { HeaderComponent } from '../../components/header/header';
import { FaseExploracion } from '../../components/organism/fase-exploracion/fase-exploracion';
import { FeedbackArtur } from '../../components/organism/feedback-artur/feedback-artur';
import { MiniTest } from '../../components/organism/mini-test/mini-test';
import {
  ContenidoTeorico,
  CuestionarioJson,
  RespuestaCompletarSesion,
  ResultadoCuestionario,
  SesionDetalle,
} from '../../interfaces/session-content.interface';
import { NivelesService } from '../../services/nivelesService';
import { TemaService } from '../../services/themeService';
import { UsuarioService } from '../../services/usuarioService';
import { AudioService } from '../../services/audioService';

type FaseNivel = 'exploracion' | 'mini-test' | 'feedback';

@Component({
  imports: [Footer, HeaderComponent, FaseExploracion, MiniTest, FeedbackArtur, RouterLink],
  selector: 'app-nivel',
  standalone: true,
  styleUrl: './nivel.css',
  templateUrl: './nivel.html',
})
export class Nivel {
  readonly usuarioService = inject(UsuarioService);
  readonly sesion = signal<SesionDetalle | null>(null);
  readonly fase = signal<FaseNivel>('exploracion');
  readonly resultado = signal<ResultadoCuestionario | null>(null);
  readonly respuestaBackend = signal<RespuestaCompletarSesion | null>(null);
  readonly cargando = signal(true);
  readonly enviando = signal(false);
  readonly error = signal<string | null>(null);

  private readonly miniTest = viewChild(MiniTest);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly nivelesService = inject(NivelesService);
  private readonly temaService = inject(TemaService);
  private readonly audioService = inject(AudioService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.audioService.reproducirMusica('general');
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const sesionId = params.get('sesionId');
          if (!sesionId) {
            this.error.set('No se indicó una sesión para cargar.');
            this.cargando.set(false);
            return EMPTY;
          }

          this.cargando.set(true);
          this.error.set(null);
          this.sesion.set(null);
          this.resultado.set(null);
          this.respuestaBackend.set(null);
          this.fase.set('exploracion');

          return this.nivelesService.obtenerDetalleSesion(sesionId).pipe(
            map((detalle) => ({ detalle, error: null })),
            catchError(() =>
              of({
                detalle: null,
                error: 'No se pudo cargar el contenido del nivel. Intenta nuevamente.',
              }),
            ),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(({ detalle, error }) => {
        if (error || !detalle) {
          this.error.set(error ?? 'No se pudo cargar el contenido del nivel.');
          this.cargando.set(false);
          return;
        }

        if (detalle.tipo_sesion === 'guardian') {
          this.router.navigate(['/jefe-final'], {
            queryParams: { mundoId: detalle.mundo_id, sesionId: detalle.id },
            replaceUrl: true,
          });
          return;
        }

        const errorContenido = this.validarContenido(detalle);
        if (errorContenido) {
          this.error.set(errorContenido);
          this.cargando.set(false);
          return;
        }

        this.sesion.set(detalle);
        if (!this.tieneExploracion(detalle)) {
          this.fase.set('mini-test');
        }
        this.cargando.set(false);
      });
  }

  alternarTema(): void {
    this.temaService.alternarTema();
  }

  verMiniTest(): void {
    this.fase.set('mini-test');
  }

  verTarjetas(): void {
    this.fase.set('exploracion');
  }

  comprobarCuestionario(resultado: ResultadoCuestionario): void {
    const sesion = this.sesion();
    if (!sesion || this.enviando()) return;

    this.enviando.set(true);
    this.error.set(null);
    this.nivelesService
      .completarSesion(sesion.id, resultado.aprobado, resultado.puntaje_obtenido)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (respuesta) => {
          if (
            respuesta.aprobado &&
            respuesta.xp_total !== undefined &&
            respuesta.nivel_actual !== undefined
          ) {
            this.usuarioService.actualizarProgresoGamificacion(
              respuesta.xp_total,
              respuesta.nivel_actual,
            );
          }

          this.resultado.set({ ...resultado, aprobado: respuesta.aprobado });
          this.respuestaBackend.set(respuesta);
          this.fase.set('feedback');
          this.enviando.set(false);
          if (respuesta.aprobado) {
            this.audioService.reproducirVictoria();
          } else {
            this.audioService.reproducirError();
          }
        },
        error: () => {
          this.error.set(
            'No se pudo registrar el resultado. Intenta comprobar tu respuesta otra vez.',
          );
          this.enviando.set(false);
        },
      });
  }

  continuar(): void {
    const siguienteSesionId = this.respuestaBackend()?.siguiente_sesion_id;
    const mundoId = this.sesion()?.mundo_id;

    if (siguienteSesionId) {
      this.router.navigate(['/nivel', siguienteSesionId]);
    } else if (mundoId) {
      this.router.navigate(['/niveles', mundoId]);
    }
  }

  reintentar(): void {
    this.resultado.set(null);
    this.respuestaBackend.set(null);
    this.miniTest()?.reiniciar();
    this.fase.set('exploracion');
  }

  cargarDeNuevo(): void {
    const sesionId = this.route.snapshot.paramMap.get('sesionId');
    if (!sesionId) {
      this.router.navigate(['/sala-general']);
      return;
    }
    this.cargando.set(true);
    this.error.set(null);
    this.nivelesService
      .obtenerDetalleSesion(sesionId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (detalle) => {
          const errorContenido = this.validarContenido(detalle);
          if (errorContenido) {
            this.error.set(errorContenido);
          } else {
            this.sesion.set(detalle);
            this.fase.set(this.tieneExploracion(detalle) ? 'exploracion' : 'mini-test');
          }
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudo cargar el contenido del nivel. Intenta nuevamente.');
          this.cargando.set(false);
        },
      });
  }

  tieneExploracion(detalle: SesionDetalle | null = this.sesion()): boolean {
    return Array.isArray(detalle?.contenido_teorico?.tarjetas) &&
      detalle.contenido_teorico.tarjetas.length > 0;
  }

  private validarContenido(detalle: SesionDetalle): string | null {
    const contenido = detalle.contenido_teorico;
    const cuestionario = detalle.cuestionario_json;
    const esGuardianSinTarjetas =
      detalle.tipo_sesion === 'guardian' &&
      (!contenido || !Array.isArray(contenido.tarjetas) || contenido.tarjetas.length === 0);

    if (!esGuardianSinTarjetas && (!contenido || !Array.isArray(contenido.tarjetas))) {
      return 'El contenido teórico de este nivel no tiene un formato válido.';
    }
    if (!cuestionario || !Array.isArray(cuestionario.preguntas)) {
      return 'El cuestionario de este nivel no tiene un formato válido.';
    }

    if (!esGuardianSinTarjetas) {
      const tarjetas = [...contenido.tarjetas].sort((a, b) => a.orden - b.orden);
      const badges = new Set(tarjetas.map((tarjeta) => tarjeta.badge));
      if (
        tarjetas.length !== 3 ||
        !badges.has('TEORÍA') ||
        !badges.has('SINTAXIS') ||
        !badges.has('SIMULADOR') ||
        tarjetas.some((tarjeta, indice) => tarjeta.orden !== indice + 1)
      ) {
        return 'El contenido del nivel debe incluir una tarjeta de teoría, un ejemplo y un simulador.';
      }
      const tarjetaConcepto = tarjetas.find((tarjeta) => tarjeta.badge === 'TEORÍA');
      const tarjetaEjemplo = tarjetas.find((tarjeta) => tarjeta.badge === 'SINTAXIS');
      const configuracionSimulador = tarjetas.find(
        (tarjeta) => tarjeta.badge === 'SIMULADOR',
      )?.simulador;
      if (!tarjetaConcepto?.analogia || !tarjetaEjemplo?.codigo) {
        return 'El contenido teórico debe incluir una analogía y un ejemplo de código.';
      }
      if (
        !configuracionSimulador ||
        !Array.isArray(configuracionSimulador.valores_prueba) ||
        configuracionSimulador.valores_prueba.length === 0
      ) {
        return 'La tarjeta de simulación debe tener una configuración y acciones de memoria.';
      }
    }
    if (
      cuestionario.preguntas.length === 0 ||
      cuestionario.preguntas.some(
        (pregunta) =>
          !Array.isArray(pregunta.opciones) ||
          pregunta.opciones.length !== 4 ||
          !(['A', 'B', 'C', 'D'] as const).every((letra) =>
            pregunta.opciones.some((opcion) => opcion.id === letra),
          ),
      )
    ) {
      return 'Cada pregunta debe incluir sus cuatro opciones: A, B, C y D.';
    }
    if (
      cuestionario.preguntas.some(
        (pregunta) =>
          !pregunta.opciones.some((opcion) => opcion.id === pregunta.respuesta_correcta),
      )
    ) {
      return 'Cada pregunta debe indicar una respuesta correcta presente entre sus opciones.';
    }
    return null;
  }
}
