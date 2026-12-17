import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';
import { currentSection, getMode, getTheme, sections, setMode, setTheme, stateChanged } from './state';

/**
 * VS Code-style quick pick for the case study:
 * - ⌘P / Ctrl+P: jump to a section.
 * - ⌘⇧P / Ctrl+Shift+P (or F1): commands.
 * - ⌘K ⌘T (or ⌘K then T): color theme. Arrowing or hovering previews live,
 *   Enter or click commits, Esc reverts.
 * Any element with `data-cs-command="theme"` opens the theme pick too.
 */

type Mode = 'sections' | 'commands' | 'themes';

interface ThemeConfig {
  id: string;
  name: string;
  group: string;
}

interface Config {
  themes: ThemeConfig[];
  themeStorageKey: string;
  modeStorageKey: string;
  sourceUrl: string;
}

interface Item {
  id: string;
  label: string;
  detail?: string;
  group?: string;
  run: () => void;
}

const placeholders: Record<Mode, string> = {
  sections: 'Go to section',
  commands: 'Type a command',
  themes: 'Select Color Theme (Up/Down Keys to Preview)',
};

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

@customElement('cs-palette')
export class CsPalette extends LitElement {
  static override styles = css`
    dialog {
      position: fixed;
      top: calc(var(--cs-header-h) + 0.5rem);
      width: min(36rem, calc(100vw - 2rem));
      max-height: min(28rem, calc(100vh - 6rem));
      padding: 0;
      margin: 0 auto;
      overflow: hidden;
      font-family: var(--gl-ui-font);
      font-size: 0.8125rem;
      color: var(--gl-fg);
      background: var(--gl-surface-overlay);
      border: 1px solid var(--gl-border-raised);
      border-radius: 6px;
      box-shadow: 0 8px 28px var(--gl-shadow);
    }

    dialog[open] {
      display: flex;
      flex-direction: column;
    }

    dialog::backdrop {
      background: transparent;
    }

    .input {
      padding: 0.5rem;
    }

    input {
      box-sizing: border-box;
      width: 100%;
      padding: 0.375rem 0.625rem;
      font: inherit;
      color: var(--gl-fg);
      outline: none;
      background: var(--gl-surface-base);
      border: 1px solid var(--gl-border-focus);
      border-radius: 2px;
    }

    ul {
      flex: 1;
      padding: 0 0 0.5rem;
      margin: 0;
      overflow-y: auto;
      list-style: none;
    }

    .group {
      padding: 0.375rem 1rem 0.125rem;
      font-size: 0.6875rem;
      color: var(--gl-fg-secondary);
      text-align: right;
      border-top: 1px solid var(--gl-divider-base);
    }

    .group:first-child {
      border-top: 0;
    }

    [role='option'] {
      display: flex;
      gap: 1rem;
      align-items: center;
      justify-content: space-between;
      min-height: 1.75rem;
      padding: 0.125rem 1rem;
      cursor: pointer;
    }

    [role='option'][aria-selected='true'] {
      color: var(--gl-actions-primary-fg);
      outline: 1px solid var(--gl-border-focus);
      outline-offset: -1px;
      background: var(--gl-list-active-bg);
    }

    .detail {
      font-size: 0.75rem;
      color: var(--gl-fg-secondary);
      white-space: nowrap;
    }

    [aria-selected='true'] .detail {
      color: inherit;
    }

    .empty {
      padding: 0.25rem 1rem;
      color: var(--gl-fg-secondary);
    }

    .status {
      position: fixed;
      bottom: 1.5rem;
      left: 50%;
      padding: 0.5rem 0.875rem;
      font-family: var(--gl-ui-font);
      font-size: 0.8125rem;
      color: var(--gl-fg);
      background: var(--gl-surface-overlay);
      border: 1px solid var(--gl-border-raised);
      border-radius: 4px;
      box-shadow: 0 8px 28px var(--gl-shadow);
      transform: translateX(-50%);
    }

    .status:empty {
      display: none;
    }
  `;

  @state() private mode: Mode = 'sections';
  @state() private filter = '';
  @state() private active = 0;
  @state() private status = '';

  @query('dialog') private dialog!: HTMLDialogElement;
  @query('input') private input!: HTMLInputElement;

  private config!: Config;
  private themeBeforePreview: string | undefined;
  private chordUntil = 0;
  private statusTimer: number | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    this.config = JSON.parse(this.dataset.config ?? '{}') as Config;
    window.addEventListener('keydown', this.onGlobalKeydown);
    window.addEventListener(stateChanged, this.syncThemeName);
    document.addEventListener('click', this.onDocumentClick);
    this.syncThemeName();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this.onGlobalKeydown);
    window.removeEventListener(stateChanged, this.syncThemeName);
    document.removeEventListener('click', this.onDocumentClick);
  }

  // ---------------------------------------------------------------- opening

  open(mode: Mode): void {
    if (this.dialog.open && this.mode === 'themes' && mode !== 'themes') this.revertPreview();
    this.mode = mode;
    this.filter = '';
    this.input.value = '';
    const items = this.items;
    if (mode === 'themes') {
      this.themeBeforePreview = getTheme();
      this.active = Math.max(
        0,
        items.findIndex(i => i.id === this.themeBeforePreview),
      );
    } else if (mode === 'sections') {
      const current = currentSection()?.id;
      this.active = Math.max(
        0,
        items.findIndex(i => i.id === current),
      );
    } else {
      this.active = 0;
    }
    if (!this.dialog.open) this.dialog.showModal();
    this.input.focus();
    void this.updateComplete.then(() => {
      this.scrollActiveIntoView();
    });
  }

  private close(): void {
    this.themeBeforePreview = undefined;
    if (this.dialog.open) this.dialog.close();
  }

  private cancel(): void {
    this.revertPreview();
    this.close();
  }

  private revertPreview(): void {
    if (this.themeBeforePreview != null && getTheme() !== this.themeBeforePreview) {
      setTheme(this.themeBeforePreview);
    }
  }

  // ---------------------------------------------------------------- items

  private get items(): Item[] {
    const all = this.allItems();
    const q = this.filter.trim().toLowerCase();
    return q ? all.filter(i => `${i.label} ${i.detail ?? ''}`.toLowerCase().includes(q)) : all;
  }

  private allItems(): Item[] {
    switch (this.mode) {
      case 'themes':
        return this.config.themes.map(t => ({
          id: t.id,
          label: t.name,
          group: t.group,
          run: () => {
            setTheme(t.id, { persist: true, storageKey: this.config.themeStorageKey });
            this.close();
          },
        }));
      case 'sections':
        return sections().map(el => ({
          id: el.id,
          label: el.dataset.csLabel ?? el.id,
          detail: el.dataset.csDetail,
          run: () => {
            this.close();
            this.goTo(el);
          },
        }));
      case 'commands': {
        const next = getMode() === 'read' ? 'Skim' : 'Read';
        const key = (mac: string, other: string) => (isMac ? mac : other);
        return [
          {
            id: 'theme',
            label: 'Preferences: Color Theme',
            detail: key('⌘K ⌘T', 'Ctrl+K Ctrl+T'),
            run: () => {
              this.open('themes');
            },
          },
          {
            id: 'go',
            label: 'Go to Section…',
            detail: key('⌘P', 'Ctrl+P'),
            run: () => {
              this.open('sections');
            },
          },
          {
            id: 'mode',
            label: `View: Switch to ${next} Mode`,
            run: () => {
              this.close();
              setMode(next === 'Skim' ? 'skim' : 'read', this.config.modeStorageKey);
            },
          },
          {
            id: 'copy',
            label: 'Copy Link to Current Section',
            run: () => {
              this.close();
              void this.copyLink();
            },
          },
          {
            id: 'source',
            label: 'Open GitLens Source on GitHub',
            detail: 'gitkraken/vscode-gitlens',
            run: () => {
              this.close();
              window.open(this.config.sourceUrl, '_blank', 'noopener');
            },
          },
        ];
      }
    }
  }

  private goTo(el: HTMLElement): void {
    history.replaceState(null, '', `#${el.id}`);
    el.scrollIntoView({ block: 'start' });
    const heading = el.querySelector<HTMLElement>('h1, h2, h3') ?? el;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  private async copyLink(): Promise<void> {
    const section = currentSection();
    const url = new URL(window.location.href);
    url.hash = section?.id ?? '';
    try {
      await navigator.clipboard.writeText(url.href);
      this.announce(`Copied link to “${section?.dataset.csLabel ?? 'this page'}”`);
    } catch {
      this.announce(`Couldn’t copy. The link is ${url.href}`);
    }
  }

  private announce(message: string): void {
    this.status = message;
    window.clearTimeout(this.statusTimer);
    this.statusTimer = window.setTimeout(() => (this.status = ''), 3000);
  }

  // ---------------------------------------------------------------- rendering

  override render(): TemplateResult {
    const items = this.items;
    const activeId = items.at(this.active) ? `cs-opt-${String(this.active)}` : '';
    let lastGroup: string | undefined;

    return html`
      <dialog aria-label=${placeholders[this.mode]} @cancel=${this.onCancel} @click=${this.onDialogClick}>
        <div class="input">
          <input
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cs-list"
            aria-autocomplete="list"
            aria-activedescendant=${activeId || nothing}
            aria-label=${placeholders[this.mode]}
            placeholder=${placeholders[this.mode]}
            autocomplete="off"
            spellcheck="false"
            @input=${this.onInput}
            @keydown=${this.onInputKeydown}
          />
        </div>
        <ul id="cs-list" role="listbox" aria-label=${placeholders[this.mode]}>
          ${items.length === 0 ? html`<li class="empty" role="presentation">No matching results</li>` : nothing}
          ${items.map((item, i) => {
            const groupLabel = item.group && item.group !== lastGroup ? item.group : undefined;
            lastGroup = item.group;
            return html`
              ${groupLabel ? html`<li class="group" role="presentation">${groupLabel}</li>` : nothing}
              <li
                id=${`cs-opt-${String(i)}`}
                role="option"
                aria-selected=${i === this.active ? 'true' : 'false'}
                @pointermove=${() => {
                  this.setActive(i);
                }}
                @click=${() => {
                  item.run();
                }}
              >
                <span>${item.label}</span>
                ${item.detail ? html`<span class="detail">${item.detail}</span>` : nothing}
              </li>
            `;
          })}
        </ul>
      </dialog>
      <div class="status" role="status">${this.status}</div>
    `;
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('active')) this.scrollActiveIntoView();
  }

  private scrollActiveIntoView(): void {
    this.renderRoot.querySelector(`#cs-opt-${String(this.active)}`)?.scrollIntoView({ block: 'nearest' });
  }

  private setActive(index: number): void {
    if (index === this.active) return;
    this.active = index;
    if (this.mode === 'themes') {
      const item = this.items.at(index);
      if (item) setTheme(item.id);
    }
  }

  // ---------------------------------------------------------------- events

  private readonly syncThemeName = (): void => {
    const theme = this.config.themes.find(t => t.id === getTheme());
    for (const el of document.querySelectorAll('[data-cs-theme-name]')) {
      el.textContent = theme?.name ?? '';
    }
  };

  private readonly onDocumentClick = (e: MouseEvent): void => {
    const trigger = (e.target as Element | null)?.closest('[data-cs-command]');
    if (trigger?.getAttribute('data-cs-command') === 'theme') this.open('themes');
  };

  private readonly onGlobalKeydown = (e: KeyboardEvent): void => {
    const mod = isMac ? e.metaKey : e.ctrlKey;
    const key = e.key.toLowerCase();

    if (Date.now() < this.chordUntil && key === 't') {
      e.preventDefault();
      this.chordUntil = 0;
      this.open('themes');
      return;
    }
    if (mod && key === 'k') {
      e.preventDefault();
      this.chordUntil = Date.now() + 1500;
      return;
    }
    if ((mod && e.shiftKey && key === 'p') || e.key === 'F1') {
      e.preventDefault();
      this.open('commands');
      return;
    }
    if (mod && !e.shiftKey && key === 'p') {
      e.preventDefault();
      this.open('sections');
    }
  };

  private readonly onCancel = (e: Event): void => {
    e.preventDefault();
    this.cancel();
  };

  private readonly onDialogClick = (e: MouseEvent): void => {
    // A click on the backdrop lands on the dialog itself, outside its box.
    if (e.target !== this.dialog) return;
    const r = this.dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) this.cancel();
  };

  private readonly onInput = (e: InputEvent): void => {
    this.filter = (e.target as HTMLInputElement).value;
    this.active = 0;
    if (this.mode === 'themes') {
      const first = this.items.at(0);
      if (first) setTheme(first.id);
    }
  };

  private readonly onInputKeydown = (e: KeyboardEvent): void => {
    const count = this.items.length;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        if (count) this.setActive((this.active + (e.key === 'ArrowDown' ? 1 : -1) + count) % count);
        break;
      case 'Home':
      case 'End':
        if (count && !this.filter) {
          e.preventDefault();
          this.setActive(e.key === 'Home' ? 0 : count - 1);
        }
        break;
      case 'Enter':
        e.preventDefault();
        this.items[this.active]?.run();
        break;
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'cs-palette': CsPalette;
  }
}
