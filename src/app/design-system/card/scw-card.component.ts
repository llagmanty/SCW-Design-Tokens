import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  computed,
  contentChild,
  input,
} from '@angular/core';
import { CardModule } from 'primeng/card';

/** Elevation levels mapping to the theme's global shadow scale (`--p-shadow-*`). */
export type ScwCardElevation = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Marks projected content as the card's header slot (rendered edge-to-edge
 * above the body — ideal for media).
 *
 * ```html
 * <scw-card><div scwCardHeader>…</div></scw-card>
 * ```
 */
@Directive({ selector: '[scwCardHeader]' })
export class ScwCardHeaderDirective {}

/**
 * Marks projected content as the card's footer slot (typically actions).
 *
 * ```html
 * <scw-card><div scwCardFooter>…</div></scw-card>
 * ```
 */
@Directive({ selector: '[scwCardFooter]' })
export class ScwCardFooterDirective {}

/**
 * SCW Card — design-system container wrapping PrimeNG's `p-card`.
 *
 * Slots:
 * - `[scwCardHeader]` — media/header area above the body
 * - default content  — card body
 * - `[scwCardFooter]` — footer area (actions)
 *
 * Elevation and border are driven entirely by design tokens: the
 * `elevation` input re-binds the card's `--p-card-shadow` component token
 * to one of the global `--p-shadow-*` primitives, so visual depth stays on
 * the theme's elevation scale.
 */
@Component({
  selector: 'scw-card',
  imports: [CardModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
    }

    .scw-card--bordered {
      border: 1px solid var(--p-content-border-color);
    }
  `,
  template: `
    <p-card
      [header]="title()"
      [subheader]="subtitle()"
      [class.scw-card--bordered]="bordered()"
      [style.--p-card-shadow]="shadowToken()"
    >
      @if (headerSlot()) {
        <ng-template #header>
          <ng-content select="[scwCardHeader]" />
        </ng-template>
      }

      <ng-content />

      @if (footerSlot()) {
        <ng-template #footer>
          <ng-content select="[scwCardFooter]" />
        </ng-template>
      }
    </p-card>
  `,
})
export class ScwCardComponent {
  /** Card title, rendered as the `p-card` header text. */
  readonly title = input<string>();
  /** Muted subtitle rendered below the title. */
  readonly subtitle = input<string>();
  /** Depth on the global elevation scale. `sm` is the resting default. */
  readonly elevation = input<ScwCardElevation>('sm');
  /** Adds a 1px token-colored border — pair with `elevation="none"` for flat layouts. */
  readonly bordered = input(false);

  protected readonly headerSlot = contentChild(ScwCardHeaderDirective);
  protected readonly footerSlot = contentChild(ScwCardFooterDirective);

  /** Re-points the card's shadow component token at the requested elevation primitive. */
  protected readonly shadowToken = computed(() => `var(--p-shadow-${this.elevation()})`);
}
