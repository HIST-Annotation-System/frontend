import type { components } from './api.gen';

type Schemas = components['schemas'];

export type LoginRequest = Schemas['LoginRequest'];
export type TokenResponse = Schemas['TokenResponse'];
export type ProfileSetup = Schemas['ProfileSetup'];
