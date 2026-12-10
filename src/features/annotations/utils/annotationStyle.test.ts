// @vitest-environment jsdom
// (@annotorious/react loads OpenSeadragon, which needs a DOM at import time.)
import type { AnnotationState, DrawingStyle, ImageAnnotation } from '@annotorious/react';
import { describe, expect, it } from 'vitest';
import { createAnnotationStyle, type StyleAdjustment } from './annotationStyle';

const shape = (id: string, kind: 'cell' | 'excluded', classId: string | null): ImageAnnotation =>
  ({
    id,
    bodies: [
      ...(kind === 'excluded' ? [{ purpose: 'tagging', value: 'excluded' }] : []),
      ...(classId ? [{ purpose: 'classifying', value: classId }] : []),
    ],
    target: { selector: {} },
  }) as unknown as ImageAnnotation;

const states: (AnnotationState | undefined)[] = [undefined, { selected: true }, { hovered: true }];

const describeStyle = ({ fill, fillOpacity, stroke, strokeOpacity, strokeWidth }: DrawingStyle): string =>
  `${fill} ${fillOpacity} ${stroke} ${strokeOpacity} ${strokeWidth}`;

describe('createAnnotationStyle with layer opacity', () => {
  // What AnnotationLayer hands in: per shape, nothing or the opacity of its layer.
  const adjustments: Record<string, StyleAdjustment | undefined> = {
    plain: undefined,
    half: { opacity: 0.5 },
    off: { opacity: 0 },
  };
  const adjust = (id: string) => adjustments[id.split(':')[0]];
  const colors = new Map([
    ['red', '#ef4444'],
    ['bad', 'red'],
  ]);
  const styles = [
    createAnnotationStyle(colors, '#22c55e', 'cell', adjust),
    createAnnotationStyle(colors, '#22c55e', 'excluded', adjust),
  ];

  it('fades every kind of shape by its layer', () => {
    const lines = Object.keys(adjustments).flatMap((layer) => {
      const shapes = [
        shape(`${layer}:1`, 'cell', 'red'),
        shape(`${layer}:2`, 'cell', 'bad'),
        shape(`${layer}:3`, 'cell', null),
        shape(`${layer}:4`, 'excluded', null),
      ];
      return styles.flatMap((style) =>
        shapes.flatMap((annotation) => states.map((state) => describeStyle(style(annotation, state)))),
      );
    });
    expect(lines.join('\n')).toMatchInlineSnapshot(`
      "#ef4444 0.25 #ef4444 1 1.5
      #ef4444 0.4 #ef4444 1 3.5
      #ef4444 0 #ef4444 0.6 1.5
      #a3a3a3 0.25 #a3a3a3 1 1.5
      #a3a3a3 0.4 #a3a3a3 1 3.5
      #a3a3a3 0 #a3a3a3 0.6 1.5
      #22c55e 0.25 #22c55e 1 1.5
      #22c55e 0.4 #22c55e 1 3.5
      #22c55e 0 #22c55e 0.6 1.5
      #6b7280 0.35 #6b7280 1 2.5
      #6b7280 0.35 #6b7280 1 4
      #6b7280 0 #6b7280 0.6 2.5
      #ef4444 0.25 #ef4444 1 1.5
      #ef4444 0.4 #ef4444 1 3.5
      #ef4444 0 #ef4444 0.6 1.5
      #a3a3a3 0.25 #a3a3a3 1 1.5
      #a3a3a3 0.4 #a3a3a3 1 3.5
      #a3a3a3 0 #a3a3a3 0.6 1.5
      #6b7280 0.35 #6b7280 1 2.5
      #6b7280 0.35 #6b7280 1 4
      #6b7280 0 #6b7280 0.6 2.5
      #6b7280 0.35 #6b7280 1 2.5
      #6b7280 0.35 #6b7280 1 4
      #6b7280 0 #6b7280 0.6 2.5
      #ef4444 0.125 #ef4444 0.5 1.5
      #ef4444 0.2 #ef4444 0.5 3.5
      #ef4444 0 #ef4444 0.3 1.5
      #a3a3a3 0.125 #a3a3a3 0.5 1.5
      #a3a3a3 0.2 #a3a3a3 0.5 3.5
      #a3a3a3 0 #a3a3a3 0.3 1.5
      #22c55e 0.125 #22c55e 0.5 1.5
      #22c55e 0.2 #22c55e 0.5 3.5
      #22c55e 0 #22c55e 0.3 1.5
      #6b7280 0.175 #6b7280 0.5 2.5
      #6b7280 0.175 #6b7280 0.5 4
      #6b7280 0 #6b7280 0.3 2.5
      #ef4444 0.125 #ef4444 0.5 1.5
      #ef4444 0.2 #ef4444 0.5 3.5
      #ef4444 0 #ef4444 0.3 1.5
      #a3a3a3 0.125 #a3a3a3 0.5 1.5
      #a3a3a3 0.2 #a3a3a3 0.5 3.5
      #a3a3a3 0 #a3a3a3 0.3 1.5
      #6b7280 0.175 #6b7280 0.5 2.5
      #6b7280 0.175 #6b7280 0.5 4
      #6b7280 0 #6b7280 0.3 2.5
      #6b7280 0.175 #6b7280 0.5 2.5
      #6b7280 0.175 #6b7280 0.5 4
      #6b7280 0 #6b7280 0.3 2.5
      #ef4444 0 #ef4444 0 1.5
      #ef4444 0 #ef4444 0 3.5
      #ef4444 0 #ef4444 0 1.5
      #a3a3a3 0 #a3a3a3 0 1.5
      #a3a3a3 0 #a3a3a3 0 3.5
      #a3a3a3 0 #a3a3a3 0 1.5
      #22c55e 0 #22c55e 0 1.5
      #22c55e 0 #22c55e 0 3.5
      #22c55e 0 #22c55e 0 1.5
      #6b7280 0 #6b7280 0 2.5
      #6b7280 0 #6b7280 0 4
      #6b7280 0 #6b7280 0 2.5
      #ef4444 0 #ef4444 0 1.5
      #ef4444 0 #ef4444 0 3.5
      #ef4444 0 #ef4444 0 1.5
      #a3a3a3 0 #a3a3a3 0 1.5
      #a3a3a3 0 #a3a3a3 0 3.5
      #a3a3a3 0 #a3a3a3 0 1.5
      #6b7280 0 #6b7280 0 2.5
      #6b7280 0 #6b7280 0 4
      #6b7280 0 #6b7280 0 2.5
      #6b7280 0 #6b7280 0 2.5
      #6b7280 0 #6b7280 0 4
      #6b7280 0 #6b7280 0 2.5"
    `);
  });
});
