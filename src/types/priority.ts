import type { components } from './api.gen';

export type PriorityComponent = components['schemas']['PriorityComponent'];

/** How much each component counts; 0 switches it off. The API sends it as a string-keyed map (`weights`). */
export type PriorityWeights = Record<PriorityComponent, number>;
