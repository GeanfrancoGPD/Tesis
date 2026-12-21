import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UsuarioService } from '../../services/usuarioService';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})
export class Auth {
  private readonly usuarioService = inject(UsuarioService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  modo = signal<'login' | 'register'>('login');
  cargando = signal(false);
  errorMsg = signal<string | null>(null);
  mostrarPassword = signal(false);

  nombreUsuario = '';
  correo = '';
  password = '';

  constructor() {
    if (this.route.snapshot.queryParamMap.get('modo') === 'register') {
      this.modo.set('register');
    }
  }

  cambiarModo(nuevoModo: 'login' | 'register'): void {
    this.modo.set(nuevoModo);
    this.errorMsg.set(null);
    this.mostrarPassword.set(false);
  }

  togglePassword(): void {
    this.mostrarPassword.update((visible) => !visible);
  }

  submit(): void {
    this.errorMsg.set(null);
    this.cargando.set(true);

    if (this.modo() === 'login') {
      this.usuarioService.login(this.correo.trim(), this.password).subscribe({
        next: () => {
          this.cargando.set(false);
          this.router.navigate(['/sala-general']);
        },
        error: (err) => {
          this.cargando.set(false);
          this.errorMsg.set(err?.error?.message || 'Correo o contraseña incorrectos.');
        },
      });
    } else {
      this.usuarioService
        .register(this.correo.trim(), this.password, this.nombreUsuario.trim())
        .subscribe({
          next: () => {
            this.cargando.set(false);
            // Al registrarse, pasamos a login o iniciamos sesión directo
            this.modo.set('login');
          },
          error: (err) => {
            this.cargando.set(false);
            this.errorMsg.set(err?.error?.message || 'No se pudo completar el registro.');
          },
        });
    }
  }
}
