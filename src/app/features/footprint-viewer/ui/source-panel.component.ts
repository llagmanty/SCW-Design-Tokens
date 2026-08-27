import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProgressBarModule } from 'primeng/progressbar';
import { MessageModule } from 'primeng/message';

import {
  ScwButtonComponent,
  ScwCardComponent,
  ScwInputTextComponent,
} from '../../../design-system';
import type { FootprintSourceConfig } from '../data/footprint-source.config';
import type { LoadProgress } from '../data/arcgis.types';
import type { LoadState } from '../data/footprint-store';

/**
 * Data-source panel: where the footprints come from, and the load itself.
 *
 * The layer URL is editable because ArcGIS Hub re-points a dataset's
 * `FeatureServer` when the publisher republishes it. A viewer with the URL
 * baked in breaks silently and permanently the first time that happens; one
 * that exposes it can be repaired by the person looking at the error.
 */
@Component({
  selector: 'scw-source-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    ProgressBarModule,
    MessageModule,
    ScwButtonComponent,
    ScwCardComponent,
    ScwInputTextComponent,
  ],
  styles: `
    :host {
      display: block;
    }

    .stat-row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--p-space-md);
      margin-block-end: var(--p-space-sm);
    }

    .stat {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stat__value {
      font-size: 1.25rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }

    .stat__label {
      font-size: 0.6875rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--p-text-muted-color);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--p-space-xs);
      margin-block-start: var(--p-space-sm);
    }

    .advanced {
      display: flex;
      flex-direction: column;
      gap: var(--p-space-sm);
      margin-block-start: var(--p-space-sm);
      padding-block-start: var(--p-space-sm);
      border-block-start: 1px solid var(--p-content-border-color);
    }

    .progress ::ng-deep .p-progressbar {
      block-size: 0.5rem;
    }

    .progress-note {
      display: block;
      margin-block-start: var(--p-space-2xs);
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
      font-variant-numeric: tabular-nums;
    }

    .provenance {
      margin: var(--p-space-sm) 0 0;
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
      overflow-wrap: anywhere;
    }
  `,
  template: `
    <scw-card title="Data source" [subtitle]="subtitle()" elevation="sm">
      @if (state() === 'ready') {
        <div class="stat-row">
          <div class="stat">
            <span class="stat__value">{{ total().toLocaleString() }}</span>
            <span class="stat__label">Footprints loaded</span>
          </div>
          @if (reportedFields() > 0) {
            <div class="stat">
              <span class="stat__value">{{ reportedFields() }}</span>
              <span class="stat__label">Attributes</span>
            </div>
          }
        </div>
      }

      @if (state() === 'loading') {
        <p-progressbar
          class="progress"
          [value]="percent() ?? 0"
          [mode]="percent() === null ? 'indeterminate' : 'determinate'"
          [showValue]="percent() !== null"
        />
        <span class="progress-note">
          {{ loadedCount().toLocaleString() }} loaded
          @if (progress()?.total) {
            of {{ progress()!.total!.toLocaleString() }}
          }
          · page {{ progress()?.pages ?? 0 }}
        </span>
      }

      @if (error(); as message) {
        <p-message severity="error">{{ message }}</p-message>
      }

      @if (truncated() && state() === 'ready') {
        <p-message severity="warn">
          The service stopped returning new records before the dataset ran out — the extract may be
          incomplete.
        </p-message>
      }

      <div class="actions">
        @if (state() === 'loading') {
          <scw-button
            label="Cancel"
            variant="secondary"
            icon="pi pi-times"
            (clicked)="cancel.emit()"
          />
        } @else {
          <scw-button
            [label]="state() === 'ready' ? 'Reload' : 'Load footprints'"
            icon="pi pi-download"
            (clicked)="load.emit()"
          />
        }
        <scw-button
          label="Test connection"
          variant="text"
          icon="pi pi-link"
          [disabled]="state() === 'loading'"
          (clicked)="test.emit()"
        />
        <scw-button
          [label]="showAdvanced() ? 'Hide settings' : 'Settings'"
          variant="text"
          [icon]="showAdvanced() ? 'pi pi-chevron-up' : 'pi pi-cog'"
          (clicked)="showAdvanced.set(!showAdvanced())"
        />
      </div>

      @if (showAdvanced()) {
        <div class="advanced">
          <scw-input-text
            label="Feature layer URL"
            [ngModel]="source().layerUrl"
            (ngModelChange)="patch({ layerUrl: $event })"
            helperText="An ArcGIS REST layer, without the trailing /query."
          />
          <scw-input-text
            label="Municipality"
            [ngModel]="source().municipality"
            (ngModelChange)="patch({ municipality: $event })"
            helperText="Matched server-side against the municipality field."
          />
          <scw-input-text
            label="Municipality field"
            [ngModel]="source().municipalityField ?? ''"
            (ngModelChange)="patch({ municipalityField: $event || null })"
            helperText="Leave empty if the layer already covers one municipality."
          />
          <scw-input-text
            label="Additional filter"
            [ngModel]="source().extraWhere ?? ''"
            (ngModelChange)="patch({ extraWhere: $event || null })"
            placeholder="STATUS <> 'Deleted'"
            helperText="Optional SQL, ANDed onto the municipality filter."
          />
        </div>
      }

      @if (layerName(); as name) {
        <p class="provenance">Layer: {{ name }}</p>
      }
    </scw-card>
  `,
})
export class SourcePanelComponent {
  readonly source = input.required<FootprintSourceConfig>();
  readonly state = input.required<LoadState>();
  readonly progress = input<LoadProgress | null>(null);
  readonly error = input<string | null>(null);
  readonly total = input(0);
  readonly layerName = input<string | null>(null);
  readonly fields = input<readonly string[]>([]);
  readonly truncated = input(false);

  readonly load = output<void>();
  readonly cancel = output<void>();
  readonly test = output<void>();
  readonly sourceChange = output<FootprintSourceConfig>();

  protected readonly showAdvanced = signal(false);

  protected readonly loadedCount = computed(() => this.progress()?.loaded ?? 0);
  protected readonly reportedFields = computed(() => this.fields().length);

  /**
   * Percentage complete, or `null` when the service did not report a total.
   *
   * A count is not guaranteed — `returnCountOnly` is optional — so the bar
   * falls back to indeterminate rather than inventing a denominator.
   */
  protected readonly percent = computed(() => {
    const progress = this.progress();
    if (!progress?.total || progress.total <= 0) {
      return null;
    }
    return Math.min(100, Math.round((progress.loaded / progress.total) * 100));
  });

  protected readonly subtitle = computed(() => {
    switch (this.state()) {
      case 'loading':
        return 'Paging through the feature service…';
      case 'ready':
        return `${this.source().municipality} building footprints`;
      case 'error':
        return 'The load did not complete';
      default:
        return 'York Region Building Footprint layer';
    }
  });

  protected patch(change: Partial<FootprintSourceConfig>): void {
    this.sourceChange.emit({ ...this.source(), ...change });
  }
}
