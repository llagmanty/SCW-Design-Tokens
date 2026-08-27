import type { Routes } from '@angular/router';

/**
 * Application routes.
 *
 * The footprint viewer is the application; the design-system showcase stays
 * reachable at `/design-system` so the token work this repository exists for
 * is still browsable next to the product that consumes it.
 *
 * Both screens are lazy: the viewer pulls in MapLibre and the export writers,
 * which together dwarf the rest of the bundle and have no business loading for
 * someone who only wanted the component gallery.
 */
export const routes: Routes = [
  {
    path: '',
    title: 'Vaughan Building Footprint Viewer',
    loadComponent: () =>
      import('./features/footprint-viewer').then((m) => m.FootprintViewerComponent),
  },
  {
    path: 'design-system',
    title: 'SCW Design System',
    loadComponent: () => import('./design-system-showcase').then((m) => m.ShowcaseComponent),
  },
  { path: '**', redirectTo: '' },
];
