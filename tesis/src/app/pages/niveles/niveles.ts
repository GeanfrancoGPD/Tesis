import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Footer } from '../../components/footer/footer';
import { HeaderComponent } from '../../components/header/header';
import { LevelMap } from '../../components/organism/level-map/level-map';
import { LevelPreview } from '../../components/organism/level-preview/level-preview';
import { EstadoNivel, MapaNiveles, NivelVista } from '../../interfaces/level.interface';
import { MundosService } from '../../services/mundosService';
import { NivelesService } from '../../services/nivelesService';
import { TemaService } from '../../services/themeService';
import { UsuarioService } from '../../services/usuarioService';

@Component({
  imports: [Footer, HeaderComponent, LevelMap, LevelPreview],
  standalone: true,
  selector: 'app-niveles',
  styleUrl: './niveles.css',
  templateUrl: './niveles.html',
})
export class Niveles {
  readonly usuarioService = inject(UsuarioService);
  readonly mapa = signal<MapaNiveles | null>(null);
  readonly nivelSeleccionado = signal<NivelVista | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly mundosService = inject(MundosService);
  private readonly nivelesService = inject(NivelesService);
  private readonly temaService = inject(TemaService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.cargarMapa(params.get('mundoId') ?? '');
    });
  }

  alternarTema(): void {
    this.temaService.alternarTema();
  }

  seleccionarNivel(nivel: NivelVista): void {
    this.nivelSeleccionado.set(nivel);
  }

  cerrarNivel(): void {
    this.nivelSeleccionado.set(null);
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
    this.nivelSeleccionado.set(null);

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

          this.mapa.set({
            mundoId: mundo.id,
            mundoOrden: mundo.orden,
            mundoNombre: mundo.titulo,
            descripcion: mundo.descripcion,
            niveles: sesiones.map((sesion) => ({
              id: sesion.id,
              numero: sesion.orden,
              nombre: sesion.titulo,
              descripcion:
                sesion.tipo_sesion === 'guardian'
                  ? `Sesión guardián · ${sesion.xp_recompensa} XP de recompensa.`
                  : `Sesión · ${sesion.xp_recompensa} XP de recompensa.`,
              nota: sesion.puntaje_obtenido,
              xpRecompensa: sesion.xp_recompensa,
              xpGanada: sesion.xp_ganada,
              intentos: sesion.intentos,
              estado: this.mapearEstado(sesion.estado),
            })),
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
