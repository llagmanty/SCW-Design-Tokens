import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  ScwButtonComponent,
  ScwCardComponent,
  ScwCardFooterDirective,
  ScwCardHeaderDirective,
  ScwInputTextComponent,
} from '../design-system';

/**
 * Design-system showcase.
 *
 * Was the application's root component; now a route of its own, so the
 * footprint viewer can own the shell while the component gallery stays
 * reachable at `/design-system`.
 */
@Component({
  selector: 'scw-design-system-showcase',
  imports: [
    FormsModule,
    ScwButtonComponent,
    ScwInputTextComponent,
    ScwCardComponent,
    ScwCardHeaderDirective,
    ScwCardFooterDirective,
  ],
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
})
export class ShowcaseComponent {
  protected readonly title = signal('SCW Design System');
  protected readonly email = signal('');
  protected readonly saving = signal(false);

  protected save(): void {
    this.saving.set(true);
    setTimeout(() => this.saving.set(false), 1500);
  }

  protected toggleDarkMode(): void {
    document.documentElement.classList.toggle('scw-dark');
  }
}
