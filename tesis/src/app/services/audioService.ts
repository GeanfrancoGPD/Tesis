import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type PistaMusica = 'general' | 'jefe';

@Injectable({ providedIn: 'root' })
export class AudioService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly esNavegador = isPlatformBrowser(this.platformId);

  private audioMusica: HTMLAudioElement | null = null;
  private pistaActual: PistaMusica | null = null;
  private contextoAudio: AudioContext | null = null;
  private listenerDesbloqueoActivo = false;

  readonly silenciado = signal(false);

  private readonly rutasPistas: Record<PistaMusica, string> = {
    general: 'assets/audios/fondo.mp3',
    jefe: 'assets/audios/jefes.mp3',
  };

  reproducirMusica(pista: PistaMusica): void {
    if (!this.esNavegador) return;

    if (this.pistaActual === pista && this.audioMusica) {
      if (this.audioMusica.paused && !this.silenciado()) {
        this.intentarReproducirMusica();
      }
      return;
    }

    this.detenerMusica();
    this.pistaActual = pista;
    this.audioMusica = new Audio(this.rutasPistas[pista]);
    this.audioMusica.loop = true;
    this.audioMusica.volume = 0.28;
    this.audioMusica.muted = this.silenciado();

    if (!this.silenciado()) {
      this.intentarReproducirMusica();
    }
  }

  detenerMusica(): void {
    if (this.audioMusica) {
      this.audioMusica.pause();
      this.audioMusica.currentTime = 0;
      this.audioMusica = null;
    }
    this.pistaActual = null;
  }

  alternarSilencio(): void {
    const nuevoEstado = !this.silenciado();
    this.silenciado.set(nuevoEstado);

    if (this.audioMusica) {
      this.audioMusica.muted = nuevoEstado;
      if (!nuevoEstado && this.audioMusica.paused) {
        this.intentarReproducirMusica();
      }
    }
  }

  reproducirClick(): void {
    this.ejecutarSfx((ctx, ahora) => {
      this.tocarTono(ctx, ahora, 'square', 640, 880, 0.055, 0.08);
    });
  }

  reproducirAtaqueCritico(): void {
    this.ejecutarSfx((ctx, ahora) => {
      this.tocarTono(ctx, ahora, 'square', 330, 520, 0.09, 0.12);
      this.tocarTono(ctx, ahora + 0.08, 'sawtooth', 520, 980, 0.14, 0.13);
      this.tocarTono(ctx, ahora + 0.18, 'square', 880, 1180, 0.12, 0.1);
    });
  }

  reproducirDanioArtur(): void {
    this.ejecutarSfx((ctx, ahora) => {
      this.tocarTono(ctx, ahora, 'sawtooth', 260, 110, 0.16, 0.16);
      this.tocarTono(ctx, ahora + 0.12, 'square', 150, 75, 0.2, 0.15);
    });
  }

  reproducirError(): void {
    this.ejecutarSfx((ctx, ahora) => {
      this.tocarTono(ctx, ahora, 'square', 200, 150, 0.1, 0.12);
      this.tocarTono(ctx, ahora + 0.11, 'square', 150, 110, 0.14, 0.12);
    });
  }

  reproducirVictoria(): void {
    this.ejecutarSfx((ctx, ahora) => {
      const notas = [523.25, 659.25, 783.99, 1046.5];
      notas.forEach((freq, idx) => {
        this.tocarTono(ctx, ahora + idx * 0.11, 'square', freq, freq, 0.16, 0.12);
      });
    });
  }

  reproducirDerrota(): void {
    this.ejecutarSfx((ctx, ahora) => {
      const notas = [392.0, 349.23, 329.63, 261.63];
      notas.forEach((freq, idx) => {
        this.tocarTono(ctx, ahora + idx * 0.16, 'sawtooth', freq, freq * 0.94, 0.2, 0.11);
      });
    });
  }

  private intentarReproducirMusica(): void {
    if (!this.audioMusica) return;
    const promesa = this.audioMusica.play();
    if (promesa) {
      promesa.catch(() => {
        this.registrarDesbloqueoAutoplay();
      });
    }
  }

  private registrarDesbloqueoAutoplay(): void {
    if (this.listenerDesbloqueoActivo || !this.esNavegador) return;
    this.listenerDesbloqueoActivo = true;

    const desbloquear = () => {
      this.listenerDesbloqueoActivo = false;
      window.removeEventListener('pointerdown', desbloquear);
      window.removeEventListener('keydown', desbloquear);
      if (this.audioMusica && this.audioMusica.paused && !this.silenciado()) {
        this.audioMusica.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', desbloquear, { once: true });
    window.addEventListener('keydown', desbloquear, { once: true });
  }

  private ejecutarSfx(fn: (ctx: AudioContext, ahora: number) => void): void {
    if (!this.esNavegador || this.silenciado()) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.contextoAudio) {
      this.contextoAudio = new AudioCtx();
    }

    if (this.contextoAudio.state === 'suspended') {
      this.contextoAudio.resume().catch(() => {});
    }

    fn(this.contextoAudio, this.contextoAudio.currentTime);
  }

  private tocarTono(
    ctx: AudioContext,
    inicio: number,
    tipo: OscillatorType,
    freqInicio: number,
    freqFin: number,
    duracion: number,
    volumen: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = tipo;
    osc.frequency.setValueAtTime(freqInicio, inicio);
    if (freqFin !== freqInicio) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqFin), inicio + duracion);
    }

    gain.gain.setValueAtTime(volumen, inicio);
    gain.gain.exponentialRampToValueAtTime(0.001, inicio + duracion);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(inicio);
    osc.stop(inicio + duracion + 0.01);
  }
}
