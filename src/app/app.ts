import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Application shell.
 *
 * Deliberately empty apart from the outlet: both screens own their own
 * chrome, and the viewer needs the full viewport without a wrapper imposing
 * padding or a max-width on it.
 */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {}
