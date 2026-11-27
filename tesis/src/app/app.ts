import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TemaService } from './services/themeService';
import EstadisticasJugador from './interfaces/user.interface';

@Component({
  imports: [RouterOutlet, CommonModule],
  standalone: true,
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('tesis');
  temaService = inject(TemaService);
  // Estados de prueba
  sesionPrueba = signal<boolean>(false);
  estadisticasPrueba = signal<EstadisticasJugador>({
    nivel: 3,
    xpActual: 350,
    xpSiguienteNivel: 500,
  });

  alternarSesionPrueba(): void {
    this.sesionPrueba.update((estado) => !estado);
  }

  sumarXpPrueba(cantidad: number): void {
    this.estadisticasPrueba.update((stats) => {
      let nuevaXp = stats.xpActual + cantidad;
      let nuevoNivel = stats.nivel;
      let metaXp = stats.xpSiguienteNivel;

      // Si supera la meta, sube de nivel automáticamente
      if (nuevaXp >= metaXp) {
        nuevaXp -= metaXp;
        nuevoNivel += 1;
        metaXp += 150;
      }

      return {
        ...stats,
        nivel: nuevoNivel,
        xpActual: nuevaXp,
        xpSiguienteNivel: metaXp,
      };
    });
  }
}
