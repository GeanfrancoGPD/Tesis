import { Component, computed, input, output } from '@angular/core';
import { NivelVista } from '../../../interfaces/level.interface';

@Component({
  imports: [],
  standalone: true,
  selector: 'app-level-node',
  styleUrl: './level-node.css',
  templateUrl: './level-node.html',
})
export class LevelNode {
  nivel = input.required<NivelVista>();
  lado = input.required<'izquierda' | 'derecha'>();
  avatar = input<string | null>(null);
  seleccionar = output<NivelVista>();

  readonly numeroFormateado = computed(() => this.nivel().numero.toString().padStart(2, '0'));
}
