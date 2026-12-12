import type { components } from './api.gen';

type Schemas = components['schemas'];

export type TagDimension = Schemas['TagDimension'];
export type Tag = Schemas['TagRead'];
export type TagCreate = Schemas['TagCreate'];
export type TagUpdate = Schemas['TagUpdate'];
export type HotspotTagsBulk = Schemas['HotspotTagsBulk'];
