import type { Preview } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { setCompodocJson } from '@storybook/addon-docs/angular';
import { provideZonelessChangeDetection } from '@angular/core';
import { providePrimeNG } from 'primeng/config';

import { ScwPreset, scwThemeOptions } from '../src/app/theme/scw.preset';
import docJson from '../documentation.json';

// PrimeIcons font — needed for `icon="pi pi-*"` inputs in stories.
import 'primeicons/primeicons.css';

setCompodocJson(docJson);

const preview: Preview = {
  decorators: [
    // Mirror the application bootstrap (app.config.ts) so the canvas renders
    // with the exact same theme preset and PrimeNG configuration as the app.
    applicationConfig({
      providers: [
        provideZonelessChangeDetection(),
        providePrimeNG({
          theme: {
            preset: ScwPreset,
            options: scwThemeOptions,
          },
          ripple: false,
          inputVariant: 'outlined',
        }),
      ],
    }),
  ],

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },
};

export default preview;
