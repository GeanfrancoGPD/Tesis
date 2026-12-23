import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Footer } from '../../components/footer/footer';
import { HeaderComponent } from '../../components/header/header';
import { BossArena } from '../../components/organism/boss-arena/boss-arena';
import { BossConsole } from '../../components/organism/boss-console/boss-console';
import { BossResult } from '../../components/organism/boss-result/boss-result';
import { RespuestaVictoriaJefe, RetoJefeFinal } from '../../interfaces/boss.interface';
import { JefeFinalService } from '../../services/jefeFinalService';
import { NivelesService } from '../../services/nivelesService';
import { TemaService } from '../../services/themeService';
import { UsuarioService } from '../../services/usuarioService';
import { AudioService } from '../../services/audioService';

@Component({
  selector: 'app-jefe-final',
  standalone: true,
  imports: [HeaderComponent, Footer, RouterLink, BossArena, BossConsole, BossResult],
  templateUrl: './jefe-final.html',
  styleUrl: './jefe-final.css',
})
export class JefeFinal {
  readonly usuarioService = inject(UsuarioService);
  private readonly route = inject(ActivatedRoute);
  private readonly jefeFinalService = inject(JefeFinalService);
  private readonly nivelesService = inject(NivelesService);
  private readonly temaService = inject(TemaService);
  private readonly audioService = inject(AudioService);
  private readonly destroyRef = inject(DestroyRef);

  readonly mundoId = signal<string | null>(null);
  readonly sesionId = signal<string | null>(null);
  readonly rutaRegreso = computed(() =>
    this.mundoId() ? ['/niveles', this.mundoId()!] : ['/sala-general'],
  );

  readonly maxVidas = 3;
  readonly bossMaxHp = 1000;

  readonly retos = signal<RetoJefeFinal[]>([]);
  readonly rondaActual = signal(0);
  readonly vidasArtur = signal(this.maxVidas);
  readonly estadoCombate = signal<'combate' | 'victoria' | 'derrota'>('combate');
  readonly estadoTurno = signal<'esperando' | 'acierto' | 'error'>('esperando');
  readonly feedbackRonda = signal<{ tipo: 'acierto' | 'error'; mensaje: string } | null>(null);
  readonly cargando = signal(true);
  readonly procesando = signal(false);
  readonly errorCarga = signal<string | null>(null);
  readonly respuestaVictoria = signal<RespuestaVictoriaJefe | null>(null);

  readonly retoActual = computed(() => this.retos()[this.rondaActual()] ?? null);

  readonly bossHp = computed(() => {
    const total = this.retos().length;
    if (total === 0) return this.bossMaxHp;
    if (this.estadoCombate() === 'victoria') return 0;
    const danioPorRonda = this.bossMaxHp / total;
    return Math.max(0, Math.round(this.bossMaxHp - this.rondaActual() * danioPorRonda));
  });

  constructor() {
    this.audioService.reproducirMusica('jefe');
    this.destroyRef.onDestroy(() => {
      this.audioService.detenerMusica();
    });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.mundoId.set(params.get('mundoId'));
      this.sesionId.set(params.get('sesionId'));
      this.cargarArena();
    });
  }

  alternarTema(): void {
    this.temaService.alternarTema();
  }

  cargarArena(): void {
    this.cargando.set(true);
    this.errorCarga.set(null);

    const mundoIdActual = this.mundoId();
    const origen$ = mundoIdActual
      ? this.jefeFinalService.obtenerRetosPorMundo(mundoIdActual)
      : this.jefeFinalService.obtenerArenaFinal();

    origen$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (listaRetos) => {
          this.retos.set(listaRetos);
          this.reiniciarEstadoCombate();
          this.cargando.set(false);
        },
        error: (err) => {
          const mensaje =
            err?.status === 403
              ? 'Aún no has desbloqueado todas las gemas de los mundos para enfrentar al Jefe Final.'
              : err?.error?.message || 'No se pudo cargar la arena del Jefe Final.';
          this.errorCarga.set(mensaje);
          this.cargando.set(false);
        },
      });
  }

  procesarAtaque(esCorrecto: boolean): void {
    if (this.procesando() || this.estadoCombate() !== 'combate') return;

    if (!esCorrecto) {
      this.estadoTurno.set('error');
      const nuevasVidas = Math.max(0, this.vidasArtur() - 1);
      this.vidasArtur.set(nuevasVidas);

      if (nuevasVidas === 0) {
        this.audioService.reproducirDerrota();
        this.estadoCombate.set('derrota');
        this.feedbackRonda.set(null);
      } else {
        this.audioService.reproducirDanioArtur();
        this.feedbackRonda.set({
          tipo: 'error',
          mensaje: '⚠️ Error de sintaxis o condición fallida: Artur recibió un contraataque.',
        });
        setTimeout(() => {
          if (this.estadoTurno() === 'error') {
            this.estadoTurno.set('esperando');
          }
        }, 700);
      }
      return;
    }

    this.estadoTurno.set('acierto');
    this.audioService.reproducirAtaqueCritico();
    const esUltimaRonda = this.rondaActual() >= this.retos().length - 1;

    if (esUltimaRonda) {
      this.procesando.set(true);
      this.feedbackRonda.set({
        tipo: 'acierto',
        mensaje: '⚔️ ¡GOLPE FINAL! Registrando tu victoria...',
      });

      const sesionGuardianId = this.sesionId();
      if (sesionGuardianId) {
        this.nivelesService
          .completarSesion(sesionGuardianId, true, 100)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            next: (res) => {
              this.audioService.reproducirVictoria();
              if (res.xp_total !== undefined && res.nivel_actual !== undefined) {
                this.usuarioService.actualizarProgresoGamificacion(res.xp_total, res.nivel_actual);
              }
              this.respuestaVictoria.set({
                success: true,
                message: '¡Has derrotado al Guardián del Mundo y obtenido su gema!',
                xp_total: res.xp_total ?? this.usuarioService.estadisticas().xpActual,
                nivel_actual: res.nivel_actual ?? this.usuarioService.estadisticas().nivel,
                jefe_final_derrotado: false,
              });
              this.estadoCombate.set('victoria');
              this.procesando.set(false);
            },
            error: () => {
              this.estadoCombate.set('victoria');
              this.procesando.set(false);
            },
          });
        return;
      }

      this.jefeFinalService
        .registrarVictoria()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (respuesta) => {
            this.audioService.reproducirVictoria();
            this.respuestaVictoria.set(respuesta);
            this.estadoCombate.set('victoria');
            this.procesando.set(false);
            this.usuarioService
              .verificarSesionBackend(true)
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe();
          },
          error: () => {
            this.estadoCombate.set('victoria');
            this.procesando.set(false);
          },
        });
      return;
    }

    this.procesando.set(true);
    this.feedbackRonda.set({
      tipo: 'acierto',
      mensaje: '⚔️ ¡GOLPE CRÍTICO! Has quebrado la defensa del Bug Supremo. Avanzando de ronda...',
    });

    setTimeout(() => {
      this.rondaActual.update((r) => r + 1);
      this.estadoTurno.set('esperando');
      this.feedbackRonda.set(null);
      this.procesando.set(false);
    }, 950);
  }

  reintentarBatalla(): void {
    this.reiniciarEstadoCombate();
  }

  private reiniciarEstadoCombate(): void {
    this.rondaActual.set(0);
    this.vidasArtur.set(this.maxVidas);
    this.estadoCombate.set('combate');
    this.estadoTurno.set('esperando');
    this.feedbackRonda.set(null);
    this.procesando.set(false);
    this.respuestaVictoria.set(null);
  }
}
