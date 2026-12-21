import { Component, computed, input, output, signal } from '@angular/core';
import {
  ContenidoTeorico,
  JsonValor,
  TarjetaTeorica,
} from '../../../interfaces/session-content.interface';
import { SimuladorMemoria } from '../../molecule/simulador-memoria/simulador-memoria';

@Component({
  selector: 'app-fase-exploracion',
  standalone: true,
  imports: [SimuladorMemoria],
  templateUrl: './fase-exploracion.html',
  styleUrl: './fase-exploracion.css',
})
export class FaseExploracion {
  contenido = input.required<ContenidoTeorico>();
  avanzar = output<void>();
  valorMemoriaGuardado = output<JsonValor>();

  readonly tarjetas = computed(() =>
    [...this.contenido().tarjetas].sort((a, b) => a.orden - b.orden),
  );
  readonly tarjetaActiva = signal(0);
  readonly tarjetasExploradas = signal<Set<number>>(new Set());
  readonly siguienteTarjeta = computed(() => this.tarjetasExploradas().size);
  readonly puedeAvanzar = computed(
    () =>
      this.tarjetas().length === 3 &&
      [0, 1, 2].every((indice) => this.tarjetasExploradas().has(indice)),
  );

  activarTarjeta(indice: number): void {
    if (indice > this.siguienteTarjeta() && !this.tarjetasExploradas().has(indice)) return;

    this.tarjetaActiva.set(indice);
    this.tarjetasExploradas.update((exploradas) => new Set([...exploradas, indice]));
  }

  tipoTarjeta(tarjeta: TarjetaTeorica): string {
    return tarjeta.badge;
  }
}
