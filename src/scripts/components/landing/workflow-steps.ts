import { css, html, LitElement, svg } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { Disposable } from '../../system/disposable';
import { on } from '../../system/events';
import { easeOutCubic, lerp } from '../../system/math';
import { wipeIn } from './wipe';

type GraphPoint = readonly [along: number, lane: number];

const lanes = [0, 1, 1, 2, 0];
const strokes = ['trunk', 'branch', 'branch', 'agent', 'trunk'];
const glideDuration = 420;
const phoneStep = 0;

/**
 * Draws the workflow as a commit graph beside (or, on phones, above) its slotted list of steps.
 */
@customElement('d-workflow-steps')
export class WorkflowSteps extends LitElement {
  static override styles = css`
    svg {
      position: absolute;
      inset: 0;
      inline-size: 100%;
      block-size: 100%;
      overflow: visible;
      pointer-events: none;
    }

    path {
      fill: none;
      stroke: var(--stroke);
      stroke-width: var(--workflow-line);
    }

    .trunk {
      --stroke: var(--color-graph-trunk);
    }

    .branch {
      --stroke: var(--color-graph-branch);
    }

    .agent {
      --stroke: var(--color-graph-agent);
    }

    .node {
      fill: color-mix(in srgb, var(--stroke) var(--filled), var(--section-background));
    }

    .hint {
      opacity: 0;
      fill: var(--stroke);
      stroke: none;
    }

    .hinted .hint {
      opacity: 1;
    }

    @media (prefers-reduced-motion: no-preference) {
      .step {
        transform-origin: center;
        transform-box: fill-box;
        transition: scale var(--motion-duration-2) var(--motion-ease-out);
      }

      .hint {
        transition: opacity var(--motion-duration-2) var(--motion-ease-out);
      }

      .hinted {
        scale: 1.2;
      }
    }
  `;

  /** Id of the element whose children are the steps' pictures. */
  @property() pictures = '';

  /** Id of the element that repeats the current step's sentence on phones. */
  @property() caption = '';

  @state() private along: number[] = [];
  @state() private openness: number[] = [];
  @state() private hovered?: number;
  @state() private focused?: number;

  private readonly phone = matchMedia('(width <= 800px)');
  private readonly reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  private subscriptions: Disposable[] = [];
  private resizeObserver?: ResizeObserver;
  private nearbyObserver?: IntersectionObserver;
  private steps: HTMLElement[] = [];
  private buttons: HTMLElement[] = [];
  private labels: HTMLElement[] = [];
  private panels: HTMLElement[] = [];
  private gallery?: HTMLElement;
  private current = 0;
  private shown = 0;
  private pictureRequest = 0;
  private glideRequest = 0;
  private slidingTo?: number;
  private slideTimer = 0;

  override firstUpdated(): void {
    this.steps = [...this.querySelectorAll<HTMLElement>('.workflow__step')];
    this.buttons = this.steps.map(step => step.querySelector('.workflow__button') as HTMLElement);
    this.labels = this.steps.map(step => step.querySelector('.workflow__label') as HTMLElement);
    this.gallery = document.getElementById(this.pictures) ?? undefined;
    // KEEP: set here, not in the HTML. Without this script the strip is only scrollable by focusing it.
    this.gallery?.setAttribute('tabindex', '-1');
    this.panels = [...(this.gallery?.children ?? [])] as HTMLElement[];
    this.openness = this.steps.map(() => 0);

    const initial = this.steps.findIndex(step => step.hasAttribute('data-current'));
    this.select(this.phone.matches ? phoneStep : Math.max(0, initial), false);

    this.subscriptions = this.buttons.flatMap((button, i) => [
      on(button, 'click', () => {
        this.select(i, true);
        this.slideTo(i, this.reducedMotion.matches ? 'instant' : 'smooth');
      }),
      on(button, 'pointerenter', e => {
        this.hovered = e.pointerType === 'touch' ? undefined : i;
      }),
      on(button, 'pointerleave', () => {
        this.hovered = undefined;
      }),
      on(button, 'focus', () => {
        this.focused = button.matches(':focus-visible') ? i : undefined;
      }),
      on(button, 'blur', () => {
        this.focused = undefined;
      }),
    ]);
    this.subscriptions.push(on(this, 'pointerenter', this.preload), on(this, 'focusin', this.preload));
    this.nearbyObserver = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          this.preload();
        }
      },
      { rootMargin: '100%' },
    );
    this.nearbyObserver.observe(this);
    if (this.gallery) {
      this.subscriptions.push(on(this.gallery, 'scroll', this.onSwipe, { passive: true }));
    }
    this.phone.addEventListener('change', this.onLayoutChange);
    this.resizeObserver = new ResizeObserver(this.settle);
    this.resizeObserver.observe(this);
    void document.fonts.ready.then(this.settle);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.subscriptions.forEach(subscription => {
      subscription.dispose();
    });
    this.subscriptions = [];
    this.phone.removeEventListener('change', this.onLayoutChange);
    this.resizeObserver?.disconnect();
    this.nearbyObserver?.disconnect();
    cancelAnimationFrame(this.glideRequest);
    clearTimeout(this.slideTimer);
  }

  private readonly preload = (): void => {
    this.nearbyObserver?.disconnect();
    for (const panel of this.panels) {
      const image = panel.querySelector('img');
      if (image) {
        image.loading = 'eager';
      }
    }
  };

  private readonly onLayoutChange = (): void => {
    this.settle();
    this.slideTo(this.current, 'instant');
  };

  private readonly settle = (): void => {
    if (this.glideRequest) {
      return;
    }
    this.along = this.measure();
    this.openness = this.steps.map((_, i) => (i === this.current ? 1 : 0));
  };

  /** Where each node sits along the trunk once everything has come to rest. */
  private measure(): number[] {
    const origin = this.getBoundingClientRect();
    return this.buttons.map((button, i) => {
      if (this.phone.matches) {
        return this.steps[i].getBoundingClientRect().left - origin.left + 12;
      }
      const rect = button.getBoundingClientRect();
      return rect.top - origin.top + rect.height / 2;
    });
  }

  private select(index: number, animate: boolean): void {
    const labelHeights = this.labels.map(label => label.getBoundingClientRect().height);
    const from = { along: this.along, openness: this.openness };

    this.current = index;
    cancelAnimationFrame(this.glideRequest);
    this.glideRequest = 0;
    this.release();

    this.steps.forEach((step, i) => {
      step.toggleAttribute('data-current', i === index);
      this.buttons[i].setAttribute('aria-pressed', String(i === index));
    });
    void this.showPicture(index, animate);

    const live = document.getElementById(this.caption);
    if (live) {
      const caption = this.steps[index].querySelector('.workflow__caption');
      live.textContent = (caption?.textContent ?? '').trim();
    }

    if (!animate || this.reducedMotion.matches) {
      this.settle();
      return;
    }

    const to = this.measure();
    const scales = this.labels.map((label, i) => labelHeights[i] / label.getBoundingClientRect().height);
    const start = performance.now();
    const caption = this.steps[index].querySelector<HTMLElement>('.workflow__caption');

    const glide = (now: number) => {
      const elapsed = Math.min(1, Math.max(0, now - start) / glideDuration);
      const amount = easeOutCubic(elapsed);

      this.along = to.map((end, i) => lerp(from.along[i], end, amount));
      this.openness = to.map((_, i) => lerp(from.openness[i], i === index ? 1 : 0, amount));
      if (!this.phone.matches) {
        this.steps.forEach((step, i) => {
          step.style.translate = `0 ${(this.along[i] - to[i]).toFixed(2)}px`;
          this.labels[i].style.scale = lerp(scales[i], 1, amount).toFixed(4);
        });
        if (caption) {
          caption.style.opacity = Math.max(0, elapsed * 1.4 - 0.4).toFixed(3);
        }
      }

      if (elapsed < 1) {
        this.glideRequest = requestAnimationFrame(glide);
      } else {
        this.glideRequest = 0;
        this.release();
        this.settle();
      }
    };
    glide(start);
  }

  private release(): void {
    this.steps.forEach((step, i) => {
      step.style.translate = '';
      this.labels[i].style.scale = '';
      step.querySelector<HTMLElement>('.workflow__caption')?.style.removeProperty('opacity');
    });
  }

  private async showPicture(index: number, animate: boolean): Promise<void> {
    const request = ++this.pictureRequest;
    const image = this.panels[index].querySelector('img');
    if (animate && !this.phone.matches && image) {
      image.loading = 'eager';
      await image.decode().catch(() => undefined);
      if (request !== this.pictureRequest) {
        return;
      }
    }

    const previous = this.shown;
    const wipes = animate && !this.phone.matches && previous !== index;
    this.shown = index;
    this.panels.forEach((panel, i) => {
      panel.toggleAttribute('data-current', i === index);
      panel.toggleAttribute('data-leaving', wipes && i === previous);
    });
    if (!wipes) {
      return;
    }

    await wipeIn(this.panels[index]);
    if (request === this.pictureRequest) {
      this.panels[previous].removeAttribute('data-leaving');
    }
  }

  private slideTo(index: number, behavior: ScrollBehavior): void {
    if (!this.phone.matches || !this.gallery) {
      return;
    }
    this.slidingTo = index;
    this.gallery.scrollTo({ left: this.panels[index].offsetLeft - this.panels[0].offsetLeft, behavior });
  }

  private readonly onSwipe = (): void => {
    clearTimeout(this.slideTimer);
    this.slideTimer = window.setTimeout(() => {
      this.slidingTo = undefined;
    }, 140);
    if (this.slidingTo !== undefined || !this.phone.matches || !this.gallery) {
      return;
    }

    const { scrollLeft, scrollWidth, clientWidth } = this.gallery;
    const atEnd = scrollLeft >= scrollWidth - clientWidth - 4;
    const stride = this.panels[1].offsetLeft - this.panels[0].offsetLeft;
    const index = atEnd ? this.panels.length - 1 : Math.round(scrollLeft / stride);
    if (index !== this.current) {
      this.select(index, true);
    }
  };

  override render() {
    return html`<slot></slot>${this.along.length === lanes.length ? this.renderGraph() : ''}`;
  }

  private renderGraph() {
    const { along } = this;
    const vertical = !this.phone.matches;
    const step = vertical ? 19 : 15;
    const inset = vertical ? 0 : 12;
    const gap = vertical ? 8 : 4;
    const place = ([u, lane]: GraphPoint) => (vertical ? [15 + lane * step, u] : [u, 39 - lane * step]);
    const line = (stroke: string, points: GraphPoint[]) =>
      svg`<path class=${stroke} d=${`M${points.map(point => place(point).join(' ')).join('L')}`}></path>`;

    const [setUp, start, , agents, land] = along;

    return html`<svg aria-hidden="true">
      ${line('agent', [
        [agents - step - inset, 1],
        [agents - inset, 2],
        [Math.max(agents, land - 2 * step - gap - inset), 2],
        [Math.max(agents + step, land - step - gap - inset), 1],
      ])}
      ${line('branch', [
        [start - step - inset, 0],
        [start - inset, 1],
        [land - step - inset, 1],
        [land - inset, 0],
      ])}
      ${line('trunk', [
        [setUp, 0],
        [land, 0],
      ])}
      ${along.map((u, i) => this.renderNode(i, place([u, lanes[i]]), vertical ? 9 : 7.5))}
    </svg>`;
  }

  private renderNode(index: number, [x, y]: number[], size: number) {
    const open = this.openness[index];
    const hinted = index !== this.current && (index === this.hovered || index === this.focused);
    const diamond = (r: number) => {
      const corners = [
        [x, y - r],
        [x + r, y],
        [x, y + r],
        [x - r, y],
      ];
      return `M${corners.map(corner => corner.join(' ')).join('L')}Z`;
    };
    return svg`<g class=${`step ${strokes[index]}${hinted ? ' hinted' : ''}`}>
      <path
        class="node"
        style=${`--filled: ${String(Math.round(open * 100))}%`}
        d=${diamond(size + 2.5 * open)}
      ></path>
      <path class="hint" d=${diamond(size * 0.36)}></path>
    </g>`;
  }
}
