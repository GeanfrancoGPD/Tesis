import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import EstadisticasJugador from '../../interfaces/user.interface';
import { AudioService } from '../../services/audioService';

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

  // Estado local de la interfaz
  menuMovilAbierto = signal(false);
  estaSilenciado = this.audioService.silenciado;
  esTemaOscuro = signal(true);

  // Eventos hacia el componente padre
  cambiarTema = output<boolean>();
  cambiarSonido = output<boolean>();
  abrirPerfil = output<void>();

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

  alternarSonido(): void {
    this.audioService.alternarSilencio();
    this.cambiarSonido.emit(this.estaSilenciado());
  }

  alternarTema(): void {
    this.esTemaOscuro.update((oscuro) => !oscuro);
    this.cambiarTema.emit(this.esTemaOscuro());
  }
}
