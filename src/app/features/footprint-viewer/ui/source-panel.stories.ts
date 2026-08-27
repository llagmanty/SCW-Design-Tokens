import type { Meta, StoryObj } from '@storybook/angular-vite';
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite';

import { SourcePanelComponent } from './source-panel.component';
import { DEFAULT_FOOTPRINT_SOURCE } from '../data/footprint-source.config';

const meta: Meta<SourcePanelComponent> = {
  title: 'Footprint Viewer/Source Panel',
  component: SourcePanelComponent,
  decorators: [moduleMetadata({ imports: [SourcePanelComponent] })],
  tags: ['autodocs'],
  args: {
    source: DEFAULT_FOOTPRINT_SOURCE,
    state: 'idle',
    progress: null,
    error: null,
    total: 0,
    layerName: null,
    fields: [],
    truncated: false,
  },
  argTypes: {
    state: { control: 'select', options: ['idle', 'loading', 'ready', 'error'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Where the footprints come from, and the load itself. The layer URL is editable ' +
          "because ArcGIS Hub re-points a dataset's FeatureServer when the publisher " +
          'republishes it — a viewer with the URL compiled in breaks silently and ' +
          'permanently the first time that happens.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<scw-source-panel ${argsToTemplate(args)} style="max-width: 24rem;" />`,
  }),
};

export default meta;
type Story = StoryObj<SourcePanelComponent>;

/** Before anything is loaded. */
export const Idle: Story = {};

/** Paging through the service with a known total, so the bar is determinate. */
export const LoadingWithTotal: Story = {
  args: {
    state: 'loading',
    progress: { loaded: 18000, pages: 9, total: 41238 },
  },
};

/**
 * The same load against a layer that does not support `returnCountOnly`.
 *
 * No denominator is available, so the bar goes indeterminate rather than
 * inventing one.
 */
export const LoadingWithoutTotal: Story = {
  args: {
    state: 'loading',
    progress: { loaded: 6000, pages: 3, total: null },
  },
};

/** Loaded, reporting the counts and the layer it came from. */
export const Ready: Story = {
  args: {
    state: 'ready',
    total: 41238,
    layerName: 'Building Footprint',
    fields: [
      'BUILDINGID',
      'YEAR_COLLECTED',
      'YEAR_MODIFIED',
      'YEAR_DELETED',
      'STATUS',
      'MUNICIPALITY',
      'Shape.STArea()',
      'Shape.STLength()',
    ],
  },
};

/** The load failed, with a message an operator can act on. */
export const Failed: Story = {
  args: {
    state: 'error',
    error:
      'Could not reach the feature service. Check the layer URL, and that the service ' +
      'sends CORS headers for this origin.',
  },
};

/**
 * The loop stopped before the data ran out.
 *
 * Happens when a service ignores `resultOffset` and replays the same page, which
 * the viewer detects rather than looping forever.
 */
export const Truncated: Story = {
  args: {
    state: 'ready',
    total: 2000,
    truncated: true,
    layerName: 'Building Footprint',
  },
};
