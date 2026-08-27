import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import type { Feature, Polygon } from 'geojson';

import { ScwButtonComponent } from '../../design-system';
import { ArcGisFootprintService } from './data/arcgis-footprint.service';
import { FootprintStore } from './data/footprint-store';
import type { FootprintSourceConfig } from './data/footprint-source.config';
import { FootprintExportService } from './export/export.service';
import { buildFileName } from './export/export-core';
import type { ExportFormat, ExportResult } from './export/export.types';
import { FootprintMapComponent, type MapTool } from './map/footprint-map.component';
import { resolveMapPalette } from './map/map-palette';
import type { BasemapId } from './map/map-style';
import { ExportPanelComponent } from './ui/export-panel.component';
import { FeatureInspectorComponent } from './ui/feature-inspector.component';
import { SelectionPanelComponent } from './ui/selection-panel.component';
import { SourcePanelComponent } from './ui/source-panel.component';

/**
 * Vaughan Building Footprint Viewer.
 *
 * Composes the four pieces of the architecture into one screen:
 *
 * 1. **Ingest** — page the York Region feature service into memory
 *    (`ArcGisFootprintService`).
 * 2. **Render** — draw the result on a WebGL map (`FootprintMapComponent`).
 * 3. **Select** — narrow the scope with a rectangle or lasso
 *    (`spatial-filter.ts`).
 * 4. **Export** — serialise the scope to GeoJSON, Shapefile, DXF or KML on a
 *    worker thread (`FootprintExportService`).
 *
 * State lives in {@link FootprintStore}, provided here so the viewer can be
 * mounted more than once without two instances sharing a collection.
 */
@Component({
  selector: 'scw-footprint-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FootprintStore],
  imports: [
    ScwButtonComponent,
    FootprintMapComponent,
    SourcePanelComponent,
    SelectionPanelComponent,
    ExportPanelComponent,
    FeatureInspectorComponent,
  ],
  styles: `
    :host {
      display: block;
      block-size: 100dvh;
    }

    .viewer {
      display: grid;
      grid-template-rows: auto 1fr;
      block-size: 100%;
      background: var(--p-content-background);
      color: var(--p-text-color);
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--p-space-md);
      padding: var(--p-space-sm) var(--p-space-md);
      border-block-end: 1px solid var(--p-content-border-color);
      background: var(--p-content-background);
    }

    .topbar__title {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-inline-size: 0;
    }

    .topbar__title h1 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
    }

    .topbar__title p {
      margin: 0;
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
    }

    .topbar__actions {
      display: flex;
      gap: var(--p-space-2xs);
      flex-shrink: 0;
    }

    .body {
      display: grid;
      grid-template-columns: minmax(20rem, 24rem) 1fr;
      min-block-size: 0;
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: var(--p-space-md);
      padding: var(--p-space-md);
      overflow-y: auto;
      border-inline-end: 1px solid var(--p-content-border-color);
      background: var(--p-content-background);
    }

    .map-pane {
      position: relative;
      min-inline-size: 0;
      min-block-size: 0;
    }

    /* Below the breakpoint the sidebar stacks above the map, which needs an
       explicit height because a grid row of 1fr collapses once the layout is
       no longer height-constrained. */
    @media (max-width: 64rem) {
      :host {
        block-size: auto;
      }

      .body {
        grid-template-columns: 1fr;
      }

      .sidebar {
        border-inline-end: none;
        border-block-end: 1px solid var(--p-content-border-color);
        overflow-y: visible;
      }

      .map-pane {
        block-size: 60vh;
      }
    }

    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
  `,
  template: `
    <div class="viewer">
      <header class="topbar">
        <div class="topbar__title">
          <h1>Vaughan Building Footprint Viewer</h1>
          <p>Preview and export authoritative building footprints</p>
        </div>
        <div class="topbar__actions">
          <scw-button
            label="Reset view"
            variant="text"
            size="sm"
            icon="pi pi-home"
            (clicked)="resetView()"
          />
          <scw-button
            variant="text"
            size="sm"
            icon="pi pi-moon"
            ariaLabel="Toggle dark mode"
            (clicked)="toggleDarkMode()"
          />
        </div>
      </header>

      <div class="body">
        <aside class="sidebar" aria-label="Viewer controls">
          <scw-source-panel
            [source]="store.source()"
            [state]="store.state()"
            [progress]="store.progress()"
            [error]="store.error()"
            [total]="store.total()"
            [layerName]="store.layerName()"
            [fields]="store.fields()"
            [truncated]="store.truncated()"
            (load)="load()"
            (cancel)="store.cancel()"
            (test)="testConnection()"
            (sourceChange)="onSourceChange($event)"
          />

          <scw-selection-panel
            [tool]="tool()"
            [basemap]="basemap()"
            [hasData]="store.total() > 0"
            [hasSelection]="store.mode() === 'area'"
            [exportCount]="store.exportCount()"
            [totalCount]="store.total()"
            (toolChange)="tool.set($event)"
            (basemapChange)="basemap.set($event)"
            (clear)="store.clearSelection()"
            (zoomToScope)="store.focusExtent()"
          />

          <scw-export-panel
            [count]="store.exportCount()"
            [canExport]="store.canExport()"
            [busy]="exportService.busy()"
            [jobs]="exportService.jobs()"
            [harmonise]="harmonise()"
            [lastResult]="lastExport()"
            [error]="exportError()"
            (requested)="runExport($event)"
            (harmoniseChange)="harmonise.set($event)"
          />

          <scw-feature-inspector
            [feature]="store.inspected()"
            (dismissed)="store.inspected.set(null)"
          />
        </aside>

        <div class="map-pane">
          <scw-footprint-map
            [footprints]="store.footprints()"
            [selection]="store.selection()"
            [tool]="tool()"
            [basemap]="basemap()"
            [palette]="palette()"
            [fitTo]="store.extent()"
            (featurePicked)="store.inspected.set($event)"
            (areaDrawn)="onAreaDrawn($event)"
          />
        </div>
      </div>

      <p class="sr-only" role="status" aria-live="polite">{{ statusMessage() }}</p>
    </div>
  `,
})
export class FootprintViewerComponent {
  protected readonly store = inject(FootprintStore);
  protected readonly exportService = inject(FootprintExportService);
  private readonly service = inject(ArcGisFootprintService);

  protected readonly tool = signal<MapTool>('pan');
  protected readonly basemap = signal<BasemapId>('osm');
  protected readonly harmonise = signal(false);
  protected readonly lastExport = signal<ExportResult | null>(null);
  protected readonly exportError = signal<string | null>(null);

  /**
   * Map colours, re-resolved whenever the theme flips.
   *
   * The signal is bumped by {@link toggleDarkMode} rather than watched, because
   * a class change on `<html>` is not observable as a signal and polling
   * computed styles every frame would cost more than it saves.
   */
  private readonly themeVersion = signal(0);
  protected readonly palette = computed(() => {
    this.themeVersion();
    return resolveMapPalette();
  });

  private readonly map = viewChild(FootprintMapComponent);

  protected readonly statusMessage = computed(() => {
    if (this.store.isLoading()) {
      return `Loading footprints. ${this.store.progress()?.loaded.toLocaleString() ?? 0} so far.`;
    }
    if (this.store.state() === 'error') {
      return `Load failed. ${this.store.error() ?? ''}`;
    }
    if (this.store.mode() === 'area') {
      return `${this.store.selectedCount().toLocaleString()} buildings selected.`;
    }
    return `${this.store.total().toLocaleString()} buildings loaded.`;
  });

  protected load(): void {
    void this.store.load();
  }

  protected onSourceChange(source: FootprintSourceConfig): void {
    this.store.setSource(source);
  }

  protected onAreaDrawn(area: Feature<Polygon>): void {
    this.store.selectArea(area);
    // Drawing is a one-shot gesture: returning to pan means the next drag moves
    // the map instead of silently replacing the selection just made.
    this.tool.set('pan');
  }

  protected resetView(): void {
    this.map()?.resetView();
  }

  protected toggleDarkMode(): void {
    document.documentElement.classList.toggle('scw-dark');
    this.themeVersion.update((version) => version + 1);
  }

  /** Probes the configured layer and reports what it found. */
  protected async testConnection(): Promise<void> {
    this.exportError.set(null);
    try {
      const info = await this.service.describeLayer(this.store.source());
      this.store.layerName.set(info.name ?? null);
      this.store.fields.set(info.fields?.map((field) => field.name) ?? []);
      this.store.error.set(null);
    } catch (error) {
      this.store.error.set(error instanceof Error ? error.message : String(error));
    }
  }

  /** Serialises the current scope and hands the file to the browser. */
  protected async runExport(format: ExportFormat): Promise<void> {
    this.exportError.set(null);
    this.lastExport.set(null);

    const scope = this.store.exportScope();
    const fileName = buildFileName(
      this.store.source().municipality,
      this.store.mode() === 'area' ? 'selection' : 'all',
      new Date(),
    );

    try {
      const result = await this.exportService.exportAndDownload(scope, format, fileName, {
        harmoniseFieldNames: this.harmonise(),
      });
      this.lastExport.set(result);
    } catch (error) {
      this.exportError.set(error instanceof Error ? error.message : String(error));
    }
  }
}
