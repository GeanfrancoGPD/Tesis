import { Component } from '@angular/core';
import { WorldCard } from '../../molecule/world-card/world-card';

@Component({
  imports: [WorldCard],
  standalone: true,
  selector: 'app-learning-worlds',
  styleUrl: './learning-worlds.css',
  templateUrl: './learning-worlds.html',
})
export class LearningWorlds {
  readonly mundos = [
    {
      numero: '01',
      titulo: 'Variables',
      descripcion: 'Guarda y transforma datos para dar vida a tus ideas.',
      concepto: 'x = 10',
      imagen: `assets/variables.jpg`,
    },
    {
      numero: '02',
      titulo: 'Flujos',
      descripcion: 'Toma decisiones y repite acciones paso a paso.',
      concepto: 'if / else',
      imagen: `assets/flujos.jpg`,
    },
    {
      numero: '03',
      titulo: 'Funciones',
      descripcion: 'Organiza tu lógica en bloques que puedes reutilizar.',
      concepto: 'f(x)',
      imagen: `assets/funciones.jpg`,
    },
    {
      numero: '04',
      titulo: 'Algoritmos',
      descripcion: 'Combina lo aprendido para resolver nuevos retos.',
      concepto: '1 → 2 → 3',
      imagen: `assets/algoritmos.jpg`,
    },
  ];
}
