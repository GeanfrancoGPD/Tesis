import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CuestionarioJson, ResultadoCuestionario } from '../../../interfaces/session-content.interface';
import { MiniTest } from './mini-test';

describe('MiniTest', () => {
  let component: MiniTest;
  let fixture: ComponentFixture<MiniTest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiniTest],
    }).compileComponents();

    fixture = TestBed.createComponent(MiniTest);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('cuestionario', {
      preguntas: [
        {
          id: 'q1',
          titulo: 'Pregunta uno',
          enunciado: '¿Cuál almacena un valor?',
          dificultad: 'Inicial',
          opciones: [
            { id: 'A', texto: 'Opción A' },
            { id: 'B', texto: 'Opción B' },
            { id: 'C', texto: 'Opción C' },
            { id: 'D', texto: 'Opción D' },
          ],
          respuesta_correcta: 'B',
          feedback_artur: {
            titulo_correcto: '¡Muy bien!',
            explicacion_correcta: 'La variable almacena el dato.',
            explicacion_incorrectas: 'Las otras opciones no aplican.',
          },
        },
      ],
    } satisfies CuestionarioJson);
    fixture.detectChanges();
  });

  it('emits the scored answer when the selected option is checked', () => {
    let emitted: ResultadoCuestionario | undefined;
    component.comprobarRespuesta.subscribe((resultado) => (emitted = resultado));

    component.seleccionarOpcion('B');
    component.comprobar();

    expect(emitted).toEqual({
      aprobado: true,
      puntaje_obtenido: 100,
      selecciones: [{ preguntaId: 'q1', opcionId: 'B' }],
    });
  });

  it('clears the current selection', () => {
    component.seleccionarOpcion('A');
    component.limpiar();
    expect(component.opcionSeleccionada()).toBeNull();
  });

  it('supports sequential multi-question tests and calculates a partial score', () => {
    const cuestionario: CuestionarioJson = {
      preguntas: [
        {
          id: 'q1',
          titulo: 'Pregunta uno',
          enunciado: '¿Cuál almacena un valor?',
          dificultad: 'Inicial',
          opciones: [
            { id: 'A', texto: 'Opción A' },
            { id: 'B', texto: 'Opción B' },
            { id: 'C', texto: 'Opción C' },
            { id: 'D', texto: 'Opción D' },
          ],
          respuesta_correcta: 'B',
          feedback_artur: {
            titulo_correcto: '¡Muy bien!',
            explicacion_correcta: 'La variable almacena el dato.',
            explicacion_incorrectas: 'Las otras opciones no aplican.',
          },
        },
        {
          id: 'q2',
          titulo: 'Pregunta dos',
          enunciado: '¿Cuál es correcta?',
          dificultad: 'Inicial',
          opciones: [
            { id: 'A', texto: 'Opción A' },
            { id: 'B', texto: 'Opción B' },
            { id: 'C', texto: 'Opción C' },
            { id: 'D', texto: 'Opción D' },
          ],
          respuesta_correcta: 'A',
          feedback_artur: {
            titulo_correcto: '¡Muy bien!',
            explicacion_correcta: 'La opción A es correcta.',
            explicacion_incorrectas: 'Las otras opciones no aplican.',
          },
        },
      ],
    };
    fixture.componentRef.setInput('cuestionario', cuestionario);
    fixture.detectChanges();

    let emitted: ResultadoCuestionario | undefined;
    component.comprobarRespuesta.subscribe((resultado) => (emitted = resultado));
    component.seleccionarOpcion('B');
    component.comprobar();
    expect(component.indicePregunta()).toBe(1);
    expect(emitted).toBeUndefined();

    component.seleccionarOpcion('B');
    component.comprobar();

    expect(emitted?.aprobado).toBe(false);
    expect(emitted?.puntaje_obtenido).toBe(50);
    expect(emitted?.selecciones).toHaveLength(2);
  });
});
