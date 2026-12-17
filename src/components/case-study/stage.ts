import type { Card, Region, ShotRef, View } from '../../data/gitlens-case-study/content';

export interface StageView {
  shot: ShotRef;
  index: number;
  hidden: boolean;
  transform: string;
  maxScale: number;
}

export interface StagePlan {
  views: StageView[];
  css: string;
}

interface Camera {
  scale: number;
  transform: string;
}

const padding = 1.08;
const minZoom = 1.2;
const maxZoom = 3;
const range = 'cover 35% cover 50%';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const pct = (value: number) => `${(value * 100).toFixed(3)}%`;
const regionKey = (region?: Region) => region?.join(',') ?? 'full';

function camera(region?: Region): Camera {
  if (!region) return { scale: 1, transform: 'none' };

  const [x0, y0, x1, y1] = region;
  const scale = clamp(1 / (Math.max(x1 - x0, y1 - y0) * padding), minZoom, maxZoom);
  const tx = clamp(0.5 - ((x0 + x1) / 2) * scale, 1 - scale, 0);
  const ty = clamp(0.5 - ((y0 + y1) / 2) * scale, 1 - scale, 0);
  return { scale, transform: `translate(${pct(tx)}, ${pct(ty)}) scale(${scale.toFixed(4)})` };
}

const motion = (rules: string) =>
  `@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) and (width >= 900px) { ${rules} } }`;

/**
 * Plans a beat's pinned capture: one view per distinct capture, crossfaded as cards
 * cross the reading line, with each view's camera panning and zooming to the region
 * its card names.
 */
export function planStage(beatId: string, base: ShotRef, cards: Card[]): StagePlan {
  const sequence: View[] = [{ shot: base }];
  for (const card of cards) sequence.push(card.view ?? sequence[sequence.length - 1]);

  const shots = [...new Map(sequence.map(v => [v.shot.src, v.shot])).values()];
  const keyframes: string[] = [];
  const rules: string[] = [];

  const views = shots.map((shot, index): StageView => {
    const isOn = (v: View) => v.shot.src === shot.src;
    const first = sequence.find(isOn) ?? { shot };
    let current = camera(first.region);
    let currentKey = regionKey(first.region);
    let maxScale = current.scale;

    const fades: string[] = [];
    const moves: string[] = [];

    for (let k = 0; k < cards.length; k++) {
      const from = sequence[k];
      const to = sequence[k + 1];

      if (isOn(from) !== isOn(to)) {
        const name = `cs-${beatId}-v${String(index)}-o${String(k)}`;
        keyframes.push(
          `@keyframes ${name} { from { opacity: ${isOn(from) ? '1' : '0'}; } to { opacity: ${isOn(to) ? '1' : '0'}; } }`,
        );
        fades.push(`${name}|--cs-c${String(k)}`);
      }

      if (isOn(to) && regionKey(to.region) !== currentKey) {
        const next = camera(to.region);
        const start = isOn(from) ? current.transform : next.transform;
        const name = `cs-${beatId}-v${String(index)}-t${String(k)}`;
        keyframes.push(`@keyframes ${name} { from { transform: ${start}; } to { transform: ${next.transform}; } }`);
        moves.push(`${name}|--cs-c${String(k)}`);
        current = next;
        currentKey = regionKey(to.region);
        maxScale = Math.max(maxScale, next.scale);
      }
    }

    const selector = `#${beatId} [data-cs-view="${String(index)}"]`;
    const declare = (list: string[]) => {
      const parts = list.map(entry => entry.split('|'));
      return [
        `animation: ${parts.map(([name]) => `${name} linear forwards`).join(', ')};`,
        `animation-range: ${parts.map(() => range).join(', ')};`,
        `animation-timeline: ${parts.map(([, timeline]) => timeline).join(', ')};`,
      ].join(' ');
    };
    if (fades.length) rules.push(`${selector} { ${declare(fades)} }`);
    if (moves.length) rules.push(`${selector} .cs-stage__camera { ${declare(moves)} }`);

    return { shot, index, hidden: !isOn(sequence[0]), transform: camera(first.region).transform, maxScale };
  });

  return { views, css: rules.length ? motion([...keyframes, ...rules].join('\n')) : '' };
}
