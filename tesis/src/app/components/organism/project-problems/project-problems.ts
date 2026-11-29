import { Component } from '@angular/core';
import { Card } from '../../molecule/card/card';

@Component({
  imports: [Card],
  standalone: true,
  selector: 'app-project-problems',
  styleUrl: './project-problems.css',
  templateUrl: './project-problems.html',
})
export class ProjectProblems {
  readonly problemas = [
    {
      numero: '01',
      titulo: 'No sé por dónde empezar',
      descripcion: 'Tantos lenguajes y recursos hacen difícil encontrar un primer paso.',
    },
    {
      numero: '02',
      titulo: 'Demasiada teoría',
      descripcion: 'Los conceptos se sienten lejanos cuando no puedes ponerlos en práctica.',
    },
    {
      numero: '03',
      titulo: 'Miedo a equivocarse',
      descripcion: 'Un error puede parecer un fracaso, en lugar de una oportunidad para aprender.',
    },
    {
      numero: '04',
      titulo: 'Falta de motivación',
      descripcion: 'Sin metas claras ni avances visibles, es fácil dejar el aprendizaje a medias.',
    },
    {
      numero: '05',
      titulo: 'Aprender en solitario',
      descripcion: 'Sin una guía paso a paso, resolver cada duda se vuelve un obstáculo.',
    },
  ];
}
