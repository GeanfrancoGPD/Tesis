import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Auth } from './pages/auth/auth';
import { SalaGeneral } from './pages/sala-general/sala-general';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'auth',
    component: Auth,
  },
  {
    path: 'sala-general',
    component: SalaGeneral,
  },
];
