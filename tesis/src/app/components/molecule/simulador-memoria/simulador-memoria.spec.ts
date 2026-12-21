import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfiguracionSimuladorMemoria } from '../../../interfaces/session-content.interface';
import { SimuladorMemoria } from './simulador-memoria';

describe('SimuladorMemoria', () => {
  let component: SimuladorMemoria;
  let fixture: ComponentFixture<SimuladorMemoria>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimuladorMemoria],
    }).compileComponents();

    fixture = TestBed.createComponent(SimuladorMemoria);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('configuracion', {
      tipo: 'celda_memoria',
      identificador: 'puntosJugador',
      direccion: '0x7FF3',
      tipo_inferido: 'Number (Entero)',
      valor_inicial: 150,
      valores_prueba: [200],
    } satisfies ConfiguracionSimuladorMemoria);
    fixture.detectChanges();
  });

  it('updates and emits the value stored in the simulated memory cell', () => {
    let valorEmitido: ConfiguracionSimuladorMemoria['valor_inicial'] | undefined;
    component.valorGuardado.subscribe((valor) => (valorEmitido = valor));

    component.guardar(200);

    expect(component.valorActual()).toBe(200);
    expect(component.tipoInferido()).toBe('Number (Entero)');
    expect(valorEmitido).toBe(200);
  });
});
