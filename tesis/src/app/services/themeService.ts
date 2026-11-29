import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TemaService {
  private document = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);

  esTemaOscuro = signal<boolean>(this.obtenerTemaInicial());

  constructor() {
    effect(() => {
      const oscuro = this.esTemaOscuro();
      const tema = oscuro ? 'dark' : 'light';

      this.document.documentElement.setAttribute('data-theme', tema);

      // Solo guardamos en localStorage si estamos en el navegador
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem('tema', tema);
      }
    });
  }

  alternarTema(): void {
    this.esTemaOscuro.update((actual) => !actual);
  }

  private obtenerTemaInicial(): boolean {
    // Solo leemos localStorage si estamos en el navegador
    if (isPlatformBrowser(this.platformId)) {
      const guardado = localStorage.getItem('tema');
      return guardado ? guardado === 'dark' : true;
    }
    return true; // Tema oscuro por defecto durante el renderizado en servidor
  }
}
