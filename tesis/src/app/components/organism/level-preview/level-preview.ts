import { Component, input, output } from '@angular/core';
import { NivelVista } from '../../../interfaces/level.interface';

@Component({
  imports: [],
  standalone: true,
  selector: 'app-level-preview',
  styleUrl: './level-preview.css',
  templateUrl: './level-preview.html',
})
export class LevelPreview {
  nivel = input.required<NivelVista>();
  cerrar = output<void>();
}
