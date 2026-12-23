import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-boss-arena',
  standalone: true,
  imports: [],
  templateUrl: './boss-arena.html',
  styleUrl: './boss-arena.css',
})
export class BossArena {
  avatarHeroe = input<string>('assets/sprites/artur-professor.png');
  vidasHeroe = input<number>(3);
  maxVidasHeroe = input<number>(3);
  bossHp = input<number>(1000);
  bossMaxHp = input<number>(1000);
  estadoTurno = input<'esperando' | 'acierto' | 'error'>('esperando');

  readonly corazones = computed(() => {
    const total = this.maxVidasHeroe();
    const actuales = this.vidasHeroe();
    return Array.from({ length: total }, (_, i) => i < actuales);
  });

  readonly porcentajeBossHp = computed(() => {
    const max = this.bossMaxHp();
    if (max <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((this.bossHp() / max) * 100)));
  });

  readonly estadoHeroeTexto = computed(() => {
    const estado = this.estadoTurno();
    if (estado === 'acierto') return '¡Golpe Crítico!';
    if (estado === 'error') return '¡Contraataque!';
    return 'Lanzando Hechizo';
  });

  readonly estadoBossTexto = computed(() => {
    const estado = this.estadoTurno();
    if (estado === 'acierto') return '¡Aturdido!';
    if (estado === 'error') return '¡Contraatacando!';
    return 'Bucle Infinito';
  });

  readonly faseCentroTexto = computed(() => {
    const estado = this.estadoTurno();
    if (estado === 'acierto') return 'Ataque Exitoso';
    if (estado === 'error') return 'Error de Sintaxis';
    return 'Fase de Bloqueo';
  });
}
