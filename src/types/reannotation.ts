import type { components } from './api.gen';

type Schemas = components['schemas'];

export type ReannotationStatus = Schemas['ReannotationStatus'];
export type AgreementMetric = Schemas['AgreementMetric'];
export type ReannotationSummary = Schemas['ReannotationSummary'];
export type Participant = Schemas['ParticipantRead'];
export type AnnotatorFigures = Schemas['AnnotatorFiguresRead'];
export type Agreement = Schemas['AgreementRead'];
export type AgreementSettings = Schemas['AgreementSettings'];

/** What an annotator did to the model's cells (the keys of `AnnotatorFigures.changes`). */
export type ChangeKind = 'unchanged' | 'reshaped' | 'relabeled' | 'removed' | 'added';
