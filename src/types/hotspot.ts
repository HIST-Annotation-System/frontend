import type { components } from './api.gen';

type Schemas = components['schemas'];

export type HotspotFolder = Schemas['HotspotFolderRead'];
export type HotspotImageType = Schemas['HotspotImageType'];
/** Image descriptors computed on a hotspot's thumbnail; the catalog can be sorted by any of them. */
export type HotspotFeature = 'entropy' | 'glcm_contrast' | 'edge_density' | 'hematoxylin';
export type HotspotSort = Schemas['HotspotSort'];
export type HotspotStatus = Schemas['HotspotStatus'];
export type SortOrder = Schemas['SortOrder'];
export type SegmentationStatus = Schemas['SegmentationStatus'];
export type Hotspot = Schemas['HotspotRead'];
export type HotspotBatchCreate = Schemas['HotspotBatchCreate'];
export type HotspotBatchStatus = Schemas['HotspotBatchStatus'];
export type HotspotBatch = Schemas['HotspotBatchRead'];
export type HotspotUpdate = Schemas['HotspotUpdate'];
export type BoxFeaturesRequest = Schemas['BoxFeaturesRequest'];
export type BoxFeatures = Schemas['BoxFeatures'];

/** Which hotspots the catalog lists, and in what order. */
export interface HotspotListQuery {
  /** null: every folder. */
  folderId: string | null;
  sort: HotspotSort;
  order: SortOrder;
  /** null: any status. */
  status: HotspotStatus | null;
  /** Hotspots must carry all of them. */
  tagIds: number[];
}
