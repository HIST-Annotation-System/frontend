import type { components } from './api.gen';

type Schemas = components['schemas'];

export type PolygonGeometry = Schemas['PolygonGeometry-Output'];
export type CurvePoint = Schemas['CurvePoint-Input'];
export type CurveGeometry = Schemas['CurveGeometry-Input'];
export type AnnotationKind = Schemas['AnnotationKind'];
export type AnnotationSource = Schemas['AnnotationSource'];
/** As the API returns it; edits not yet saved are kept in the same list, with curve points as the client sends them. */
export type Annotation = Omit<Schemas['AnnotationRead'], 'curve'> & { curve: CurveGeometry | null };
export type AnnotationCreate = Schemas['AnnotationCreate'];

/**
 * The changes the client sends. Narrower than the API's `AnnotationUpdate`, which also takes nulls for "leave as is":
 * switching to `excluded` clears the class; switching to `cell` needs one.
 */
export interface AnnotationUpdate {
  kind?: AnnotationKind;
  class_id?: string;
  geometry?: PolygonGeometry;
  curve?: CurveGeometry | null;
  /** The author keeps their copy of a model cell as it is. */
  confirmed?: true;
}

/** What a set of annotations belongs to: a hotspot (annotations are in its image pixels). */
export interface AnnotationOwner {
  type: 'hotspots';
  id: string;
}

/** Canvas tool: pan and zoom, draw a polygon or a smooth curve point by point, or draw freehand. */
export type ToolMode = 'navigate' | 'polygon' | 'curve' | 'freehand';

export interface AnnotationClass {
  id: string;
  name: string;
  color: string;
}

/** Annotation as exchanged with the annotator; freshly drawn shapes have no class (nor kind) yet. */
export interface AnnotationDraft {
  id: string;
  kind: AnnotationKind;
  class_id: string | null;
  geometry: PolygonGeometry;
  curve: CurveGeometry | null;
}
