import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MapaNiveles, NivelVista } from '../../../interfaces/level.interface';
import { LevelNode } from '../../molecule/level-node/level-node';

interface SegmentoCamino {
  id: string;
  d: string;
  estado: 'completado' | 'actual' | 'bloqueado';
}

@Component({
  imports: [LevelNode, RouterLink],
  standalone: true,
  selector: 'app-level-map',
  styleUrl: './level-map.css',
  templateUrl: './level-map.html',
})
export class LevelMap {
  mapa = input.required<MapaNiveles>();
  avatar = input<string | null>(null);
  seleccionarNivel = output<NivelVista>();

  readonly altoCamino = computed(() => (this.mapa().niveles.length + 1) * 160);
  readonly nivelesCompletados = computed(
    () => this.mapa().niveles.filter((nivel) => nivel.estado === 'completado').length,
  );
  readonly segmentosCamino = computed<SegmentoCamino[]>(() => {
    const { niveles, guardian, jefeFinalDisponible } = this.mapa();
    const destinoFinalDesbloqueado = guardian
      ? guardian.estado !== 'bloqueado'
      : jefeFinalDisponible;

    return niveles.map((nivel, indice) => {
      const siguiente = niveles[indice + 1];
      const xInicio = indice % 2 === 0 ? 230 : 370;
      const xFinal = siguiente ? (indice % 2 === 0 ? 370 : 230) : 300;
      const yInicio = 80 + indice * 160;
      const yFinal = yInicio + 160;
      const desplazamientoX = xFinal - xInicio;
      const estado: SegmentoCamino['estado'] =
        nivel.estado === 'bloqueado' ||
        (siguiente ? siguiente.estado === 'bloqueado' : !destinoFinalDesbloqueado)
          ? 'bloqueado'
          : nivel.estado === 'actual' || siguiente?.estado === 'actual' || !siguiente
            ? 'actual'
            : 'completado';

      return {
        id: `${nivel.id}-${siguiente?.id ?? 'jefe-final'}`,
        d: `M ${xInicio} ${yInicio} C ${xInicio + desplazamientoX * 0.7} ${yInicio + 48}, ${xFinal - desplazamientoX * 0.7} ${yFinal - 48}, ${xFinal} ${yFinal}`,
        estado,
      };
    });
  });
}
