import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Auth } from './pages/auth/auth';
import { SalaGeneral } from './pages/sala-general/sala-general';
import { authenticatedGuard } from './guards/authenticated.guard';
import { guestGuard } from './guards/guest.guard';
import { Niveles } from './pages/niveles/niveles';
import { Nivel } from './pages/nivel/nivel';
import { JefeFinal } from './pages/jefe-final/jefe-final';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    canActivate: [guestGuard],
  },
  {
    path: 'auth',
    component: Auth,
    canActivate: [guestGuard],
  },
  {
    path: 'sala-general',
    component: SalaGeneral,
    canActivate: [authenticatedGuard],
  },
  {
    path: 'niveles/:mundoId',
    component: Niveles,
    canActivate: [authenticatedGuard],
  },
  {
    path: 'nivel/:sesionId',
    component: Nivel,
    canActivate: [authenticatedGuard],
  },
  {
    path: 'jefe-final',
    component: JefeFinal,
    canActivate: [authenticatedGuard],
  },
];
