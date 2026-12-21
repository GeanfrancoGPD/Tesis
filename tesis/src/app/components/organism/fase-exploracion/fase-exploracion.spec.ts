import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContenidoTeorico } from '../../../interfaces/session-content.interface';
import { FaseExploracion } from './fase-exploracion';

describe('FaseExploracion', () => {
  let component: FaseExploracion;
  let fixture: ComponentFixture<FaseExploracion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaseExploracion],
    }).compileComponents();

    fixture = TestBed.createComponent(FaseExploracion);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('contenido', {
      tarjetas: [
        {
          badge: 'TEORÍA',
          orden: 1,
          titulo: 'Concepto',
          descripcion: 'Teoría',
          analogia: 'Una caja.',
        },
        {
          badge: 'SINTAXIS',
          orden: 2,
          titulo: 'Ejemplo',
          descripcion: 'Código',
          codigo: 'let x = 1;',
        },
        {
          badge: 'SIMULADOR',
          orden: 3,
          titulo: 'Simulador',
          descripcion: 'Memoria',
          simulador: {
            tipo: 'celda_memoria',
            identificador: 'x',
            direccion: '0x01',
            tipo_inferido: 'Number (Entero)',
            valor_inicial: 1,
            valores_prueba: [2],
          },
        },
      ],
    } satisfies ContenidoTeorico);
    fixture.detectChanges();
  });

  it('unlocks the mini test only after exploring all three cards in order', () => {
    component.activarTarjeta(2);
    expect(component.puedeAvanzar()).toBe(false);

    component.activarTarjeta(0);
    expect(component.puedeAvanzar()).toBe(false);
    component.activarTarjeta(1);
    expect(component.puedeAvanzar()).toBe(false);
    component.activarTarjeta(2);

    expect(component.puedeAvanzar()).toBe(true);
  });
});
