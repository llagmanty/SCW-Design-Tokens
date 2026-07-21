import type { Meta, StoryObj } from '@storybook/angular-vite';
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite';

import { ScwButtonComponent } from '../button/scw-button.component';
import {
  ScwCardComponent,
  ScwCardFooterDirective,
  ScwCardHeaderDirective,
} from './scw-card.component';

const meta: Meta<ScwCardComponent> = {
  title: 'Components/Card',
  component: ScwCardComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ScwCardComponent,
        ScwCardHeaderDirective,
        ScwCardFooterDirective,
        ScwButtonComponent,
      ],
    }),
  ],
  tags: ['autodocs'],
  args: {
    title: 'Card title',
    subtitle: 'Supporting subtitle',
    elevation: 'sm',
    bordered: false,
  },
  argTypes: {
    title: { control: 'text' },
    subtitle: { control: 'text' },
    elevation: {
      control: 'select',
      options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'],
      description: 'Depth on the global elevation scale (`--p-shadow-*`)',
    },
    bordered: {
      control: 'boolean',
      description: 'Token-colored 1px border, for flat/bordered layouts',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Design-system container wrapping PrimeNG `p-card` with header/body/footer slots ' +
          '(`[scwCardHeader]`, default content, `[scwCardFooter]`). Elevation re-binds the ' +
          '`--p-card-shadow` component token to the global shadow scale.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `
      <scw-card ${argsToTemplate(args)} style="max-width: 26rem;">
        <p style="margin: 0;">
          Card body content. Everything you project without a slot attribute
          lands here, padded and spaced by the card's body tokens.
        </p>
      </scw-card>
    `,
  }),
};

export default meta;
type Story = StoryObj<ScwCardComponent>;

/** Resting card with title, subtitle and body content. */
export const Default: Story = {};

/** Full slot anatomy: media header, body and action footer. */
export const WithHeaderAndFooter: Story = {
  args: {
    title: 'Quarterly report',
    subtitle: 'Q2 2026 · Finance',
  },
  render: (args) => ({
    props: args,
    template: `
      <scw-card ${argsToTemplate(args)} style="max-width: 26rem;">
        <div scwCardHeader>
          <svg viewBox="0 0 416 120" role="img" aria-label="Decorative header gradient"
               style="display: block; width: 100%; height: 7.5rem;">
            <defs>
              <linearGradient id="scw-hero" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="var(--p-primary-400)" />
                <stop offset="100%" stop-color="var(--p-primary-700)" />
              </linearGradient>
            </defs>
            <rect width="416" height="120" fill="url(#scw-hero)" />
          </svg>
        </div>

        <p style="margin: 0;">
          Revenue grew 14% quarter over quarter, driven by the enterprise
          segment. Full breakdown attached below.
        </p>

        <div scwCardFooter
             style="display: flex; gap: var(--p-space-xs); justify-content: flex-end;">
          <scw-button label="Dismiss" variant="text" />
          <scw-button label="Open report" icon="pi pi-arrow-right" iconPos="right" />
        </div>
      </scw-card>
    `,
  }),
};

/** Flat bordered card — use where stacked shadows would add noise. */
export const FlatBordered: Story = {
  args: {
    elevation: 'none',
    bordered: true,
    title: 'Flat card',
    subtitle: 'elevation="none" + bordered',
  },
};

/** Every step of the elevation scale side by side. */
export const Elevations: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--p-space-xl); padding: var(--p-space-md);">
        <scw-card title="none" elevation="none" [bordered]="true"><p style="margin:0">--p-shadow-none</p></scw-card>
        <scw-card title="xs" elevation="xs"><p style="margin:0">--p-shadow-xs</p></scw-card>
        <scw-card title="sm" elevation="sm"><p style="margin:0">--p-shadow-sm</p></scw-card>
        <scw-card title="md" elevation="md"><p style="margin:0">--p-shadow-md</p></scw-card>
        <scw-card title="lg" elevation="lg"><p style="margin:0">--p-shadow-lg</p></scw-card>
        <scw-card title="xl" elevation="xl"><p style="margin:0">--p-shadow-xl</p></scw-card>
      </div>
    `,
  }),
};
