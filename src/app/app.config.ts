import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { providePrimeNG } from 'primeng/config';

import { ScwPreset, scwThemeOptions } from './theme/scw.preset';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    providePrimeNG({
      theme: {
        preset: ScwPreset,
        options: scwThemeOptions,
      },
      ripple: false,
      inputVariant: 'outlined',
    }),
  ],
};
