import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MessageModule } from 'primeng/message';

import { ScwButtonComponent, ScwCardComponent } from '../../../design-system';
import type { MapTool } from '../map/footprint-map.component';
import type { BasemapId } from '../map/map-style';

/**
 * Selection panel: what an export will actually contain.
 *
 * Exporting the whole city produces a file most people do not want. Drawing a
 * rectangle or a lasso narrows the export to a subdivision or an intersection,
 * which is the scale most site plans work at. The panel's job is to make the
 * current scope unambiguous before anyone clicks Export.
 */
@Component({
  selector: 'scw-selection-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MessageModule, ScwButtonComponent, ScwCardComponent],
  styles: `
    :host {
      display: block;
    }

    .tools {
      display: flex;
      flex-wrap: wrap;
      gap: var(--p-space-xs);
    }

    .scope {
      display: flex;
      align-items: baseline;
      gap: var(--p-space-xs);
      margin-block-start: var(--p-space-sm);
      padding-block-start: var(--p-space-sm);
      border-block-start: 1px solid var(--p-content-border-color);
    }

    .scope__count {
      font-size: 1.5rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
    }

    .scope__label {
      color: var(--p-text-muted-color);
      font-size: 0.8125rem;
    }

    .hint {
      margin: var(--p-space-xs) 0 0;
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
    }

    .row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--p-space-xs);
      margin-block-start: var(--p-space-sm);
    }
  `,
  template: `
    <scw-card title="Selection" [subtitle]="subtitle()" elevation="sm">
      <div class="tools" role="group" aria-label="Selection tool">
        <scw-button
          label="Pan"
          icon="pi pi-arrows-alt"
          size="sm"
          [variant]="tool() === 'pan' ? 'primary' : 'outlined'"
          (clicked)="toolChange.emit('pan')"
        />
        <scw-button
          label="Rectangle"
          icon="pi pi-stop"
          size="sm"
          [variant]="tool() === 'rectangle' ? 'primary' : 'outlined'"
          [disabled]="!hasData()"
          (clicked)="toolChange.emit('rectangle')"
        />
        <scw-button
          label="Lasso"
          icon="pi pi-pencil"
          size="sm"
          [variant]="tool() === 'lasso' ? 'primary' : 'outlined'"
          [disabled]="!hasData()"
          (clicked)="toolChange.emit('lasso')"
        />
      </div>

      @if (tool() !== 'pan') {
        <p class="hint">
          {{
            tool() === 'rectangle'
              ? 'Drag on the map to enclose an area.'
              : 'Hold and trace an outline on the map.'
          }}
          Buildings that cross the boundary are included.
        </p>
      }

      <div class="scope">
        <span class="scope__count">{{ exportCount().toLocaleString() }}</span>
        <span class="scope__label">{{ scopeLabel() }}</span>
      </div>

      @if (hasSelection() && exportCount() === 0) {
        <p-message severity="warn">The drawn area contains no buildings.</p-message>
      }

      <div class="row">
        <scw-button
          label="Clear selection"
          variant="text"
          size="sm"
          icon="pi pi-times"
          [disabled]="!hasSelection()"
          (clicked)="clear.emit()"
        />
        <scw-button
          label="Zoom to scope"
          variant="text"
          size="sm"
          icon="pi pi-search-plus"
          [disabled]="!hasData()"
          (clicked)="zoomToScope.emit()"
        />
      </div>

      <div class="row" role="group" aria-label="Basemap">
        <scw-button
          label="No basemap"
          size="sm"
          [variant]="basemap() === 'none' ? 'secondary' : 'text'"
          (clicked)="basemapChange.emit('none')"
        />
        <scw-button
          label="Street map"
          size="sm"
          [variant]="basemap() === 'osm' ? 'secondary' : 'text'"
          (clicked)="basemapChange.emit('osm')"
        />
      </div>
    </scw-card>
  `,
})
export class SelectionPanelComponent {
  readonly tool = input.required<MapTool>();
  readonly basemap = input.required<BasemapId>();
  readonly hasData = input(false);
  readonly hasSelection = input(false);
  readonly exportCount = input(0);
  readonly totalCount = input(0);

  readonly toolChange = output<MapTool>();
  readonly basemapChange = output<BasemapId>();
  readonly clear = output<void>();
  readonly zoomToScope = output<void>();

  protected readonly scopeLabel = computed(() =>
    this.hasSelection()
      ? `selected of ${this.totalCount().toLocaleString()}`
      : 'buildings — the whole municipality',
  );

  protected readonly subtitle = computed(() =>
    this.hasSelection() ? 'Export is limited to the drawn area' : 'Export covers everything loaded',
  );
}
