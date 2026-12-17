import { LitElement } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { getMode, setMode, stateChanged, type ReadingMode } from './state';

/**
 * Read/Skim segmented toggle. Enhances server-rendered buttons in light DOM, so the
 * page's own styles apply and the control is visible before upgrade.
 */
@customElement('cs-mode-toggle')
export class CsModeToggle extends LitElement {
  @property({ attribute: 'storage-key' }) storageKey = '';

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  private readonly sync = (): void => {
    const mode = getMode();
    for (const button of this.querySelectorAll<HTMLButtonElement>('[data-mode]')) {
      button.setAttribute('aria-pressed', button.dataset.mode === mode ? 'true' : 'false');
    }
  };

  private readonly onClick = (e: Event): void => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-mode]');
    if (!button) return;
    setMode(button.dataset.mode as ReadingMode, this.storageKey);
  };

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.onClick);
    window.addEventListener(stateChanged, this.sync);
    this.sync();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('click', this.onClick);
    window.removeEventListener(stateChanged, this.sync);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'cs-mode-toggle': CsModeToggle;
  }
}
