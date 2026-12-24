import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Nivel } from './nivel';

describe('Nivel', () => {
  let component: Nivel;
  let fixture: ComponentFixture<Nivel>;
  let httpTesting: HttpTestingController;
  const sesionId = 'c3d6c6d9-6a50-4ae3-b7d9-372f10c65420';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Nivel],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(convertToParamMap({ sesionId })),
            snapshot: { paramMap: convertToParamMap({ sesionId }) },
          },
        },
      ],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Nivel);
    component = fixture.componentInstance;
    httpTesting.expectOne(`${environment.API_URL}gamificacion/sesiones/${sesionId}`).flush({
      success: true,
      data: {
        id: sesionId,
        mundo_id: 'mundo-1',
        orden: 1,
        titulo: 'Variables y memoria',
        tipo_sesion: 'normal',
        xp_recompensa: 100,
        estado: 'activo',
        puntaje_obtenido: null,
        contenido_teorico: {
          tarjetas: [
            {
              badge: 'TEORÍA',
              orden: 1,
              titulo: 'Concepto teórico',
              descripcion: 'Una variable almacena datos.',
              analogia: 'Una caja etiquetada.',
            },
            {
              badge: 'SINTAXIS',
              orden: 2,
              titulo: 'Ejemplo de código',
              descripcion: 'Declara e inicializa una variable.',
              archivo: 'script.ts',
              codigo: 'let valor = 150;',
            },
            {
              badge: 'SIMULADOR',
              orden: 3,
              titulo: 'Memoria RAM',
              descripcion: 'Guarda un valor en memoria.',
              simulador: {
                tipo: 'celda_memoria',
                identificador: 'valor',
                direccion: '0x7FF3',
                tipo_inferido: 'Number (Entero)',
                valor_inicial: 150,
                valores_prueba: [150, 200],
              },
            },
          ],
        },
        cuestionario_json: {
          preguntas: [
            {
              id: 'pregunta-1',
              titulo: 'Uso de variables',
              enunciado: '¿Para qué sirve una variable?',
              dificultad: 'Inicial',
              opciones: [
                { id: 'A', texto: 'Imprimir en consola.' },
                { id: 'B', texto: 'Guardar un dato.' },
                { id: 'C', texto: 'Compilar código.' },
                { id: 'D', texto: 'Proteger un archivo.' },
              ],
              respuesta_correcta: 'B',
              feedback_artur: {
                titulo_correcto: '¡Excelente razonamiento!',
                explicacion_correcta: 'Permite guardar y consultar un dato.',
                explicacion_incorrectas: 'Las otras opciones describen operaciones distintas.',
              },
            },
          ],
        },
        intentos: 0,
      },
    });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => httpTesting.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the session content and starts in conceptual exploration', () => {
    expect(component.sesion()?.titulo).toBe('Variables y memoria');
    expect(component.fase()).toBe('exploracion');
    expect(component.sesion()?.cuestionario_json.preguntas).toHaveLength(1);
  });
});
