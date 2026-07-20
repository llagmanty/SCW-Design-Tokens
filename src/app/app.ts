import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import {
  ScwButtonComponent,
  ScwCardComponent,
  ScwCardFooterDirective,
  ScwCardHeaderDirective,
  ScwInputTextComponent,
} from './design-system';

@Component({
  selector: 'app-root',
  imports: [
    FormsModule,
    ScwButtonComponent,
    ScwInputTextComponent,
    ScwCardComponent,
    ScwCardHeaderDirective,
    ScwCardFooterDirective,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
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
