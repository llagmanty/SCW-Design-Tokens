import { Injectable, InjectionToken, inject } from '@angular/core';

import { DEFAULT_FOOTPRINT_SOURCE, type FootprintSourceConfig } from './footprint-source.config';
import {
  countFeatures,
  describeLayer,
  loadAllFootprints,
  type LoadFootprintsOptions,
  type LoadFootprintsResult,
} from './arcgis-loader';
import type { ArcGisLayerInfo } from './arcgis.types';

/**
 * Overrides the feature layer the viewer reads from.
 *
 * ```ts
 * providers: [{ provide: FOOTPRINT_SOURCE, useValue: { ...DEFAULT_FOOTPRINT_SOURCE, layerUrl } }]
 * ```
 */
export const FOOTPRINT_SOURCE = new InjectionToken<FootprintSourceConfig>('FOOTPRINT_SOURCE', {
  providedIn: 'root',
  factory: () => DEFAULT_FOOTPRINT_SOURCE,
});

/**
 * Angular surface over the ArcGIS ingestion core.
 *
 * Holds no logic of its own — it binds the injected {@link FOOTPRINT_SOURCE} to
 * the pure functions in `arcgis-loader.ts`, which is where the pagination rules
 * live and where they are tested.
 */
@Injectable({ providedIn: 'root' })
export class ArcGisFootprintService {
  private readonly defaultSource = inject(FOOTPRINT_SOURCE);

  /** The source this service reads from unless a call overrides it. */
  get source(): FootprintSourceConfig {
    return this.defaultSource;
  }

  /** Fetches layer metadata — the viewer's "test connection" action. */
  describeLayer(
    source: FootprintSourceConfig = this.defaultSource,
    signal?: AbortSignal,
  ): Promise<ArcGisLayerInfo> {
    return describeLayer(source, signal);
  }

  /** Matching record count, or `null` when the layer does not report one. */
  countFeatures(
    source: FootprintSourceConfig = this.defaultSource,
    signal?: AbortSignal,
  ): Promise<number | null> {
    return countFeatures(source, signal);
  }

  /** Loads every matching footprint, paging through the layer. */
  loadAll(
    options: LoadFootprintsOptions & { source?: FootprintSourceConfig } = {},
  ): Promise<LoadFootprintsResult> {
    const { source = this.defaultSource, ...rest } = options;
    return loadAllFootprints(source, rest);
  }
}
