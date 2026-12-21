import { Component, computed, input, output } from '@angular/core';
import {
  CuestionarioJson,
  ResultadoCuestionario,
} from '../../../interfaces/session-content.interface';

@Component({
  selector: 'app-feedback-artur',
  standalone: true,
  templateUrl: './feedback-artur.html',
  styleUrl: './feedback-artur.css',
})
export class FeedbackArtur {
  cuestionario = input.required<CuestionarioJson>();
  resultado = input.required<ResultadoCuestionario>();
  xpGanada = input(0);
  continuar = output<void>();
  reintentar = output<void>();

  readonly respuestasAnalizadas = computed(() =>
    this.cuestionario().preguntas.map((pregunta) => {
      const seleccion = this.resultado().selecciones.find(
        (respuesta) => respuesta.preguntaId === pregunta.id,
      );
      const opcionElegida = pregunta.opciones.find((opcion) => opcion.id === seleccion?.opcionId);
      const opcionCorrecta = pregunta.opciones.find(
        (opcion) => opcion.id === pregunta.respuesta_correcta,
      );
      return {
        pregunta,
        feedback: pregunta.feedback_artur,
        opcionElegida,
        opcionCorrecta,
        correcta: opcionElegida?.id === pregunta.respuesta_correcta,
        explicacionesIncorrectas: pregunta.opciones.filter(
          (opcion) => opcion.id !== pregunta.respuesta_correcta,
        ),
      };
    }),
  );
}
