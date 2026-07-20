import type { Meta, StoryObj } from '@storybook/angular-vite';

/**
 * Foundations reference: renders the live CSS custom properties emitted by
 * the SCW theme preset, so what you see here is exactly what components
 * consume at runtime.
 */
const meta: Meta = {
  title: 'Foundations/Design Tokens',
  parameters: {
    controls: { disable: true },
  },
};

export default meta;
type Story = StoryObj;

const swatch = (token: string) => `
  <div style="display: flex; flex-direction: column; gap: 0.25rem; align-items: center;">
    <div style="width: 3.5rem; height: 3.5rem; border-radius: var(--p-border-radius-md);
                border: 1px solid var(--p-content-border-color);
                background: var(--p-${token});"></div>
    <code style="font-size: 0.6875rem;">${token}</code>
  </div>`;

const ramp = (name: string) =>
  ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
    .map((step) => swatch(`${name}-${step}`))
    .join('');

/** Global + alias color ramps as resolved by the active theme. */
export const Colors: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--p-space-lg);">
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Primary (alias → brand ramp)</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">${ramp('primary')}</div>
        </section>
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Surface</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">${ramp('surface')}</div>
        </section>
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Semantic roles</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">
            ${swatch('primary-color')}
            ${swatch('primary-contrast-color')}
            ${swatch('text-color')}
            ${swatch('text-muted-color')}
            ${swatch('content-background')}
            ${swatch('content-border-color')}
            ${swatch('red-500')}
            ${swatch('green-500')}
          </div>
        </section>
      </div>
    `,
  }),
};

/** Spacing primitives (`--p-space-*`). */
export const Spacing: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: var(--p-space-sm);">
        ${['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl']
          .map(
            (step) => `
          <div style="display: flex; align-items: center; gap: var(--p-space-md);">
            <code style="width: 8rem;">--p-space-${step}</code>
            <div style="height: 1rem; width: var(--p-space-${step}); background: var(--p-primary-color); border-radius: 2px;"></div>
          </div>`,
          )
          .join('')}
      </div>
    `,
  }),
};

/** Radius primitives (`--p-border-radius-*`). */
export const Radii: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: var(--p-space-lg); flex-wrap: wrap;">
        ${['none', 'xs', 'sm', 'md', 'lg', 'xl']
          .map(
            (step) => `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.25rem;">
            <div style="width: 4rem; height: 4rem; background: var(--p-primary-100);
                        border: 2px solid var(--p-primary-color);
                        border-radius: var(--p-border-radius-${step});"></div>
            <code style="font-size: 0.6875rem;">border-radius-${step}</code>
          </div>`,
          )
          .join('')}
      </div>
    `,
  }),
};

/** Elevation primitives (`--p-shadow-*`) as used by Card and overlays. */
export const Elevation: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: var(--p-space-xl); flex-wrap: wrap; padding: var(--p-space-md);">
        ${['none', 'xs', 'sm', 'md', 'lg', 'xl']
          .map(
            (step) => `
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
            <div style="width: 6rem; height: 4rem; background: var(--p-content-background);
                        border-radius: var(--p-border-radius-lg);
                        box-shadow: var(--p-shadow-${step});"></div>
            <code style="font-size: 0.6875rem;">shadow-${step}</code>
          </div>`,
          )
          .join('')}
      </div>
    `,
  }),
};
