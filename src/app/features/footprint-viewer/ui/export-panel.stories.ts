import type { Meta, StoryObj } from '@storybook/angular-vite';
import { argsToTemplate, moduleMetadata } from '@storybook/angular-vite';

import { ExportPanelComponent } from './export-panel.component';

const meta: Meta<ExportPanelComponent> = {
  title: 'Footprint Viewer/Export Panel',
  component: ExportPanelComponent,
  decorators: [moduleMetadata({ imports: [ExportPanelComponent] })],
  tags: ['autodocs'],
  args: {
    count: 1284,
    canExport: true,
    busy: false,
    jobs: [],
    harmonise: false,
    lastResult: null,
    error: null,
  },
  parameters: {
    docs: {
      description: {
        component:
          'The four export formats, each listed with the discipline that asks for it and ' +
          'the one transformation that materially changes the file — the UTM projection ' +
          'for DXF, the 8-character column truncation for shapefile. Those facts decide ' +
          'whether a download is usable, so they belong at the point of choosing rather ' +
          'than in documentation nobody reads first.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<scw-export-panel ${argsToTemplate(args)} style="max-width: 24rem;" />`,
  }),
};

export default meta;
type Story = StoryObj<ExportPanelComponent>;

/** Ready to write the current selection. */
export const Ready: Story = {};

/** Nothing loaded, so every format is disabled. */
export const NothingToExport: Story = {
  args: { count: 0, canExport: false },
};

/** A DXF export mid-projection, reporting a measurable ratio. */
export const Projecting: Story = {
  args: {
    busy: true,
    jobs: [{ id: 1, format: 'dxf', progress: { format: 'dxf', phase: 'projecting', ratio: 0.42 } }],
  },
};

/** A shapefile being compressed — an open-ended phase, so the bar is indeterminate. */
export const Compressing: Story = {
  args: {
    busy: true,
    jobs: [
      { id: 2, format: 'shp', progress: { format: 'shp', phase: 'compressing', ratio: null } },
    ],
  },
};

/**
 * A finished shapefile, showing the dBase column renames.
 *
 * `Shape.STArea()` and `Shape.STLength()` both truncate to `SHAPE_ST`, so one is
 * suffixed — without this table nobody could tell which column is which.
 */
export const CompletedWithRenames: Story = {
  args: {
    lastResult: {
      format: 'shp',
      fileName: 'vaughan-buildings-selection-2026-08-27.zip',
      mimeType: 'application/zip',
      blob: new Blob(),
      featureCount: 1284,
      skipped: 0,
      renames: [
        { source: 'BUILDINGID', alias: 'BUILDING' },
        { source: 'YEAR_COLLECTED', alias: 'YEAR_COL' },
        { source: 'YEAR_MODIFIED', alias: 'YEAR_MOD' },
        { source: 'MUNICIPALITY', alias: 'MUNICIPA' },
        { source: 'Shape.STArea()', alias: 'SHAPE_ST' },
        { source: 'Shape.STLength()', alias: 'SHAPE__2' },
      ],
    },
  },
};

/** The export failed and says why. */
export const Failed: Story = {
  args: { error: 'Nothing to export — no building footprints are selected.' },
};
