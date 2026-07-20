import { FormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite';

import { ScwInputTextComponent } from './scw-input-text.component';

const meta: Meta<ScwInputTextComponent> = {
  title: 'Components/Input Text',
  component: ScwInputTextComponent,
  decorators: [moduleMetadata({ imports: [ScwInputTextComponent, FormsModule] })],
  tags: ['autodocs'],
  args: {
    label: 'Email address',
    placeholder: 'name@company.com',
    type: 'email',
    helperText: "We'll never share your email.",
    size: 'md',
    invalid: false,
    disabled: false,
    readonly: false,
    required: false,
    filled: false,
    fluid: true,
  },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    helperText: { control: 'text' },
    errorText: { control: 'text' },
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
    },
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    required: { control: 'boolean' },
    filled: { control: 'boolean' },
    fluid: { control: 'boolean' },
    autocomplete: { control: 'text' },
    maxlength: { control: 'number' },
    value: { control: 'text' },
    blurred: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Design-system text field wrapping PrimeNG `pInputText` with label, helper and error ' +
          'messaging built in. Implements `ControlValueAccessor` for template-driven and ' +
          'reactive forms. Field metrics resolve through the `formField` alias tokens.',
      },
    },
  },
  // Constrain width so `fluid` fields don't span the whole canvas.
  render: (args) => ({
    props: args,
    template: `<div style="max-width: 24rem;"><scw-input-text ${argsToTemplate(args)} /></div>`,
  }),
};

export default meta;
type Story = StoryObj<ScwInputTextComponent>;

/** Default outlined field with label and helper text. */
export const Default: Story = {};

/** Required field — asterisk plus native `required` semantics. */
export const Required: Story = {
  args: {
    required: true,
    helperText: 'Required for account recovery.',
  },
};

/** Invalid state: error border, message announced via `role="alert"` and `aria-errormessage`. */
export const Invalid: Story = {
  args: {
    invalid: true,
    errorText: 'Enter a valid email address.',
    value: 'not-an-email',
  },
};

/** Disabled field at the theme's disabled opacity. */
export const Disabled: Story = {
  args: {
    disabled: true,
    value: 'jane.doe@company.com',
  },
};

/** Soft-background variant for dense forms on white surfaces. */
export const Filled: Story = {
  args: {
    filled: true,
  },
};

/** All supported sizes side by side. */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--p-space-md); max-width: 24rem;">
        <scw-input-text label="Small" size="sm" placeholder="Small field" />
        <scw-input-text label="Medium" size="md" placeholder="Medium field" />
        <scw-input-text label="Large" size="lg" placeholder="Large field" />
      </div>
    `,
  }),
};

/** Working `[(ngModel)]` binding via the ControlValueAccessor. */
export const WithNgModel: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { model: 'Prefilled value' },
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--p-space-sm); max-width: 24rem;">
        <scw-input-text label="Two-way bound" [(ngModel)]="model" />
        <small>ngModel value: <code>{{ model }}</code></small>
      </div>
    `,
  }),
};
