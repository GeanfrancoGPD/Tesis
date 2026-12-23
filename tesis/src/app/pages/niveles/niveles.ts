import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Footer } from '../../components/footer/footer';
import { HeaderComponent } from '../../components/header/header';
import { LevelMap } from '../../components/organism/level-map/level-map';
import { EstadoNivel, MapaNiveles, NivelVista } from '../../interfaces/level.interface';
import { MundosService } from '../../services/mundosService';
import { NivelesService } from '../../services/nivelesService';
import { TemaService } from '../../services/themeService';
import { UsuarioService } from '../../services/usuarioService';
import { AudioService } from '../../services/audioService';

@Component({
  imports: [Footer, HeaderComponent, LevelMap],
  standalone: true,
  selector: 'app-niveles',
  styleUrl: './niveles.css',
  templateUrl: './niveles.html',
})
export class Niveles {
  readonly usuarioService = inject(UsuarioService);
  readonly mapa = signal<MapaNiveles | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly mundosService = inject(MundosService);
  private readonly nivelesService = inject(NivelesService);
  private readonly temaService = inject(TemaService);
  private readonly audioService = inject(AudioService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.audioService.reproducirMusica('general');
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.cargarMapa(params.get('mundoId') ?? '');
    });
  }

  alternarTema(): void {
    this.temaService.alternarTema();
  }

  seleccionarNivel(nivel: NivelVista): void {
    if (nivel.estado !== 'bloqueado') {
      this.router.navigate(['/nivel', nivel.id]);
    }
  }

  cargarDeNuevo(): void {
    this.cargarMapa(this.route.snapshot.paramMap.get('mundoId') ?? '');
  }

  private cargarMapa(mundoId: string): void {
    if (!mundoId) {
      this.router.navigate(['/sala-general']);
      return;
    }

    this.cargando.set(true);
    this.error.set(null);
    this.mapa.set(null);
    forkJoin({
      resumen: this.mundosService.obtenerMundos(),
      sesiones: this.nivelesService.obtenerSesiones(mundoId),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ resumen, sesiones }) => {
          const mundo = resumen.mundos.find((item) => item.id === mundoId);
          if (!mundo) {
            this.router.navigate(['/sala-general']);
            return;
          }

          const sesionesNormales = sesiones.filter((sesion) => sesion.tipo_sesion !== 'guardian');
          const sesionGuardian = sesiones.find((sesion) => sesion.tipo_sesion === 'guardian') ?? null;

          this.mapa.set({
            mundoId: mundo.id,
            mundoOrden: mundo.orden,
            mundoNombre: mundo.titulo,
            descripcion: mundo.descripcion,
            niveles: sesionesNormales.map((sesion) => ({
              id: sesion.id,
              numero: sesion.orden,
              nombre: sesion.titulo,
              tipoSesion: sesion.tipo_sesion,
              descripcion: `Sesión · ${sesion.xp_recompensa} XP de recompensa.`,
              nota: sesion.puntaje_obtenido,
              xpRecompensa: sesion.xp_recompensa,
              xpGanada: sesion.xp_ganada,
              intentos: sesion.intentos,
              estado: this.mapearEstado(sesion.estado),
            })),
            guardian: sesionGuardian
              ? {
                  id: sesionGuardian.id,
                  numero: sesionGuardian.orden,
                  nombre: sesionGuardian.titulo,
                  tipoSesion: sesionGuardian.tipo_sesion,
                  descripcion: `Sesión guardián · ${sesionGuardian.xp_recompensa} XP de recompensa.`,
                  nota: sesionGuardian.puntaje_obtenido,
                  xpRecompensa: sesionGuardian.xp_recompensa,
                  xpGanada: sesionGuardian.xp_ganada,
                  intentos: sesionGuardian.intentos,
                  estado: this.mapearEstado(sesionGuardian.estado),
                }
              : null,
            jefeFinalDisponible: resumen.jefe_final_desbloqueado,
          });
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudieron cargar los niveles. Intenta nuevamente.');
          this.cargando.set(false);
        },
      });
  }

  private mapearEstado(estado: 'bloqueado' | 'activo' | 'completado'): EstadoNivel {
    return estado === 'activo' ? 'actual' : estado;
  }
}
