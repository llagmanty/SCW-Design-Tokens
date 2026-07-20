import type { Meta, StoryObj } from '@storybook/angular-vite';
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite';

import { ScwButtonComponent } from './scw-button.component';

const meta: Meta<ScwButtonComponent> = {
  title: 'Components/Button',
  component: ScwButtonComponent,
  decorators: [moduleMetadata({ imports: [ScwButtonComponent] })],
  tags: ['autodocs'],
  args: {
    label: 'Button',
    variant: 'primary',
    severity: 'primary',
    size: 'md',
    disabled: false,
    loading: false,
    rounded: false,
    fluid: false,
    iconPos: 'left',
    type: 'button',
  },
  argTypes: {
    label: { control: 'text' },
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outlined', 'text'],
      description: 'Visual variant of the button',
    },
    severity: {
      control: 'select',
      options: ['primary', 'success', 'info', 'warn', 'danger', 'contrast'],
      description: 'Semantic color intent (ignored by the `secondary` variant)',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
    },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    rounded: { control: 'boolean' },
    fluid: { control: 'boolean' },
    icon: {
      control: 'text',
      description: 'PrimeIcons class, e.g. `pi pi-check`',
    },
    iconPos: {
      control: 'inline-radio',
      options: ['left', 'right'],
    },
    type: {
      control: 'inline-radio',
      options: ['button', 'submit', 'reset'],
    },
    ariaLabel: { control: 'text' },
    // Outputs should show up in the Actions panel, not as controls.
    clicked: { control: false },
    focused: { control: false },
    blurred: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Design-system button wrapping PrimeNG `p-button`. All colors, spacing, radii and ' +
          'focus styles resolve through the SCW theme preset tokens (`--p-button-*`).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<ScwButtonComponent>;

/** Filled brand-primary button — the default call to action. */
export const Primary: Story = {};

/** Neutral emphasis for secondary actions placed next to a primary CTA. */
export const Secondary: Story = {
  args: {
    variant: 'secondary',
    label: 'Secondary',
  },
};

/** Border-only emphasis; pairs with `severity` for semantic accents. */
export const Outlined: Story = {
  args: {
    variant: 'outlined',
    label: 'Outlined',
  },
};

/** Lowest emphasis — for inline or toolbar actions. */
export const Text: Story = {
  args: {
    variant: 'text',
    label: 'Text',
  },
};

/** Spinner replaces the icon and interaction is blocked while an async action runs. */
export const Loading: Story = {
  args: {
    loading: true,
    label: 'Saving…',
  },
};

/** Disabled state keeps the label readable at the theme's disabled opacity. */
export const Disabled: Story = {
  args: {
    disabled: true,
    label: 'Disabled',
  },
};

/** With a leading PrimeIcons glyph. */
export const WithIcon: Story = {
  args: {
    icon: 'pi pi-check',
    label: 'Confirm',
  },
};

/** All supported sizes side by side. */
export const Sizes: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: var(--p-space-sm);">
        <scw-button label="Small" size="sm" ${argsToTemplate({ variant: args.variant })} />
        <scw-button label="Medium" size="md" ${argsToTemplate({ variant: args.variant })} />
        <scw-button label="Large" size="lg" ${argsToTemplate({ variant: args.variant })} />
      </div>
    `,
  }),
};

/** Matrix of every variant × severity supported by the design system. */
export const VariantMatrix: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(4, max-content); gap: var(--p-space-sm); align-items: center;">
        <scw-button label="Primary" variant="primary" />
        <scw-button label="Secondary" variant="secondary" />
        <scw-button label="Outlined" variant="outlined" />
        <scw-button label="Text" variant="text" />

        <scw-button label="Danger" variant="primary" severity="danger" />
        <scw-button label="Danger" variant="secondary" severity="danger" />
        <scw-button label="Danger" variant="outlined" severity="danger" />
        <scw-button label="Danger" variant="text" severity="danger" />

        <scw-button label="Success" variant="primary" severity="success" />
        <scw-button label="Success" variant="secondary" severity="success" />
        <scw-button label="Success" variant="outlined" severity="success" />
        <scw-button label="Success" variant="text" severity="success" />
      </div>
    `,
  }),
};
