import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import EstadisticasJugador from '../../interfaces/user.interface';
import { AudioService } from '../../services/audioService';
import { UsuarioService } from '../../services/usuarioService';

@Component({
  imports: [CommonModule, RouterLink],
  standalone: true,
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class HeaderComponent {
  // Inputs reactivos con Signals
  estaAutenticado = input<boolean>(false);
  estadisticas = input<EstadisticasJugador>({
    nivel: 3,
    xpActual: 350,
    xpSiguienteNivel: 500,
  });

  private readonly audioService = inject(AudioService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // Estado local de la interfaz
  menuMovilAbierto = signal(false);
  menuPerfilAbierto = signal(false);
  cerrandoSesion = signal(false);
  errorCerrarSesion = signal<string | null>(null);
  estaSilenciado = this.audioService.silenciado;
  esTemaOscuro = signal(true);

  // Eventos hacia el componente padre
  cambiarTema = output<boolean>();
  cambiarSonido = output<boolean>();

  // Cálculos derivados para la barra de experiencia
  porcentajeXp = computed(() => {
    const { xpActual, xpSiguienteNivel } = this.estadisticas();
    if (xpSiguienteNivel <= 0) return 0;
    return Math.min(100, Math.round((xpActual / xpSiguienteNivel) * 100));
  });

  xpRestante = computed(() => {
    const { xpActual, xpSiguienteNivel } = this.estadisticas();
    return Math.max(0, xpSiguienteNivel - xpActual);
  });

  nivelFormateado = computed(() => this.estadisticas().nivel.toString().padStart(2, '0'));

  alternarMenuMovil(): void {
    this.menuMovilAbierto.update((abierto) => !abierto);
  }

  alternarMenuPerfil(): void {
    this.menuPerfilAbierto.update((abierto) => !abierto);
    this.errorCerrarSesion.set(null);
  }

  cerrarSesion(): void {
    if (this.cerrandoSesion()) return;

    this.cerrandoSesion.set(true);
    this.errorCerrarSesion.set(null);
    this.usuarioService
      .logout()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.menuPerfilAbierto.set(false);
          this.cerrandoSesion.set(false);
          void this.router.navigate(['/auth']);
        },
        error: () => {
          this.cerrandoSesion.set(false);
          this.errorCerrarSesion.set('No se pudo cerrar la sesión. Inténtalo de nuevo.');
        },
      });
  }

  alternarSonido(): void {
    this.audioService.alternarSilencio();
    this.cambiarSonido.emit(this.estaSilenciado());
  }

  alternarTema(): void {
    this.esTemaOscuro.update((oscuro) => !oscuro);
    this.cambiarTema.emit(this.esTemaOscuro());
  }
}
