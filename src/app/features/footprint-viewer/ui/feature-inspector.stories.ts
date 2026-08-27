import type { Meta, StoryObj } from '@storybook/angular-vite';
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite';

import { FeatureInspectorComponent } from './feature-inspector.component';

const meta: Meta<FeatureInspectorComponent> = {
  title: 'Footprint Viewer/Feature Inspector',
  component: FeatureInspectorComponent,
  decorators: [moduleMetadata({ imports: [FeatureInspectorComponent] })],
  tags: ['autodocs'],
  args: { feature: null },
  parameters: {
    docs: {
      description: {
        component:
          "Attributes of a clicked building. Shows the publisher's raw field names rather " +
          'than friendly labels, because those names are what will appear in the exported ' +
          'file — the point of a preview is to confirm the data before downloading it.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<scw-feature-inspector ${argsToTemplate(args)} style="max-width: 24rem;" />`,
  }),
};

export default meta;
type Story = StoryObj<FeatureInspectorComponent>;

/** Nothing clicked yet. */
export const Empty: Story = {};

/** A building with the full York Region attribute set. */
export const Selected: Story = {
  args: {
    feature: {
      type: 'Feature',
      properties: {
        BUILDINGID: 214553,
        YEAR_COLLECTED: 2011,
        YEAR_MODIFIED: 2019,
        YEAR_DELETED: null,
        STATUS: 'Unchanged',
        MUNICIPALITY: 'Vaughan',
        'Shape.STArea()': 1962.3184,
        'Shape.STLength()': 294.41772,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-79.5271, 43.7935],
            [-79.5267, 43.7935],
            [-79.5267, 43.7938],
            [-79.5271, 43.7938],
            [-79.5271, 43.7935],
          ],
        ],
      },
    },
  },
};

/** A demolished structure — `YEAR_DELETED` carries the year it came down. */
export const DemolishedStructure: Story = {
  args: {
    feature: {
      type: 'Feature',
      properties: {
        BUILDINGID: 198420,
        YEAR_COLLECTED: 2011,
        YEAR_MODIFIED: 2021,
        YEAR_DELETED: 2021,
        STATUS: 'Deleted',
        MUNICIPALITY: 'Vaughan',
        'Shape.STArea()': 412.8,
        'Shape.STLength()': 84.2,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-79.51, 43.8],
            [-79.509, 43.8],
            [-79.509, 43.801],
            [-79.51, 43.8],
          ],
        ],
      },
    },
  },
};
