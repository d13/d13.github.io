import { on } from '../../system/events';
import type { LandingPhase } from './brackets';

/** Keeps the landing header in the colors of whatever section is behind it. */
export function watchLandingHeader(): void {
  const header = document.getElementById('landing-header');
  if (!header) {
    return;
  }

  const surfaces = [
    ...document.querySelectorAll<HTMLElement>('.landing-hero, .work, .band, .scenic, .connect, .footer'),
  ];
  let phase: LandingPhase = document.querySelector('.landing[data-staged]') ? 'hero' : 'static';

  const update = () => {
    const middle = header.offsetHeight / 2;
    const behind = surfaces.findLast(surface => {
      if (
        phase === 'hero' ? !surface.matches('.landing-hero') : phase !== 'static' && surface.matches('.landing-hero')
      ) {
        return false;
      }
      const { top, bottom } = surface.getBoundingClientRect();
      return top <= middle && bottom > middle;
    });

    const style = behind && getComputedStyle(behind);
    const token = (name: string) => style?.getPropertyValue(name).trim() ?? '';
    const isFooter = behind?.matches('.footer');

    header.style.setProperty(
      '--header-background',
      isFooter ? (style?.backgroundColor ?? '') : token('--section-background'),
    );
    header.style.setProperty('--header-foreground', token('--section-foreground'));
    const band = (['red', 'blue'] as const).find(color => behind?.matches(`.work--${color}`));
    if (band) {
      header.dataset.mono = band;
    } else {
      delete header.dataset.mono;
    }

    const connectArriving = phase === 'connect' && !behind?.matches('.connect, .footer');
    header.toggleAttribute(
      'data-clear',
      phase === 'hero' || phase === 'opening' || phase === 'closing' || connectArriving,
    );
    header.toggleAttribute('data-away', phase === 'closing');
  };

  on(document, 'd-landing-phase', e => {
    phase = e.detail;
    update();
  });
  on(document, 'd-landing-theme', update);
  on(window, 'scroll', update, { passive: true });
  on(window, 'resize', update);
  new MutationObserver(update).observe(document.documentElement, { attributeFilter: ['data-scheme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', update);
  update();
}
