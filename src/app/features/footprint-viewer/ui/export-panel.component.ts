import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';

import { ScwButtonComponent, ScwCardComponent } from '../../../design-system';
import { EXPORT_FORMATS, type ExportFormat, type ExportResult } from '../export/export.types';
import type { ExportJob } from '../export/export.service';

/**
 * Export panel: the four formats and what each conversion does to the data.
 *
 * Each format is listed with the discipline that asks for it and the one
 * transformation that materially changes the file — the projection for DXF, the
 * column truncation for shapefile. Those are the facts that determine whether
 * the download is usable, and a user finds out too late if they are buried in
 * documentation instead of shown at the point of choosing.
 */
@Component({
  selector: 'scw-export-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    CheckboxModule,
    MessageModule,
    ProgressBarModule,
    TagModule,
    ScwButtonComponent,
    ScwCardComponent,
  ],
  styles: `
    :host {
      display: block;
    }

    .formats {
      display: flex;
      flex-direction: column;
      gap: var(--p-space-xs);
    }

    .format {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--p-space-sm);
      padding: var(--p-space-sm);
      border: 1px solid var(--p-content-border-color);
      border-radius: var(--p-border-radius-lg);
      background: var(--p-content-background);
    }

    .format__text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-inline-size: 0;
    }

    .format__name {
      font-weight: 600;
      font-size: 0.875rem;
    }

    .format__audience {
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
    }

    .format__note {
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
    }

    .options {
      display: flex;
      align-items: flex-start;
      gap: var(--p-space-xs);
      margin-block-start: var(--p-space-sm);
      padding-block-start: var(--p-space-sm);
      border-block-start: 1px solid var(--p-content-border-color);
    }

    .options label {
      font-size: 0.8125rem;
      line-height: 1.4;
    }

    .options small {
      display: block;
      color: var(--p-text-muted-color);
      font-size: 0.75rem;
    }

    .renames {
      margin-block-start: var(--p-space-sm);
      font-size: 0.75rem;
    }

    .renames table {
      inline-size: 100%;
      border-collapse: collapse;
      font-variant-numeric: tabular-nums;
    }

    .renames th,
    .renames td {
      text-align: start;
      padding: 2px 0;
      color: var(--p-text-muted-color);
    }

    .renames th {
      font-weight: 600;
      color: var(--p-text-color);
    }

    .renames code {
      font-size: 0.6875rem;
    }

    .running {
      margin-block-start: var(--p-space-sm);
    }

    .progress ::ng-deep .p-progressbar {
      block-size: 0.375rem;
    }

    .running__label {
      display: block;
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
      margin-block-end: var(--p-space-2xs);
    }
  `,
  template: `
    <scw-card title="Export" [subtitle]="subtitle()" elevation="sm">
      <div class="formats">
        @for (format of formats; track format.id) {
          <div class="format">
            <span class="format__text">
              <span class="format__name">
                {{ format.label }}
                @if (format.reprojects) {
                  <p-tag severity="info" value="reprojected" [rounded]="true" />
                }
              </span>
              <span class="format__audience">{{ format.audience }}</span>
              <span class="format__note">{{ format.note }}</span>
            </span>
            <scw-button
              [label]="'.' + format.extension"
              size="sm"
              variant="outlined"
              icon="pi pi-download"
              [disabled]="!canExport() || busy()"
              [loading]="runningFormat() === format.id"
              [ariaLabel]="'Export ' + count().toLocaleString() + ' buildings as ' + format.label"
              (clicked)="requested.emit(format.id)"
            />
          </div>
        }
      </div>

      <div class="options">
        <p-checkbox
          inputId="harmonise"
          [binary]="true"
          [ngModel]="harmonise()"
          (ngModelChange)="harmoniseChange.emit($event)"
        />
        <label for="harmonise">
          Use shapefile column names in every format
          <small>
            Gives all four downloads one column vocabulary, at the cost of the publisher's original
            field names.
          </small>
        </label>
      </div>

      @for (job of jobs(); track job.id) {
        <div class="running">
          <span class="running__label">
            Writing {{ job.format.toUpperCase() }} — {{ job.progress?.phase ?? 'preparing' }}
          </span>
          <p-progressbar
            class="progress"
            [mode]="hasRatio(job) ? 'determinate' : 'indeterminate'"
            [value]="ratioPercent(job)"
            [showValue]="false"
          />
        </div>
      }

      @if (error(); as message) {
        <p-message severity="error">{{ message }}</p-message>
      }

      @if (lastResult(); as result) {
        <p-message severity="success">{{ successText(result) }}</p-message>

        @if (result.renames.length > 0) {
          <div class="renames">
            <table>
              <caption class="sr-only">
                Attribute columns renamed for the dBase table
              </caption>
              <thead>
                <tr>
                  <th scope="col">Source field</th>
                  <th scope="col">Column</th>
                </tr>
              </thead>
              <tbody>
                @for (rename of result.renames; track rename.source) {
                  <tr>
                    <td>
                      <code>{{ rename.source }}</code>
                    </td>
                    <td>
                      <code>{{ rename.alias }}</code>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </scw-card>
  `,
})
export class ExportPanelComponent {
  readonly count = input(0);
  readonly canExport = input(false);
  readonly busy = input(false);
  readonly jobs = input<readonly ExportJob[]>([]);
  readonly harmonise = input(false);
  readonly lastResult = input<ExportResult | null>(null);
  readonly error = input<string | null>(null);

  readonly requested = output<ExportFormat>();
  readonly harmoniseChange = output<boolean>();

  protected readonly formats = EXPORT_FORMATS;

  protected readonly runningFormat = computed(() => this.jobs()[0]?.format ?? null);

  protected readonly subtitle = computed(() =>
    this.canExport()
      ? `${this.count().toLocaleString()} buildings ready to write`
      : 'Load footprints to enable export',
  );

  /** True when the phase reports a measurable ratio rather than being open-ended. */
  protected hasRatio(job: ExportJob): boolean {
    return typeof job.progress?.ratio === 'number';
  }

  protected ratioPercent(job: ExportJob): number {
    return Math.round((job.progress?.ratio ?? 0) * 100);
  }

  protected successText(result: ExportResult): string {
    const skipped =
      result.skipped > 0 ? ` ${result.skipped} feature(s) skipped — no polygon geometry.` : '';
    return `Saved ${result.fileName} — ${result.featureCount.toLocaleString()} buildings.${skipped}`;
  }
}
