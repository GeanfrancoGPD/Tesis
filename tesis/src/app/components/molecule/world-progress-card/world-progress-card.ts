import { Component, computed, input, output } from '@angular/core';
import { Mundo } from '../../../interfaces/world.interface';

@Component({
  imports: [],
  standalone: true,
  selector: 'app-world-progress-card',
  styleUrl: './world-progress-card.css',
  templateUrl: './world-progress-card.html',
})
export class WorldProgressCard {
  mundo = input.required<Mundo>();
  abrirMundo = output<Mundo>();

  readonly porcentaje = computed(() => {
    const { sesiones_completadas, total_sesiones } = this.mundo();
    return total_sesiones > 0
      ? Math.round((sesiones_completadas / total_sesiones) * 100)
      : 0;
  });
}
