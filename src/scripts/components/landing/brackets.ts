import { css, html, LitElement, svg } from 'lit';
import { customElement } from 'lit/decorators.js';
import type { Disposable } from '../../system/disposable';
import { on, onReady } from '../../system/events';
import { clamp, easeInOutCubic, lerp, progress } from '../../system/math';
import { facets, innerCorner, innerCornerX, markHeight, markMiddle, markWidth, outlines, type Side } from './geometry';

export type LandingPhase = 'static' | 'hero' | 'opening' | 'work' | 'closing' | 'connect';

declare global {
  interface DocumentEventMap {
    'd-landing-phase': CustomEvent<LandingPhase>;
  }
}

interface Pose {
  /** Distance from centre to each bracket's inner corner. */
  blue: number;
  red: number;
  scale: number;
  centerX: number;
  centerY: number;
  /** 0 is the whole mark, 1 is fully pulled apart. */
  apart: number;
  overlap: number;
}

/** Scroll distances, in screens. */
const heroClosed = 0.84;
const workOpen = 1.65;

const introDelay = 250;
const introDuration = 1100;

const landedState = { landed: true };

function hasLanded(): boolean {
  return (history.state as { landed?: boolean } | null)?.landed === true;
}

@customElement('d-brackets')
export class Brackets extends LitElement {
  static override styles = css`
    :host {
      --mark-blue: var(--color-raw-mark-blue);
      --mark-red: var(--color-raw-mark-red);

      display: block;
    }

    svg {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }

    .line {
      fill: none;
      stroke: var(--color-graph-line);
      stroke-width: 1.3;
    }

    .blue {
      --side: var(--mark-blue);
    }

    .red {
      --side: var(--mark-red);
    }

    .facet {
      fill: color-mix(in srgb, var(--side), #000 var(--shade));
      stroke: color-mix(in srgb, var(--side), #000 var(--shade));
      stroke-width: 1;
    }

    .patch {
      opacity: 0.86;
      fill: var(--mark-red);
      stroke: var(--mark-red);
      stroke-width: 2.5;
    }
  `;

  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly nearness = facets.map(() => 0);
  private subscriptions: Disposable[] = [];
  private resizeObserver?: ResizeObserver;

  private landing!: HTMLElement;
  private stage!: HTMLElement;
  private hero!: HTMLElement;
  private content!: HTMLElement;
  private connect!: HTMLElement;
  private backdrop!: HTMLElement;

  private arms!: Record<Side, SVGGElement>;
  private joint!: SVGGElement;
  private facetElements: SVGPolygonElement[] = [];
  private lineElements: SVGGElement[] = [];

  private width = 0;
  private height = 0;
  private contentHeight = 0;
  private heroReach = 0;
  private dock = { scale: 1, x: 0, y: 0 };
  private pointer?: { x: number; y: number };
  private intro = 0;
  private introStart = 0;
  private frameRequest = 0;
  private phase?: LandingPhase;
  private arrivingAt?: HTMLElement;

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute('aria-hidden', 'true');
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.subscriptions.forEach(subscription => {
      subscription.dispose();
    });
    this.subscriptions = [];
    this.resizeObserver?.disconnect();
    cancelAnimationFrame(this.frameRequest);
    this.frameRequest = 0;
  }

  override render() {
    return html`<svg>${this.renderArm('red')}${this.renderArm('blue')}${this.renderJoint()}</svg>`;
  }

  private renderArm(side: Side) {
    const own = facets.filter(facet => facet.side === side);

    return svg`<g class=${side} data-arm=${side}>
      <g class="line" data-line>
        <path d=${outlines[side]}></path>
        ${own.map(facet => svg`<polygon points=${facet.points}></polygon>`)}
      </g>
      ${own.map(facet => svg`<polygon class="facet" points=${facet.points} style=${`--shade: ${String(facet.shade)}%`}></polygon>`)}
    </g>`;
  }

  private renderJoint() {
    return svg`<g data-joint>
      <linearGradient id="fold" x1="149.8" y1="524.4" x2="599.3" y2="973.8" gradientUnits="userSpaceOnUse">
        <stop stop-opacity="0.48"></stop>
        <stop offset="0.03" stop-opacity="0.4"></stop>
        <stop offset="0.22" stop-opacity="0.25"></stop>
        <stop offset="0.51" stop-opacity="0"></stop>
      </linearGradient>
      <path d="M74.9 599.333L224.7 449.5L674.1 899H374.5Z" fill="url(#fold)"></path>
      <path class="patch" d="M187.749 712.208L337.549 562.374L487.349 712.208L337.549 862.041Z"></path>
    </g>`;
  }

  override firstUpdated(): void {
    const landing = this.closest<HTMLElement>('.landing');
    if (!landing) {
      return;
    }

    const part = (name: string) => landing.querySelector(`[data-landing-${name}]`) as HTMLElement;
    this.landing = landing;
    this.stage = part('stage');
    this.hero = part('hero');
    this.content = part('content');
    this.connect = part('connect');
    this.backdrop = part('backdrop');

    const arm = (side: Side) => this.renderRoot.querySelector(`[data-arm=${side}]`) as SVGGElement;
    this.arms = { blue: arm('blue'), red: arm('red') };
    this.joint = this.renderRoot.querySelector('[data-joint]') as SVGGElement;
    this.facetElements = [...this.renderRoot.querySelectorAll<SVGPolygonElement>('.facet')];
    this.lineElements = [...this.renderRoot.querySelectorAll<SVGGElement>('[data-line]')];

    this.subscriptions = [
      on(window, 'scroll', this.requestFrame, { passive: true }),
      on(window, 'resize', this.reset),
      on(document, 'click', this.onClick),
      on(window, 'hashchange', this.onHashChange),
      on(this.content, 'focusin', this.onFocusIn),
      on(window, 'pointermove', this.onPointerMove, { passive: true }),
      on(document.documentElement, 'pointerleave', this.onPointerLeave),
    ];

    this.reducedMotion.addEventListener('change', this.reset);
    this.subscriptions.push({
      dispose: () => {
        this.reducedMotion.removeEventListener('change', this.reset);
      },
    });

    this.reset();
    this.resizeObserver = new ResizeObserver(() => {
      if (this.content.offsetHeight !== this.contentHeight) {
        this.reset();
      }
    });
    this.resizeObserver.observe(this.content);
    this.arriveAtHash();
    void document.fonts.ready.then(this.reset);
  }

  /** Staging and late upgrades move the sections, so a link straight to one has to keep landing until they settle. */
  private arriveAtHash(): void {
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const target = document.getElementById(location.hash.slice(1));
    if (navigation.type !== 'navigate' || !target || !this.landing.contains(target)) {
      return;
    }

    history.replaceState(landedState, '');
    this.arrivingAt = target;
    this.holdArrival();

    const release = () => {
      this.arrivingAt = undefined;
    };
    this.subscriptions.push(
      // KEEP: the browser's own smooth scroll to the hash can still move the page after our instant one.
      on(window, 'scroll', this.holdArrival, { passive: true }),
      on(window, 'wheel', release, { passive: true }),
      on(window, 'touchstart', release, { passive: true }),
      on(window, 'pointerdown', release),
      on(window, 'keydown', release),
    );
    onReady(window, () => {
      setTimeout(release, 1000);
    });
  }

  private readonly holdArrival = (): void => {
    if (this.staged && this.arrivingAt) {
      window.scrollTo({ top: this.scrollPositionOf(this.arrivingAt), behavior: 'instant' });
    }
  };

  private get staged(): boolean {
    return this.landing.hasAttribute('data-staged');
  }

  private readonly reset = (): void => {
    if (!this.isConnected) {
      return;
    }

    const shouldStage = !this.reducedMotion.matches && !this.landing.hasAttribute('data-plain');
    if (shouldStage !== this.staged) {
      this.setStaged(shouldStage);
    }

    this.measure();
    this.holdArrival();
    this.requestFrame();
  };

  private setStaged(staged: boolean): void {
    const anchor = [...this.content.children, this.connect]
      .reverse()
      .find(element => element.getBoundingClientRect().top <= 1);
    const offset = anchor?.getBoundingClientRect().top ?? 0;

    this.landing.toggleAttribute('data-staged', staged);
    if (!staged) {
      this.content.style.clipPath = '';
      this.hero.style.clipPath = '';
      this.style.visibility = '';
    }

    this.measure();
    if (anchor) {
      window.scrollTo({ top: this.scrollPositionOf(anchor) - offset, behavior: 'instant' });
    }
  }

  private measure(): void {
    this.width = this.stage.clientWidth;
    this.height = this.stage.clientHeight;
    this.contentHeight = this.content.offsetHeight;
    this.landing.style.setProperty('--landing-content-height', `${String(this.contentHeight)}px`);

    this.measureHero();
    this.measureDock();
  }

  /** The brackets sit exactly as far apart as the words need. */
  private measureHero(): void {
    const stageTop = this.stage.getBoundingClientRect().top;
    const middle = this.height * 0.52;
    let reach = 0;

    for (const element of this.hero.children) {
      const range = document.createRange();
      range.selectNodeContents(element);
      for (const line of range.getClientRects()) {
        if (line.width <= 2) {
          continue;
        }
        const above = Math.abs(line.top - stageTop - middle);
        const below = Math.abs(line.bottom - stageTop - middle);
        reach = Math.max(reach, line.width / 2 + Math.max(above, below) - line.height * 0.12);
      }
    }

    this.heroReach = reach + Math.min(26, this.width * 0.03);
  }

  /** Where the finished mark parks: beside the contact copy, or above it on a narrow screen. */
  private measureDock(): void {
    const halfHeight = Math.min(this.height, this.width * 1.35) * 0.26;
    const fullWidth = (halfHeight * 2 * markWidth) / markHeight;

    if (this.width > 800) {
      const scale = Math.min(0.95, (0.29 * this.width) / fullWidth);
      this.dock = { scale, x: Math.max(16, this.width * 0.055) + (fullWidth * scale) / 2, y: this.height * 0.5 };
      this.landing.style.removeProperty('--landing-dock');
    } else {
      const scale = 0.46;
      this.dock = { scale, x: 16 + (fullWidth * scale) / 2, y: 84 + halfHeight * scale };
      this.landing.style.setProperty('--landing-dock', `${String(84 + 2 * halfHeight * scale + 28)}px`);
    }
  }

  private scrollPositionOf(target: Element): number {
    const top = target.getBoundingClientRect().top;
    if (this.staged && this.content.contains(target)) {
      return workOpen * this.height + top - this.content.getBoundingClientRect().top;
    }
    return top + window.scrollY;
  }

  private readonly onClick = (e: MouseEvent): void => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (!this.staged || !target || !this.landing.contains(target)) {
      return;
    }

    e.preventDefault();
    history.pushState(landedState, '', link.hash);
    window.scrollTo({ top: this.scrollPositionOf(target), behavior: 'smooth' });
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  };

  /** The browser jumps to where a pinned section happens to be, so jump again unless this is a trip back or forward. */
  private readonly onHashChange = (): void => {
    const target = document.getElementById(location.hash.slice(1));
    if (!this.staged || !target || !this.landing.contains(target) || hasLanded()) {
      return;
    }

    history.replaceState(landedState, '');
    window.scrollTo({ top: this.scrollPositionOf(target), behavior: 'smooth' });
  };

  /** Focus can reach the work while the brackets still cover it, so open them first. */
  private readonly onFocusIn = (e: FocusEvent): void => {
    const target = e.target as HTMLElement;
    if (!this.staged || this.phase === 'work' || target.tabIndex < 0) {
      return;
    }

    const position = this.scrollPositionOf(target) - this.height / 2;
    const first = workOpen * this.height;
    const last = first + this.contentHeight - this.height;
    window.scrollTo({ top: clamp(position, first, last), behavior: 'instant' });
  };

  private readonly onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') {
      return;
    }
    this.pointer = { x: e.clientX, y: e.clientY };
    if (this.phase === 'hero') {
      this.requestFrame();
    }
  };

  private readonly onPointerLeave = (): void => {
    this.pointer = undefined;
    this.requestFrame();
  };

  private readonly requestFrame = (): void => {
    this.frameRequest ||= requestAnimationFrame(this.frame);
  };

  private readonly frame = (now: number): void => {
    this.frameRequest = 0;
    if (this.staged) {
      this.frameStaged(now);
    } else {
      this.frameStatic();
    }
  };

  private get heroScale(): number {
    return Math.min(this.height * 0.46, this.heroReach - 12) / markMiddle;
  }

  private frameStatic(): void {
    this.pointer = undefined;
    this.place({
      blue: this.heroReach,
      red: this.heroReach,
      scale: this.heroScale,
      centerX: this.width / 2,
      centerY: this.height * 0.52,
      apart: 1,
      overlap: 0,
    });
    this.setPhase('static');
  }

  private frameStaged(now: number): void {
    const { width, height, dock } = this;
    const scrolled = Math.max(0, window.scrollY) / height;
    const pastWork = scrolled - workOpen - (this.contentHeight - height) / height;
    const connectTop = this.connect.getBoundingClientRect().top;

    this.introStart ||= now;
    this.intro =
      scrolled > 0.05 ? 1 : Math.max(this.intro, clamp((now - this.introStart - introDelay) / introDuration));

    const inHero = scrolled < heroClosed;
    const closing = pastWork > 0;
    const docked = easeInOutCubic(progress(1 - connectTop / height, 0, 0.55));
    const restScale = ((Math.min(height, width * 1.35) * 0.52) / markHeight) * lerp(1, dock.scale, docked);

    let openBlue: number;
    let openRed: number;
    let apart: number;
    let reach = width / 2 + height * 0.56;
    let openScale = (height * 0.62) / markMiddle;
    let centerY = height * 0.52;

    if (inHero) {
      openBlue = openRed = (1 - easeInOutCubic(progress(scrolled, 0.06, 0.8))) * easeInOutCubic(this.intro);
      apart = openBlue;
      reach = this.heroReach;
      openScale = this.heroScale;
    } else if (!closing) {
      openBlue = openRed = easeInOutCubic(progress(scrolled, 0.86, 1.62));
      apart = Math.sin(Math.PI * openBlue) * 0.45;
    } else {
      openBlue = 1 - easeInOutCubic(progress(pastWork, 0, 0.7));
      openRed = 1 - easeInOutCubic(progress(pastWork, 0.2, 0.9));
      apart = Math.sin(Math.PI * openRed) * 0.45;
      const settle = easeInOutCubic(progress(pastWork, 0, 0.9));
      centerY = lerp(lerp(height * 0.52, height * 0.5, settle), dock.y, docked) + Math.min(0, connectTop);
    }

    const least = Math.min(openBlue, openRed);
    const most = Math.max(openBlue, openRed);
    const scale = lerp(restScale, openScale, least);
    const blue = lerp(innerCorner.blue * scale, reach, openBlue);
    const red = lerp(innerCorner.red * scale, reach, openRed);
    const fullyOpen = !inHero && least > 0.999;
    const covered = most < 0.02;

    this.style.visibility = fullyOpen ? 'hidden' : '';
    const settling = this.place({
      blue,
      red,
      scale,
      centerX: lerp(width / 2, dock.x, docked),
      centerY,
      apart,
      overlap: 1 - progress(most, 0, 0.03),
    });

    const edgeBlue = blue - innerCorner.blue * scale * (1 - progress(openBlue, 0.02, 0.16));
    const edgeRed = red - innerCorner.red * scale * (1 - progress(openRed, 0.02, 0.16));

    // KEEP: visibility would also take the page's only h1 away from screen readers.
    this.hero.style.clipPath = inHero && !covered ? this.diamond(edgeBlue, edgeRed, centerY) : 'inset(50%)';

    if (inHero || covered) {
      this.content.style.clipPath = 'inset(100% 0 0)';
    } else if (fullyOpen) {
      this.content.style.clipPath = '';
    } else {
      const contentTop = this.content.getBoundingClientRect().top;
      this.content.style.clipPath = this.diamond(edgeBlue, edgeRed, centerY - contentTop);
    }

    this.backdrop.toggleAttribute('data-finale', closing && connectTop > height * 0.75);

    if (inHero || (!closing && least <= 0.72)) {
      this.setPhase('hero');
    } else if (!closing) {
      this.setPhase(fullyOpen ? 'work' : 'opening');
    } else if (pastWork < 0.04) {
      this.setPhase('work');
    } else {
      this.setPhase(connectTop < height * 0.6 ? 'connect' : 'closing');
    }

    if (settling || this.intro < 1) {
      this.requestFrame();
    }
  }

  private diamond(blue: number, red: number, centerY: number): string {
    const center = this.width / 2;
    const half = (blue + red) / 2;
    const peak = center + (red - blue) / 2;
    const points = [
      [center - blue, centerY],
      [peak, centerY - half],
      [center + red, centerY],
      [peak, centerY + half],
    ];
    return `polygon(${points.map(([x, y]) => `${x.toFixed(2)}px ${y.toFixed(2)}px`).join(',')})`;
  }

  private place(pose: Pose): boolean {
    const { scale, centerX, apart } = pose;
    const top = pose.centerY - markMiddle * scale;
    const left = {
      blue: centerX - pose.blue - innerCornerX.blue * scale,
      red: centerX + pose.red - innerCornerX.red * scale,
    };
    const transform = (x: number) => `translate(${x.toFixed(2)} ${top.toFixed(2)}) scale(${scale.toFixed(5)})`;

    this.arms.blue.setAttribute('transform', transform(left.blue));
    this.arms.red.setAttribute('transform', transform(left.red));
    this.joint.setAttribute('transform', transform(centerX - (markWidth / 2) * scale));
    this.joint.setAttribute('opacity', pose.overlap.toFixed(3));

    let settling = false;
    facets.forEach((facet, i) => {
      let target = 0;
      if (this.pointer && apart > 0.5) {
        const x = left[facet.side] + facet.center[0] * scale;
        const y = top + facet.center[1] * scale;
        target = clamp(1.25 - Math.hypot(x - this.pointer.x, y - this.pointer.y) / (this.width * 0.17));
      }

      const near = this.nearness[i] + (target - this.nearness[i]) * 0.14;
      this.nearness[i] = near;
      settling ||= Math.abs(target - near) > 0.004;

      const amount = apart * (1 - near);
      const element = this.facetElements[i];
      element.setAttribute(
        'transform',
        `translate(${(facet.driftX * amount).toFixed(2)} ${(facet.driftY * amount).toFixed(2)})`,
      );
      element.setAttribute('opacity', lerp(1, facet.opacity, amount).toFixed(3));
    });

    for (const line of this.lineElements) {
      line.setAttribute('opacity', (apart * 0.5).toFixed(3));
    }

    return settling;
  }

  private setPhase(phase: LandingPhase): void {
    if (phase === this.phase) {
      return;
    }
    this.phase = phase;
    document.dispatchEvent(new CustomEvent<LandingPhase>('d-landing-phase', { detail: phase }));
  }
}
