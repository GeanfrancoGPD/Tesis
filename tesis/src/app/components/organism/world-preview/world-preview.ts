import { Component, input, output } from '@angular/core';
import { WorldMockup } from '../../../interfaces/world.interface';

@Component({
  imports: [],
  standalone: true,
  selector: 'app-world-preview',
  styleUrl: './world-preview.css',
  templateUrl: './world-preview.html',
})
export class WorldPreview {
  mundo = input.required<WorldMockup>();
  cerrar = output<void>();
}
