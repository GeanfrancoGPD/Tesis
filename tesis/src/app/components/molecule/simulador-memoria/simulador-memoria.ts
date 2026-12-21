import { Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import {
  ConfiguracionSimuladorMemoria,
  JsonValor,
  TipoDatoMemoria,
} from '../../../interfaces/session-content.interface';

@Component({
  selector: 'app-simulador-memoria',
  standalone: true,
  templateUrl: './simulador-memoria.html',
  styleUrl: './simulador-memoria.css',
})
export class SimuladorMemoria {
  configuracion = input.required<ConfiguracionSimuladorMemoria>();
  valorGuardado = output<JsonValor>();

  readonly valorActual = linkedSignal(() => this.configuracion().valor_inicial);
  readonly animando = signal(false);
  readonly valorFormateado = computed(() => {
    const valor = this.valorActual();
    return typeof valor === 'string' ? valor : (JSON.stringify(valor) ?? '');
  });
  readonly acciones = computed(() =>
    this.configuracion().valores_prueba.map((valor) => ({
      etiqueta: `Guardar ${typeof valor === 'string' ? valor : (JSON.stringify(valor) ?? '')}`,
      valor,
    })),
  );
  readonly tipoInferido = computed<TipoDatoMemoria>(() => {
    const valor = this.valorActual();
    if (JSON.stringify(valor) === JSON.stringify(this.configuracion().valor_inicial)) {
      return this.configuracion().tipo_inferido;
    }
    if (valor === null) return 'Null';
    if (typeof valor === 'number') {
      return Number.isInteger(valor) ? 'Number (Entero)' : 'Number (Decimal)';
    }
    if (typeof valor === 'boolean') return 'Boolean';
    if (typeof valor === 'string') return 'String (Texto)';
    return Array.isArray(valor) ? 'Array' : 'Object';
  });

  guardar(valor: JsonValor): void {
    this.valorActual.set(valor);
    this.animando.set(true);
    this.valorGuardado.emit(valor);
    setTimeout(() => this.animando.set(false), 350);
  }
}
