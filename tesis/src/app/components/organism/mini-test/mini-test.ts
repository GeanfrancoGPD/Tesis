import { Component, computed, input, output, signal } from '@angular/core';
import {
  CuestionarioJson,
  OpcionLetra,
  ResultadoCuestionario,
} from '../../../interfaces/session-content.interface';

@Component({
  selector: 'app-mini-test',
  standalone: true,
  templateUrl: './mini-test.html',
  styleUrl: './mini-test.css',
})
export class MiniTest {
  cuestionario = input.required<CuestionarioJson>();
  xpRecompensa = input(0);
  procesando = input(false);
  comprobarRespuesta = output<ResultadoCuestionario>();

  readonly indicePregunta = signal(0);
  readonly opcionSeleccionada = signal<OpcionLetra | null>(null);
  readonly selecciones = signal<Map<string, OpcionLetra>>(new Map());
  readonly preguntaActual = computed(
    () => this.cuestionario().preguntas[this.indicePregunta()] ?? null,
  );
  readonly ultimaPregunta = computed(
    () => this.indicePregunta() === this.cuestionario().preguntas.length - 1,
  );

  seleccionarOpcion(opcion: OpcionLetra): void {
    this.opcionSeleccionada.set(opcion);
  }

  limpiar(): void {
    this.opcionSeleccionada.set(null);
  }

  reiniciar(): void {
    this.indicePregunta.set(0);
    this.opcionSeleccionada.set(null);
    this.selecciones.set(new Map());
  }

  comprobar(): void {
    const pregunta = this.preguntaActual();
    const opcionId = this.opcionSeleccionada();
    if (!pregunta || !opcionId) return;

    this.selecciones.update((selecciones) => {
      const actualizadas = new Map(selecciones);
      actualizadas.set(pregunta.id, opcionId);
      return actualizadas;
    });

    if (!this.ultimaPregunta()) {
      this.indicePregunta.update((indice) => indice + 1);
      this.opcionSeleccionada.set(null);
      return;
    }

    const preguntas = this.cuestionario().preguntas;
    const selecciones = preguntas.flatMap((item) => {
      const seleccion = item.id === pregunta.id ? opcionId : this.selecciones().get(item.id);
      return seleccion ? [{ preguntaId: item.id, opcionId: seleccion }] : [];
    });
    const correctas = preguntas.filter((item) => {
      const seleccion = selecciones.find((respuesta) => respuesta.preguntaId === item.id);
      return seleccion?.opcionId === item.respuesta_correcta;
    }).length;
    const puntajeObtenido = Math.round((correctas / preguntas.length) * 100);

    this.comprobarRespuesta.emit({
      aprobado: preguntas.length > 0 && correctas === preguntas.length,
      puntaje_obtenido: puntajeObtenido,
      selecciones,
    });
  }
}
