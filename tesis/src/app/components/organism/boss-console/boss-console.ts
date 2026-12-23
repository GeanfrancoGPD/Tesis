import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { RetoJefeFinal } from '../../../interfaces/boss.interface';
import { AudioService } from '../../../services/audioService';

interface TokenLinea {
  tipo: 'texto' | 'slot';
  valor: string;
}

interface LineaCodigo {
  numero: string;
  tokens: TokenLinea[];
}

@Component({
  selector: 'app-boss-console',
  standalone: true,
  imports: [],
  templateUrl: './boss-console.html',
  styleUrl: './boss-console.css',
})
export class BossConsole {
  reto = input.required<RetoJefeFinal>();
  procesando = input<boolean>(false);
  feedback = input<{ tipo: 'acierto' | 'error'; mensaje: string } | null>(null);

  atacar = output<boolean>();

  private readonly audioService = inject(AudioService);

  readonly selecciones = signal<Record<string, string>>({});
  readonly mostrarPista = signal(false);

  constructor() {
    effect(() => {
      this.reto();
      this.selecciones.set({});
      this.mostrarPista.set(false);
    });
  }

  readonly lineasCodigo = computed<LineaCodigo[]>(() => {
    const plantilla = this.reto().plantilla_codigo.replace(/\\n/g, '\n');
    const lineas = plantilla.split('\n');

    return lineas.map((linea, indice) => {
      const partes = linea.split(/(\[[A-Z0-9_]+\])/g).filter((p) => p.length > 0);
      const tokens: TokenLinea[] = partes.map((parte) => {
        if (/^\[[A-Z0-9_]+\]$/.test(parte)) {
          return { tipo: 'slot', valor: parte.slice(1, -1) };
        }
        return { tipo: 'texto', valor: parte };
      });

      return {
        numero: String(indice + 1).padStart(2, '0'),
        tokens,
      };
    });
  });

  readonly clavesSlots = computed<string[]>(() => {
    const claves: string[] = [];
    for (const linea of this.lineasCodigo()) {
      for (const token of linea.tokens) {
        if (token.tipo === 'slot' && !claves.includes(token.valor)) {
          claves.push(token.valor);
        }
      }
    }
    return claves;
  });

  readonly todosCompletos = computed(() => {
    const actuales = this.selecciones();
    const claves = this.clavesSlots();
    return claves.length > 0 && claves.every((clave) => Boolean(actuales[clave]));
  });

  insertarFicha(ficha: string): void {
    if (this.procesando()) return;
    const claves = this.clavesSlots();
    const actuales = this.selecciones();
    const primerVacio = claves.find((clave) => !actuales[clave]) ?? claves[0];
    if (!primerVacio) return;

    this.audioService.reproducirClick();
    this.selecciones.update((mapa) => ({
      ...mapa,
      [primerVacio]: ficha,
    }));
  }

  limpiarSlot(clave: string): void {
    if (this.procesando()) return;
    this.audioService.reproducirClick();
    this.selecciones.update((mapa) => {
      const copia = { ...mapa };
      delete copia[clave];
      return copia;
    });
  }

  alternarPista(): void {
    this.audioService.reproducirClick();
    this.mostrarPista.update((visible) => !visible);
  }

  compilarYAtacar(): void {
    if (!this.todosCompletos() || this.procesando()) return;

    const solucion = this.reto().bloques_opciones.solucion;
    const actuales = this.selecciones();
    const esCorrecto = Object.entries(solucion).every(
      ([clave, valorEsperado]) => (actuales[clave] ?? '').trim() === valorEsperado.trim(),
    );

    this.atacar.emit(esCorrecto);
  }
}
