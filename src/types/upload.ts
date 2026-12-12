import type { components } from './api.gen';

type Schemas = components['schemas'];

export type StartUploadRequest = Schemas['StartUploadRequest'];
export type StartUploadResponse = Schemas['StartUploadResponse'];
export type RefreshUrlsResponse = Schemas['RefreshUrlsResponse'];
export type UploadPart = Schemas['UploadPart'];
export type UploadedPart = Schemas['UploadedPart'];
export type UploadedPartsResponse = Schemas['UploadedPartsResponse'];

/**
 * Where an uploaded slide goes: an organization (the system admin's choice), every organization (`'global'`, system
 * admin only), or null for the uploader's own organization.
 */
export type UploadDestination = number | 'global' | null;
