import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { HeaderComponent } from '../../components/header/header';
import { WorldProgressCard } from '../../components/molecule/world-progress-card/world-progress-card';
import { Mundo, ResumenMundos } from '../../interfaces/world.interface';
import { MundosService } from '../../services/mundosService';
import { UsuarioService } from '../../services/usuarioService';
import { TemaService } from '../../services/themeService';
import { AudioService } from '../../services/audioService';

@Component({
  imports: [HeaderComponent, WorldProgressCard, RouterLink],
  standalone: true,
  selector: 'app-sala-general',
  styleUrl: './sala-general.css',
  templateUrl: './sala-general.html',
})
export class SalaGeneral {
  readonly usuarioService = inject(UsuarioService);
  readonly mundos = signal<Mundo[]>([]);
  readonly gemasDesbloqueadas = signal(0);
  readonly totalGemas = signal(0);
  readonly jefeFinalDesbloqueado = signal(false);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  private readonly router = inject(Router);
  private readonly temaService = inject(TemaService);
  private readonly mundosService = inject(MundosService);
  private readonly audioService = inject(AudioService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.audioService.reproducirMusica('general');
    this.cargarMundos();
  }

  alternarTema(): void {
    this.temaService.alternarTema();
  }

  seleccionarMundo(mundo: Mundo): void {
    this.router.navigate(['/niveles', mundo.id]);
  }

  cargarMundos(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.mundosService
      .obtenerMundos()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resumen: ResumenMundos) => {
          this.mundos.set(resumen.mundos);
          this.gemasDesbloqueadas.set(resumen.gemas_desbloqueadas);
          this.totalGemas.set(resumen.total_gemas);
          this.jefeFinalDesbloqueado.set(resumen.jefe_final_desbloqueado);
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudieron cargar los mundos. Intenta nuevamente.');
          this.cargando.set(false);
        },
      });
  }
}
