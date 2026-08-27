import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import { ScwButtonComponent, ScwCardComponent } from '../../../design-system';
import type { FootprintFeature } from '../data/arcgis.types';

/** One attribute, formatted for display. */
interface AttributeRow {
  readonly label: string;
  readonly value: string;
}

/**
 * Attribute inspector for a clicked building.
 *
 * The point of a preview is to let someone confirm the data is what they think
 * it is before committing to a download, so this shows the publisher's raw
 * field names rather than friendly labels — those names are what will appear in
 * the exported file.
 */
@Component({
  selector: 'scw-feature-inspector',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ScwButtonComponent, ScwCardComponent],
  styles: `
    :host {
      display: block;
    }

    dl {
      display: grid;
      grid-template-columns: minmax(6rem, auto) 1fr;
      gap: var(--p-space-2xs) var(--p-space-sm);
      margin: 0;
      font-size: 0.8125rem;
    }

    dt {
      color: var(--p-text-muted-color);
      overflow-wrap: anywhere;
    }

    dd {
      margin: 0;
      font-variant-numeric: tabular-nums;
      overflow-wrap: anywhere;
    }

    .empty {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--p-text-muted-color);
    }

    .close {
      display: flex;
      justify-content: flex-end;
      margin-block-start: var(--p-space-sm);
    }
  `,
  template: `
    <scw-card title="Building" [subtitle]="subtitle()" elevation="sm">
      @if (rows().length > 0) {
        <dl>
          @for (row of rows(); track row.label) {
            <dt>{{ row.label }}</dt>
            <dd>{{ row.value }}</dd>
          }
        </dl>
        <div class="close">
          <scw-button label="Close" variant="text" size="sm" (clicked)="dismissed.emit()" />
        </div>
      } @else {
        <p class="empty">
          Click a building on the map to inspect the attributes it will carry into an export.
        </p>
      }
    </scw-card>
  `,
})
export class FeatureInspectorComponent {
  readonly feature = input<FootprintFeature | null>(null);
  readonly dismissed = output<void>();

  protected readonly rows = computed<AttributeRow[]>(() => {
    const properties = this.feature()?.properties;
    if (!properties) {
      return [];
    }
    return Object.entries(properties).map(([label, value]) => ({
      label,
      value: formatValue(label, value),
    }));
  });

  protected readonly subtitle = computed(() => {
    const id = this.feature()?.properties?.['BUILDINGID'];
    return id === undefined || id === null ? 'Attribute preview' : `BUILDINGID ${id}`;
  });
}

/**
 * Formats an attribute for display.
 *
 * Area and length come off the service as raw doubles with a dozen decimal
 * places, which is noise at inspection scale; they are rounded and given the
 * unit the service publishes them in. Everything else is shown verbatim,
 * because the point is to preview what will be exported.
 */
function formatValue(label: string, value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }
  if (typeof value === 'number') {
    if (/starea/i.test(label)) {
      return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} m²`;
    }
    if (/stlength|perimeter/i.test(label)) {
      return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} m`;
    }
    // Year and identifier fields must not be grouped — "2,019" is not a year.
    return Number.isInteger(value) ? String(value) : value.toLocaleString();
  }
  return String(value);
}
