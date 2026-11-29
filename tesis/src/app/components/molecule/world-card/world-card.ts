import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  standalone: true,
  selector: 'app-world-card',
  styleUrl: './world-card.css',
  templateUrl: './world-card.html',
})
export class WorldCard {
  numero = input.required<string>();
  titulo = input.required<string>();
  descripcion = input.required<string>();
  concepto = input.required<string>();
  imagen = input.required<string>();
}
