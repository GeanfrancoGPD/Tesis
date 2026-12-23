import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { UsuarioService } from '../services/usuarioService';

export const guestGuard: CanActivateFn = () => {
  const usuarioService = inject(UsuarioService);
  const router = inject(Router);

  return usuarioService
    .verificarSesionBackend()
    .pipe(
      map((estaAutenticado) => (!estaAutenticado ? true : router.createUrlTree(['/sala-general']))),
      catchError(() => of(true)),
    );
};
