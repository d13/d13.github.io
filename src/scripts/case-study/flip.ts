import { css, html, LitElement, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

@customElement('cs-flip')
export class CsFlip extends LitElement {
  static override styles = css`
    :host {
      display: block;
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
      flex-wrap: wrap;
      width: max-content;
      max-width: var(--cs-flip-max, 100%);
      margin-inline-end: auto;
      overflow: hidden;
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

  override render(): TemplateResult {
    if (this.labels.length < 2) return html`<slot></slot>`;
    return html`
      <div class="bar">
        <div class="toggle" role="group" aria-label=${`${this.label}: compare versions`} @keydown=${this.onKeydown}>
          ${this.labels.map(
            (label, i) =>
              html`<button
                type="button"
                aria-pressed=${i === this.index ? 'true' : 'false'}
                @click=${() => {
                  this.select(i);
                }}
              >
                ${label}
              </button>`,
          )}
        </div>
      </div>
      <slot></slot>
    `;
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
