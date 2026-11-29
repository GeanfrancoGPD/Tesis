import { Component, computed, input, output } from '@angular/core';
import { WorldMockup } from '../../../interfaces/world.interface';

@Component({
  imports: [],
  standalone: true,
  selector: 'app-world-progress-card',
  styleUrl: './world-progress-card.css',
  templateUrl: './world-progress-card.html',
})
export class WorldProgressCard {
  mundo = input.required<WorldMockup>();
  abrirMundo = output<WorldMockup>();

  readonly porcentaje = computed(() => {
    const { retosCompletados, totalRetos } = this.mundo();
    return totalRetos > 0 ? Math.round((retosCompletados / totalRetos) * 100) : 0;
  });
}
