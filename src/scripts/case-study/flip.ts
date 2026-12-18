import { css, html, LitElement, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('cs-flip')
export class CsFlip extends LitElement {
  static override styles = css`
    :host {
      display: block;
      container: cs-flip / inline-size;
    }

    .bar {
      display: flex;
      justify-content: var(--cs-flip-align, start);
      margin-bottom: var(--gl-space-12);
    }

    .toggle {
      box-sizing: border-box;
      display: inline-flex;
      flex: none;
      width: max-content;
      max-width: var(--cs-flip-max, 100%);
      margin-inline-end: auto;
      container-type: scroll-state;
      overflow: auto hidden;
      overscroll-behavior-inline: contain;
      scrollbar-width: none;
      background: var(--gl-color-surface-base);
      border: 1px solid var(--gl-color-border-raised);
      border-radius: var(--gl-radius-sm);
    }

    button {
      min-height: 2rem;
      padding: 0 0.875rem;
      font: inherit;
      font-family: var(--vscode-editor-font-family);
      font-size: var(--gl-font-md);
      color: var(--vscode-foreground);
      white-space: nowrap;
      cursor: pointer;
      background: transparent;
      border: 0;
    }

    button[aria-pressed='true'] {
      color: var(--gl-color-action-primary-fg);
      outline: 1px dotted var(--vscode-contrastActiveBorder);
      outline-offset: -3px;
      background: var(--gl-color-action-primary-bg);
    }

    button:hover:not([aria-pressed='true'], :focus-visible) {
      outline: 1px dashed var(--gl-color-action-quiet-outline-hover);
      outline-offset: -3px;
    }

    button[aria-pressed]:focus-visible {
      outline: 1px solid var(--gl-color-border-focus);
      outline-offset: -3px;
    }

    .fade {
      position: sticky;
      flex: none;
      width: 0;
      pointer-events: none;
    }

    .fade::before {
      position: absolute;
      inset-block: 0;
      width: 2rem;
      content: '';
      opacity: 0;
      transition: opacity var(--gl-duration-fast);
    }

    .fade--start {
      left: 0;
      order: -1;
    }

    .fade--start::before {
      left: 0;
      background: linear-gradient(to right, var(--gl-color-surface-base), transparent);
    }

    .fade--end {
      right: 0;
    }

    .fade--end::before {
      right: 0;
      background: linear-gradient(to left, var(--gl-color-surface-base), transparent);
    }

    @container scroll-state(scrollable: inline-start) {
      .fade--start::before {
        opacity: 1;
      }
    }

    @container scroll-state(scrollable: inline-end) {
      .fade--end::before {
        opacity: 1;
      }
    }

    @container cs-flip (width < 640px) {
      .detail {
        display: none;
      }
    }
  `;

  @property() label = '';
  @state() private index = 0;
  @state() private labels: string[] = [];

  private get frames(): HTMLElement[] {
    return [...this.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el.dataset.label != null);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.labels = this.frames.map(f => f.dataset.label ?? '');
    this.index = Math.max(
      0,
      this.frames.findIndex(f => !f.hidden),
    );
  }

  override updated(): void {
    const toggle = this.renderRoot.querySelector<HTMLElement>('.toggle');
    const pressed = toggle?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!toggle || !pressed) return;
    const start = pressed.offsetLeft;
    const end = start + pressed.offsetWidth;
    if (start < toggle.scrollLeft) toggle.scrollLeft = start;
    else if (end > toggle.scrollLeft + toggle.clientWidth) toggle.scrollLeft = end - toggle.clientWidth;
  }

  override render(): TemplateResult {
    if (this.labels.length < 2) return html`<slot></slot>`;
    return html`
      <div class="bar">
        <div class="toggle" role="group" aria-label=${`${this.label}: compare versions`} @keydown=${this.onKeydown}>
          ${this.labels.map(
            (label, i) =>
              html`<button
                type="button"
                title=${label}
                aria-pressed=${i === this.index ? 'true' : 'false'}
                @click=${() => {
                  this.select(i);
                }}
              >
                ${this.renderLabel(label)}
              </button>`,
          )}
          <span class="fade fade--start" aria-hidden="true"></span>
          <span class="fade fade--end" aria-hidden="true"></span>
        </div>
      </div>
      <slot></slot>
    `;
  }

  private renderLabel(label: string): TemplateResult {
    const split = label.indexOf(' · ');
    if (split < 0) return html`${label}`;
    return html`${label.slice(0, split)}<span class="detail">${label.slice(split)}</span>`;
  }

  private select(index: number, focus = false): void {
    const count = this.labels.length;
    this.index = (index + count) % count;
    this.frames.forEach((frame, i) => (frame.hidden = i !== this.index));
    if (focus) {
      void this.updateComplete.then(() => {
        this.renderRoot.querySelectorAll<HTMLButtonElement>('button')[this.index].focus();
      });
    }
  }

  private readonly onKeydown = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      this.select(this.index + (e.key === 'ArrowRight' ? 1 : -1), true);
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'cs-flip': CsFlip;
  }
}
