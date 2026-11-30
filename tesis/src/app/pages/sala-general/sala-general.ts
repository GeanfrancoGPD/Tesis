import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../components/header/header';
import { WorldProgressCard } from '../../components/molecule/world-progress-card/world-progress-card';
import { Mundo, ResumenMundos } from '../../interfaces/world.interface';
import { MundosService } from '../../services/mundosService';
import { UsuarioService } from '../../services/usuarioService';
import { TemaService } from '../../services/themeService';

@Component({
  imports: [HeaderComponent, WorldProgressCard],
  standalone: true,
  selector: 'app-sala-general',
  styleUrl: './sala-general.css',
  templateUrl: './sala-general.html',
})
export class SalaGeneral {
  readonly usuarioService = inject(UsuarioService);
  readonly mundos = signal<Mundo[]>([]);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);
  private readonly router = inject(Router);
  private readonly temaService = inject(TemaService);
  private readonly mundosService = inject(MundosService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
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
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudieron cargar los mundos. Intenta nuevamente.');
          this.cargando.set(false);
        },
      });
  }
}
