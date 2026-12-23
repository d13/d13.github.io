export type Point = readonly [x: number, y: number];
export type Side = 'blue' | 'red';

export interface Facet {
  side: Side;
  points: string;
  center: Point;
  shade: number;
  driftX: number;
  driftY: number;
  opacity: number;
}

export const markWidth = 749;
export const markHeight = 899;
export const markMiddle = markHeight / 2;

/** Distance from the mark's vertical centre line to each arm's inner corner. */
export const innerCorner = { blue: 149.8, red: 74.9 } as const;
export const innerCornerX = { blue: 224.7, red: 449.4 } as const;

export const outlines: Record<Side, string> = {
  red: 'M299.6 0H0L449.4 449.5L0 899H299.6L749 449.5Z',
  blue: 'M374.5 0H674.1L224.7 449.5L674.1 899H374.5L74.9 599.333V299.667Z',
};

const unit = 149.8;
const row = 149.833;

const upperHalf: Record<Side, Point[][]> = {
  red: [0, 1, 2].flatMap(r => [
    [
      [unit * r, row * r],
      [unit * (r + 2), row * r],
      [unit * (r + 1), row * (r + 1)],
    ],
    [
      [unit * (r + 2), row * r],
      [unit * (r + 1), row * (r + 1)],
      [unit * (r + 3), row * (r + 1)],
    ],
  ]),
  blue: [
    [
      [374.5, 0],
      [674.1, 0],
      [524.3, row],
    ],
    [
      [374.5, 0],
      [224.7, row],
      [524.3, row],
    ],
    [
      [224.7, row],
      [524.3, row],
      [374.5, 2 * row],
    ],
    [
      [224.7, row],
      [74.9, 2 * row],
      [374.5, 2 * row],
    ],
    [
      [74.9, 2 * row],
      [374.5, 2 * row],
      [224.7, markMiddle],
    ],
    [
      [74.9, 2 * row],
      [224.7, markMiddle],
      [74.9, markMiddle],
    ],
  ],
};

const drift: [out: number, along: number, opacity: number][] = [
  [30, -40, 1],
  [70, -10, 0.12],
  [16, 12, 0.9],
  [120, -30, 1],
  [46, 30, 0.3],
  [90, 0, 0.75],
  [60, 10, 1],
  [24, -20, 0.2],
  [130, 36, 1],
  [40, -8, 0.6],
  [80, 24, 0.12],
  [22, 44, 1],
];

function facetsFor(side: Side): Facet[] {
  const upper = upperHalf[side];
  const lower = upper.map(points => points.map(([x, y]): Point => [x, markHeight - y])).reverse();

  return [...upper, ...lower].map((points, i) => {
    const [out, along, opacity] = drift[(i * 5 + (side === 'blue' ? 3 : 0)) % drift.length];
    const average = (axis: 0 | 1) => points.reduce((sum, point) => sum + point[axis], 0) / points.length;

    return {
      side,
      points: points.map(point => point.join(' ')).join(' '),
      center: [average(0), average(1)],
      shade: (i % 2 ? 0 : 7) + (i > 5 ? 6 : 0),
      driftX: side === 'blue' ? -out : out,
      driftY: along,
      opacity,
    };
  });
}

export const facets: Facet[] = [...facetsFor('red'), ...facetsFor('blue')];
