import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RespuestaVictoriaJefe } from '../../../interfaces/boss.interface';

@Component({
  selector: 'app-boss-result',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './boss-result.html',
  styleUrl: './boss-result.css',
})
export class BossResult {
  victoria = input.required<boolean>();
  respuestaVictoria = input<RespuestaVictoriaJefe | null>(null);
  reintentar = output<void>();
}
