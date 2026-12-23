import { html, LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Disposable } from '../../system/disposable';
import { on } from '../../system/events';
import { wipeIn } from './wipe';

declare global {
  interface DocumentEventMap {
    'd-landing-theme': CustomEvent<string>;
  }
}

const hoverDelay = 140;

/**
 * Previews a theme on hover and keeps it on click, recoloring the section around its slotted buttons.
 */
@customElement('d-theme-picker')
export class ThemePicker extends LitElement {
  /** Id of the element holding one picture per theme. */
  @property() pictures = '';

  private readonly canHover = matchMedia('(hover: hover)');
  private subscriptions: Disposable[] = [];
  private options: HTMLElement[] = [];
  private images: HTMLImageElement[] = [];
  private section?: HTMLElement;
  private picked = '';
  private shown = '';
  private hoverTimer = 0;
  private wipes = 0;

  override firstUpdated(): void {
    this.options = [...this.querySelectorAll<HTMLElement>('[data-theme-id]')];
    this.images = [
      ...(document.getElementById(this.pictures)?.querySelectorAll<HTMLImageElement>('[data-theme-id]') ?? []),
    ];
    this.section = this.closest<HTMLElement>('.work') ?? undefined;
    this.picked = this.options.find(option => option.hasAttribute('data-shown'))?.dataset.themeId ?? '';
    this.shown = this.picked;

    this.subscriptions = [
      on(this, 'pointerover', this.onPointerOver),
      on(this, 'pointerleave', this.onPointerLeave),
      on(this, 'pointerenter', this.preload),
      on(this, 'focusin', this.preload),
      on(this, 'click', this.onClick),
      on(document, 'd-landing-phase', e => {
        if (e.detail === 'opening' || e.detail === 'work') {
          this.preload();
        }
      }),
    ];
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.hoverTimer);
    this.subscriptions.forEach(subscription => {
      subscription.dispose();
    });
    this.subscriptions = [];
  }

  private readonly preload = (): void => {
    for (const image of this.images) {
      image.loading = 'eager';
    }
  };

  private optionFor(e: Event): HTMLElement | undefined {
    return this.options.find(option => option.contains(e.target as Node));
  }

  private showSoon(id: string): void {
    clearTimeout(this.hoverTimer);
    this.hoverTimer = window.setTimeout(() => {
      this.show(id);
    }, hoverDelay);
  }

  private readonly onPointerOver = (e: PointerEvent): void => {
    if (e.pointerType === 'touch' || !this.canHover.matches) {
      return;
    }
    const id = this.optionFor(e)?.dataset.themeId;
    if (id) {
      this.showSoon(id);
    } else {
      clearTimeout(this.hoverTimer);
    }
  };

  private readonly onPointerLeave = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch') {
      this.showSoon(this.picked);
    }
  };

  private readonly onClick = (e: MouseEvent): void => {
    const id = this.optionFor(e)?.dataset.themeId;
    if (!id) {
      return;
    }
    clearTimeout(this.hoverTimer);
    this.picked = id;
    for (const option of this.options) {
      option.setAttribute('aria-pressed', String(option.dataset.themeId === id));
    }
    this.show(id);
  };

  private show(id: string): void {
    const option = this.options.find(candidate => candidate.dataset.themeId === id);
    if (id === this.shown || !option) {
      return;
    }
    this.shown = id;

    for (const candidate of this.options) {
      candidate.toggleAttribute('data-shown', candidate === option);
    }
    this.section?.style.setProperty('--section-background', option.dataset.background ?? '');
    this.section?.style.setProperty('--section-foreground', option.dataset.foreground ?? '');
    document.dispatchEvent(new CustomEvent('d-landing-theme', { detail: id }));
    void this.showPicture(id);
  }

  private async showPicture(id: string): Promise<void> {
    const wipe = ++this.wipes;
    const image = this.images.find(candidate => candidate.dataset.themeId === id);
    if (!image) {
      return;
    }

    image.loading = 'eager';
    await image.decode().catch(() => undefined);
    if (wipe !== this.wipes) {
      return;
    }

    image.style.zIndex = String(wipe);
    image.toggleAttribute('data-shown', true);
    await wipeIn(image);
    if (wipe !== this.wipes) {
      return;
    }

    for (const other of this.images) {
      other.style.zIndex = '';
      other.toggleAttribute('data-shown', other === image);
    }
  }

  override render() {
    return html`<slot></slot>`;
  }
}
