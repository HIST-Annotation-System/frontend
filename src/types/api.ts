import type { components } from './api.gen';

type Schemas = components['schemas'];

export type ValidationIssue = Schemas['ValidationError'];

/** Error body returned by the backend: `{ detail }` for application errors, `{ detail: [...] }` for validation. */
export interface ApiErrorBody {
  detail: string | ValidationIssue[];
  /** Machine-readable reason of an application error, e.g. `slide_modified`. */
  code?: string;
}
