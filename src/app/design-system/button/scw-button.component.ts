import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

/** Visual style of the button. */
export type ScwButtonVariant = 'primary' | 'secondary' | 'outlined' | 'text';
/** T-shirt size, mapped to PrimeNG's small/large component tokens. */
export type ScwButtonSize = 'sm' | 'md' | 'lg';
/** Semantic color intent, resolved through the theme's alias tokens. */
export type ScwButtonSeverity = 'primary' | 'success' | 'info' | 'warn' | 'danger' | 'contrast';

/**
 * SCW Button — design-system wrapper around PrimeNG's `p-button`.
 *
 * All visual styling resolves through the SCW theme preset's button
 * component tokens (`--p-button-*`); this wrapper only narrows the API to
 * the variants and sizes the design system supports.
 *
 * A11y: renders a native `<button>` with a visible label or an explicit
 * `ariaLabel` for icon-only usage, disables interaction while `loading`,
 * and inherits the theme's 2px offset focus ring.
 */
@Component({
  selector: 'scw-button',
  imports: [ButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p-button
      [label]="label()"
      [icon]="icon()"
      [iconPos]="iconPos()"
      [severity]="primeSeverity()"
      [outlined]="variant() === 'outlined'"
      [text]="variant() === 'text'"
      [size]="primeSize()"
      [disabled]="disabled()"
      [loading]="loading()"
      [rounded]="rounded()"
      [fluid]="fluid()"
      [type]="type()"
      [ariaLabel]="ariaLabel() ?? label()"
      (onClick)="clicked.emit($event)"
      (onFocus)="focused.emit($event)"
      (onBlur)="blurred.emit($event)"
    />
  `,
})
export class ScwButtonComponent {
  /** Text rendered inside the button. Omit for icon-only buttons (set `ariaLabel`!). */
  readonly label = input<string>();
  /** Visual variant. `primary` and `secondary` are filled; `outlined` and `text` are subtle. */
  readonly variant = input<ScwButtonVariant>('primary');
  /** Semantic color intent. Only applies to `primary`, `outlined` and `text` variants. */
  readonly severity = input<ScwButtonSeverity>('primary');
  /** Control size: `sm`, `md` (default) or `lg`. */
  readonly size = input<ScwButtonSize>('md');
  /** Disables the button (native `disabled` attribute). */
  readonly disabled = input(false);
  /** Shows a spinner and blocks interaction while an async action runs. */
  readonly loading = input(false);
  /** PrimeIcons class, e.g. `pi pi-check`. */
  readonly icon = input<string>();
  /** Icon placement relative to the label. */
  readonly iconPos = input<'left' | 'right'>('left');
  /** Fully rounded (pill) shape. */
  readonly rounded = input(false);
  /** Stretch to the full width of the container. */
  readonly fluid = input(false);
  /** Native button type. Use `submit` inside forms. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  /** Accessible name override — required for icon-only buttons. */
  readonly ariaLabel = input<string>();

  /** Emitted on click (not emitted while disabled or loading). */
  readonly clicked = output<MouseEvent>();
  /** Emitted when the button receives focus. */
  readonly focused = output<FocusEvent>();
  /** Emitted when the button loses focus. */
  readonly blurred = output<FocusEvent>();

  /** The `secondary` variant maps to PrimeNG's secondary severity; every other variant keeps its semantic severity. */
  protected readonly primeSeverity = computed(() =>
    this.variant() === 'secondary' ? 'secondary' : this.severity(),
  );

  protected readonly primeSize = computed(() => {
    switch (this.size()) {
      case 'sm':
        return 'small' as const;
      case 'lg':
        return 'large' as const;
      default:
        return undefined;
    }
  });
}
