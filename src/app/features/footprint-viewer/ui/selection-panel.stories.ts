import type { Meta, StoryObj } from '@storybook/angular-vite';
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite';

import { SelectionPanelComponent } from './selection-panel.component';

const meta: Meta<SelectionPanelComponent> = {
  title: 'Footprint Viewer/Selection Panel',
  component: SelectionPanelComponent,
  decorators: [moduleMetadata({ imports: [SelectionPanelComponent] })],
  tags: ['autodocs'],
  args: {
    tool: 'pan',
    basemap: 'osm',
    hasData: true,
    hasSelection: false,
    exportCount: 41238,
    totalCount: 41238,
  },
  argTypes: {
    tool: { control: 'inline-radio', options: ['pan', 'rectangle', 'lasso'] },
    basemap: { control: 'inline-radio', options: ['none', 'osm'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Controls what an export will contain. Its job is to make the current scope ' +
          'unambiguous before anyone clicks Export — the count shown here is exactly ' +
          'the number of buildings that will be written.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<scw-selection-panel ${argsToTemplate(args)} style="max-width: 24rem;" />`,
  }),
};

export default meta;
type Story = StoryObj<SelectionPanelComponent>;

/** Nothing drawn: an export covers the whole municipality. */
export const WholeMunicipality: Story = {};

/** Before any data is loaded the draw tools have nothing to select from. */
export const NoDataYet: Story = {
  args: { hasData: false, exportCount: 0, totalCount: 0 },
};

/** Mid-gesture, with the hint explaining what the drag will do. */
export const DrawingRectangle: Story = {
  args: { tool: 'rectangle' },
};

/** An area has been drawn, so the export is limited to it. */
export const AreaSelected: Story = {
  args: { hasSelection: true, exportCount: 1284, totalCount: 41238 },
};

/** A drawn area that caught nothing — worth saying out loud. */
export const EmptySelection: Story = {
  args: { hasSelection: true, exportCount: 0, totalCount: 41238 },
};
