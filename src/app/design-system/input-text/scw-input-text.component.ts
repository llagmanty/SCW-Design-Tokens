import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';

/** T-shirt size, mapped to PrimeNG's small/large form-field tokens. */
export type ScwInputTextSize = 'sm' | 'md' | 'lg';

let nextUniqueId = 0;

/**
 * SCW Input Text — design-system text field wrapping PrimeNG's `pInputText`
 * directive with a label, helper text and error handling built in.
 *
 * Implements `ControlValueAccessor`, so it works with both `[(ngModel)]`
 * and reactive forms (`formControlName`).
 *
 * A11y: the label is always associated via `for`/`id`; helper and error
 * text are linked with `aria-describedby`/`aria-errormessage`; the invalid
 * state sets `aria-invalid` and announces the error via `role="alert"`.
 */
@Component({
  selector: 'scw-input-text',
  imports: [InputTextModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ScwInputTextComponent),
      multi: true,
    },
  ],
  styles: `
    :host {
      display: block;
    }

    .scw-field {
      display: flex;
      flex-direction: column;
      gap: var(--p-space-2xs);
    }

    .scw-field__label {
      font-size: var(--p-form-field-font-size);
      font-weight: 600;
      color: var(--p-text-color);
    }

    .scw-field__required {
      color: var(--p-red-500);
    }

    .scw-field__hint {
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
    }

    .scw-field__error {
      font-size: 0.75rem;
      color: var(--p-red-500);
    }
  `,
  template: `
    <div class="scw-field">
      @if (label(); as labelText) {
        <label class="scw-field__label" [for]="inputId()">
          {{ labelText }}
          @if (required()) {
            <span class="scw-field__required" aria-hidden="true">*</span>
          }
        </label>
      }

      <input
        pInputText
        [id]="inputId()"
        [type]="type()"
        [pSize]="primeSize()"
        [variant]="filled() ? 'filled' : 'outlined'"
        [invalid]="invalid()"
        [fluid]="fluid()"
        [value]="value()"
        [placeholder]="placeholder() ?? ''"
        [disabled]="isDisabled()"
        [readonly]="readonly()"
        [required]="required()"
        [attr.name]="name() || null"
        [attr.autocomplete]="autocomplete() || null"
        [attr.maxlength]="maxlength() ?? null"
        [attr.aria-invalid]="invalid()"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-errormessage]="invalid() && errorText() ? errorId : null"
        (input)="onInput($event)"
        (blur)="onBlur()"
      />

      @if (invalid() && errorText(); as error) {
        <small class="scw-field__error" [id]="errorId" role="alert">{{ error }}</small>
      } @else if (helperText(); as helper) {
        <small class="scw-field__hint" [id]="helperId">{{ helper }}</small>
      }
    </div>
  `,
})
export class ScwInputTextComponent implements ControlValueAccessor {
  /** Visible field label. Strongly recommended — omit only when an external label exists. */
  readonly label = input<string>();
  /** Current value. Two-way bindable: `[(value)]`. Also settable via forms APIs. */
  readonly value = model('');
  /** Native input type. Text-like types only. */
  readonly type = input<'text' | 'email' | 'password' | 'search' | 'tel' | 'url'>('text');
  /** Placeholder — never a substitute for a label. */
  readonly placeholder = input<string>();
  /** Helper text rendered below the field and announced via aria-describedby. */
  readonly helperText = input<string>();
  /** Error message shown (and announced) when `invalid` is true. */
  readonly errorText = input<string>();
  /** Marks the field invalid: red border + error message + aria-invalid. */
  readonly invalid = input(false);
  /** Control size: `sm`, `md` (default) or `lg`. */
  readonly size = input<ScwInputTextSize>('md');
  /** Disables the field. */
  readonly disabled = input(false);
  /** Read-only: value visible and focusable, but not editable. */
  readonly readonly = input(false);
  /** Marks the field required (asterisk + native `required`). */
  readonly required = input(false);
  /** Filled (soft background) style instead of outlined. */
  readonly filled = input(false);
  /** Stretch to the full width of the container. */
  readonly fluid = input(true);
  /** Native `name` attribute for form posts and autofill. */
  readonly name = input<string>();
  /** Autocomplete hint, e.g. `email` or `off`. */
  readonly autocomplete = input<string>();
  /** Maximum input length. */
  readonly maxlength = input<number>();
  /** Element id for the native input; auto-generated when omitted. */
  readonly id = input<string>();

  /** Emitted when the field loses focus. */
  readonly blurred = output<void>();

  private readonly autoId = `scw-input-${nextUniqueId++}`;
  protected readonly inputId = computed(() => this.id() ?? this.autoId);
  protected readonly helperId = `${this.autoId}-hint`;
  protected readonly errorId = `${this.autoId}-error`;

  /** Disabled state pushed from the forms API (setDisabledState). */
  private readonly cvaDisabled = signal(false);

  /** Effective disabled state: `disabled` input OR forms-API disabled. */
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  protected readonly describedBy = computed(() => {
    if (this.invalid() && this.errorText()) {
      return this.errorId;
    }
    return this.helperText() ? this.helperId : null;
  });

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

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.value.set(next);
    this.onChange(next);
  }

  protected onBlur(): void {
    this.onTouched();
    this.blurred.emit();
  }

  // ── ControlValueAccessor ──────────────────────────────────────────────
  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }
}
