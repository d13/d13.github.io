import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';
import { currentSection, getMode, getTheme, sections, setMode, setTheme, stateChanged } from './state';

type Mode = 'quick' | 'sections' | 'commands' | 'themes';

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
  pageSourceUrl: string;
}

interface Item {
  id: string;
  label: string;
  icon?: string;
  description?: string;
  keys?: string[];
  group?: string;
  run: () => void;
}

const placeholders: Record<Mode, string> = {
  quick: 'Search sections by name, or type > to run a command',
  sections: 'Go to section',
  commands: 'Type a command',
  themes: 'Select Color Theme (Up/Down Keys to Preview)',
};

const commandPrefix = '>';

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
const modKey = isMac ? '⌘' : 'Ctrl';
const shiftKey = isMac ? '⇧' : 'Shift';

@customElement('cs-palette')
export class CsPalette extends LitElement {
  static override styles = css`
    dialog {
      position: fixed;
      top: calc(var(--cs-header-h) + 0.375rem);
      box-sizing: content-box;
      width: min(600px, calc(100vw - 2rem));
      max-height: min(28rem, calc(100vh - 6rem));
      padding: 0;
      margin: 0 auto;
      overflow: hidden;
      font-family: var(--vscode-font-family);
      font-size: var(--gl-font-base);
      line-height: 1.4;
      color: var(--vscode-quickInput-foreground);
      background: var(--vscode-quickInput-background);
      border: 1px solid var(--vscode-widget-border, transparent);
      border-radius: var(--vscode-cornerRadius-xLarge);
      box-shadow: 0 0 20px rgb(0 0 0 / 0.15);
    }

    dialog[open] {
      display: flex;
      flex-direction: column;
    }

    dialog::backdrop {
      background: transparent;
    }

    .input {
      padding: var(--gl-space-6) var(--gl-space-6) var(--gl-space-4);
    }

    input {
      box-sizing: border-box;
      width: 100%;
      height: 25px;
      padding: var(--gl-space-4) var(--gl-space-6);
      font: inherit;
      color: var(--vscode-input-foreground);
      background: var(--vscode-input-background);
      border: 1px solid var(--vscode-input-border, transparent);
      border-radius: var(--vscode-cornerRadius-medium);
    }

    input::placeholder {
      color: var(--vscode-input-placeholderForeground);
    }

    input:focus {
      outline: 1px solid var(--vscode-focusBorder);
      outline-offset: -1px;
    }

    ul {
      flex: 1;
      padding: 0 var(--gl-space-6) 7px;
      margin: 0;
      overflow-y: auto;
      list-style: none;
    }

    .separator {
      height: 0;
      margin: 0.75px 0;
      border-top: 1px solid var(--vscode-pickerGroup-border);
    }

    [role='option'] {
      display: flex;
      align-items: center;
      height: 22px;
      padding: 0 var(--gl-space-6) 0 11px;
      line-height: 22px;
      white-space: nowrap;
      cursor: pointer;
      border-radius: 3px;
    }

    [role='option']:hover {
      outline: 1px dashed var(--vscode-contrastActiveBorder);
      outline-offset: -1px;
      background: var(--vscode-list-hoverBackground);
    }

    [role='option'][aria-selected='true'] {
      color: var(--vscode-quickInputList-focusForeground);
      outline: 1px dotted var(--vscode-contrastActiveBorder);
      outline-offset: -1px;
      background: var(--vscode-quickInputList-focusBackground);
    }

    .icon {
      flex: none;
      width: 16px;
      margin-right: var(--gl-space-6);
      font-family: var(--vscode-editor-font-family);
      font-size: 9px;
      font-weight: 700;
      color: var(--level, var(--vscode-icon-foreground));
      text-align: center;
      letter-spacing: -0.04em;
    }

    .icon[data-level='H1'] {
      --level: var(--vscode-symbolIcon-classForeground);
    }

    .icon[data-level='H2'] {
      --level: var(--vscode-symbolIcon-methodForeground);
    }

    .icon[data-level='H3'] {
      --level: var(--vscode-symbolIcon-variableForeground);
    }

    [aria-selected='true'] .icon {
      color: var(--vscode-quickInputList-focusIconForeground, var(--level));
    }

    .label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .description {
      margin-left: 0.5em;
      font-size: 0.9em;
      opacity: 0.7;
    }

    .group {
      margin-left: var(--gl-space-16);
      font-size: var(--gl-font-sm);
      color: var(--vscode-descriptionForeground);
    }

    [aria-selected='true'] .group {
      color: inherit;
    }

    .keys {
      display: flex;
      gap: var(--gl-space-2);
      margin-left: var(--gl-space-16);
    }

    kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 12px;
      height: 10px;
      padding: 3px 5px;
      font: inherit;
      font-size: var(--gl-font-sm);
      line-height: 10px;
      color: var(--vscode-keybindingLabel-foreground);
      background: var(--vscode-keybindingLabel-background);
      border: 1px solid var(--vscode-keybindingLabel-border);
      border-bottom-color: var(--vscode-keybindingLabel-bottomBorder);
      border-radius: 3px;
      box-shadow: inset 0 -1px 0 var(--vscode-widget-shadow);
    }

    [aria-selected='true'] kbd {
      color: inherit;
      background: transparent;
      border-color: var(--vscode-widget-shadow, var(--vscode-keybindingLabel-border));
    }

    .empty {
      padding: 0 11px;
      line-height: 22px;
    }

    .status {
      position: fixed;
      bottom: 1.5rem;
      left: 50%;
      padding: var(--gl-space-8) 0.875rem;
      font-family: var(--vscode-font-family);
      font-size: var(--gl-font-base);
      color: var(--vscode-quickInput-foreground);
      background: var(--vscode-quickInput-background);
      border: 1px solid var(--vscode-widget-border, transparent);
      border-radius: var(--vscode-cornerRadius-medium);
      box-shadow: 0 0 20px rgb(0 0 0 / 0.15);
      transform: translateX(-50%);
    }

    .status:empty {
      display: none;
    }
  `;

  @state() private mode: Mode = 'sections';
  private home: 'quick' | 'sections' = 'sections';
  @state() private filter = '';
  @state() private active = 0;
  @state() private status = '';

  @query('dialog') private dialog!: HTMLDialogElement;
  @query('input') private input!: HTMLInputElement;

  private config!: Config;
  private themeBeforePreview: string | undefined;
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
    if (mode === 'quick' || mode === 'sections') this.home = mode;
    this.filter = '';
    this.input.value = mode === 'commands' ? commandPrefix : '';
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
    if (!q) return all;
    return all.filter(
      i => (this.mode !== 'quick' || i.group != null) && `${i.label} ${i.description ?? ''}`.toLowerCase().includes(q),
    );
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
      case 'quick':
        return [
          {
            id: 'quick:sections',
            label: 'Go to Section',
            keys: [modKey, 'P'],
            run: () => {
              this.open('sections');
            },
          },
          {
            id: 'quick:commands',
            label: 'Show and Run Commands',
            description: commandPrefix,
            keys: [shiftKey, modKey, 'P'],
            run: () => {
              this.open('commands');
            },
          },
          {
            id: 'quick:themes',
            label: 'Select Color Theme',
            run: () => {
              this.open('themes');
            },
          },
          ...this.sectionItems().map(item => ({ ...item, group: 'sections' })),
        ];
      case 'sections':
        return this.sectionItems();
      case 'commands': {
        const next = getMode() === 'read' ? 'Skim' : 'Read';
        return [
          {
            id: 'theme',
            label: 'Preferences: Color Theme',
            run: () => {
              this.open('themes');
            },
          },
          {
            id: 'go',
            label: 'Go to Section…',
            keys: [modKey, 'P'],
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
            description: 'gitkraken/vscode-gitlens',
            run: () => {
              this.close();
              window.open(this.config.sourceUrl, '_blank', 'noopener');
            },
          },
          {
            id: 'page-source',
            label: 'Open Page Source on GitHub',
            description: 'd13/d13.github.io',
            run: () => {
              this.close();
              window.open(this.config.pageSourceUrl, '_blank', 'noopener');
            },
          },
        ];
      }
    }
  }

  private sectionItems(): Item[] {
    return sections().map(el => ({
      id: el.id,
      label: el.dataset.csLabel ?? el.id,
      icon: el.querySelector('h1, h2, h3, h4, h5, h6')?.tagName,
      description: el.dataset.csDetail,
      run: () => {
        this.close();
        this.goTo(el);
      },
    }));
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
              ${groupLabel && i > 0 ? html`<li class="separator" role="presentation"></li>` : nothing}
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
                ${item.icon
                  ? html`<span class="icon" data-level=${item.icon} aria-hidden="true">${item.icon}</span>`
                  : nothing}
                <span class="label"
                  >${item.label}${item.description
                    ? html`<span class="description">${item.description}</span>`
                    : nothing}</span
                >
                ${groupLabel ? html`<span class="group">${groupLabel}</span>` : nothing}
                ${item.keys ? html`<span class="keys">${item.keys.map(k => html`<kbd>${k}</kbd>`)}</span>` : nothing}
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
    const command = (e.target as Element | null)?.closest('[data-cs-command]')?.getAttribute('data-cs-command');
    if (command === 'theme') this.open('themes');
    else if (command === 'quick') this.open('quick');
  };

  private readonly onGlobalKeydown = (e: KeyboardEvent): void => {
    const mod = isMac ? e.metaKey : e.ctrlKey;
    const key = e.key.toLowerCase();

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
    if (e.target !== this.dialog) return;
    const r = this.dialog.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) this.cancel();
  };

  private readonly onInput = (e: InputEvent): void => {
    const value = (e.target as HTMLInputElement).value;
    if (this.mode !== 'themes') this.mode = value.startsWith(commandPrefix) ? 'commands' : this.home;
    this.filter = this.mode === 'commands' ? value.slice(commandPrefix.length) : value;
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
