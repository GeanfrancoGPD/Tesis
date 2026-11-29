import { Component, input } from '@angular/core';

@Component({
  imports: [],
  standalone: true,
  selector: 'app-card',
  styleUrl: './card.css',
  templateUrl: './card.html',
})
export class Card {
  numero = input.required<string>();
  titulo = input.required<string>();
  descripcion = input.required<string>();
}
