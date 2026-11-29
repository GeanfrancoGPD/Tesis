import { Component, inject, signal } from '@angular/core';
import { HeaderComponent } from '../../components/header/header';
import { WorldProgressCard } from '../../components/molecule/world-progress-card/world-progress-card';
import { WorldPreview } from '../../components/organism/world-preview/world-preview';
import { WorldMockup } from '../../interfaces/world.interface';
import { UsuarioService } from '../../services/usuarioService';
import { TemaService } from '../../services/themeService';

@Component({
  imports: [HeaderComponent, WorldProgressCard, WorldPreview],
  standalone: true,
  selector: 'app-sala-general',
  styleUrl: './sala-general.css',
  templateUrl: './sala-general.html',
})
export class SalaGeneral {
  readonly usuarioService = inject(UsuarioService);
  private readonly temaService = inject(TemaService);
  readonly mundoSeleccionado = signal<WorldMockup | null>(null);

  readonly mundos: WorldMockup[] = [
    {
      id: 'variables',
      numero: 1,
      nombre: 'Variables',
      descripcion: 'Descubre cómo guardar, usar y transformar datos.',
      imagen:
        'https://lh3.googleusercontent.com/aida/ALJJyrDsO3ThCUuXY7tAkJHHoBA5Mt5_5UIx4Tvw76h399Pb3NWHBvEYIC9JvNwEVwgwzXTOojini5BojLM61sVG2nQY5pwevyx09su1Hwp6YnTo8gpiDtXPXn7KcRkroi4G_-7gopwo63UB3Sh8oHwXoyosBAoYgdJNzYyNsgyta7TH_HOO5ZmFfQSZc8aaXsXgZdMrEO50Ib5RHxGb0_Rbaqbk1miOmZSq7jUdmsSyob_YCVNzZDp5Gh7qXlyLaAQT',
      retosCompletados: 6,
      totalRetos: 8,
      temas: ['Qué es una variable', 'Tipos de datos', 'Asignación y actualización'],
      siguienteReto: 'La mochila de Artur',
    },
    {
      id: 'flujos',
      numero: 2,
      nombre: 'Flujos',
      descripcion: 'Toma decisiones y controla el camino de tu programa.',
      imagen:
        'https://lh3.googleusercontent.com/aida/ALJJyrA11KbIAAuUdB5fVrCIw0qx0c86-lGLyit0cwSAjJFEEmOHGggayhBkhch6CwP_YEVdYX-zvC3wYpbuks5DH1OGo7zStoSt7kIdOVp1xWXPCs1Y5RfJ0luLkTFwAL7UouOAgaVy62M5CIPH56xObd-P3Gqxfj9SdA4o8hOV85W3v-_-I0UuKCr_NRuhU7tCk-5YWPKfVQxulq4mLJUC-HkM0eNcp4rGVVvI_nDkYqql0yaYfQkz3E2UZ7KI',
      retosCompletados: 4,
      totalRetos: 10,
      temas: ['Condiciones if / else', 'Operadores lógicos', 'Ciclos y repetición'],
      siguienteReto: 'El puente de decisiones',
    },
    {
      id: 'funciones',
      numero: 3,
      nombre: 'Funciones',
      descripcion: 'Crea bloques reutilizables para organizar tus ideas.',
      imagen:
        'https://lh3.googleusercontent.com/aida/ALJJyrD4Zrtix394tUaYVkGB6pR5pC1VFZl6rVW9hlGjyTBz_Q72MNMI4i0hRDBTOwrttnOcXLNwfpOshdrs9MqQBkvKtefzGOxhRs2J1EMPoJzOuLEsHxxFF4dXinC9Mvcz_MN7irQOVmHhKwtApgHi4XdicgMEtNfEIpnnCVc_AajAKH0AoReoIb8bX5Dd0jxF65FnvyRfDyVW9oOgezePJrKkaHUZuGH3Ut8IguhZFaJ-JC5scfkYR7_moVWnD5Q',
      retosCompletados: 0,
      totalRetos: 8,
      temas: ['Declarar una función', 'Parámetros y argumentos', 'Retorno de valores'],
      siguienteReto: 'El taller de funciones',
    },
    {
      id: 'algoritmos',
      numero: 4,
      nombre: 'Algoritmos',
      descripcion: 'Resuelve problemas con instrucciones paso a paso.',
      imagen:
        'https://lh3.googleusercontent.com/aida/ALJJyrD_wJp5ekREdz4hmcNEGwnBFGT3k_464sB-aXbcBegCDO92fRKk6zNmL9RcTtPVkD9blBl83t0yIRI04zXZbp-t7Uyhp0XsqS3Gl_t2Jwk1h2j4L4S7kV62gp5j2ToJYQ9g0Gy691XohqyjC6d32PbEe8DE-0QgjPPUHX9rWBMx6D27jlll1j5lgs9qZ1pB3y5Vehkr5fcLXGmgjoH8vOygInDU42EQ8sKgvBK2YExVR6SeZ9WSVHfoOwXZWlsL',
      retosCompletados: 0,
      totalRetos: 10,
      temas: ['Secuencia de instrucciones', 'Descomposición de problemas', 'Prueba y depuración'],
      siguienteReto: 'El mapa del tesoro',
    },
  ];

  alternarTema(): void {
    this.temaService.alternarTema();
  }

  seleccionarMundo(mundo: WorldMockup): void {
    this.mundoSeleccionado.set(mundo);
  }

  cerrarVistaMundo(): void {
    this.mundoSeleccionado.set(null);
  }
}
