import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'sala-general',
    renderMode: RenderMode.Client,
  },
  {
    path: 'niveles/:mundoId',
    renderMode: RenderMode.Client,
  },
  {
    path: 'nivel/:sesionId',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
