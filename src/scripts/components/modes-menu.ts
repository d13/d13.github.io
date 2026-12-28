import { html, LitElement, nothing, svg, type TemplateResult } from 'lit';
import { customElement, query, state } from 'lit/decorators.js';

type Scheme = 'light' | 'dark' | 'auto';
type Accent = 'blue' | 'red' | 'mix';

const STORAGE_SCHEME = 'd13:scheme';
const STORAGE_ACCENT = 'd13:accent';

const SCHEMES: readonly Scheme[] = ['light', 'dark', 'auto'];
const ACCENTS: readonly Accent[] = ['blue', 'red', 'mix'];

function accentFill(x2: number, y2: number): TemplateResult {
  return svg`
    <linearGradient id="modes-accent" x2=${x2} y2=${y2}>
      <stop class="modes-symbol__stop-start" offset="0.5"></stop>
      <stop class="modes-symbol__stop-end" offset="0.5"></stop>
    </linearGradient>
  `;
}

const SCHEME_SYMBOLS: Record<Exclude<Scheme, 'auto'>, TemplateResult> = {
  light: svg`
    ${accentFill(1, 0)}
    <path class="modes-symbol__accent" fill="url(#modes-accent)" d="M9.7 6.5h4.6l3.2 3.2v4.6l-3.2 3.2H9.7l-3.2-3.2V9.7z"></path>
    <path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2 2M17.8 17.8l2 2M4.2 19.8l2-2M17.8 6.2l2-2"></path>
  `,
  dark: svg`
    ${accentFill(1, 1)}
    <path class="modes-symbol__accent" fill="url(#modes-accent)" d="M11 3L5.6 5.6L3 11v4l3.6 4.6L12 21.4l5.4-2L21 14l-4.6 1L11 12.6L9 8z"></path>
  `,
};

function isScheme(value: string | undefined): value is Scheme {
  return value != null && (SCHEMES as readonly string[]).includes(value);
}

function isAccent(value: string | undefined): value is Accent {
  return value != null && (ACCENTS as readonly string[]).includes(value);
}

function updateThemeColor(scheme: Scheme): void {
  for (const meta of document.querySelectorAll<HTMLMetaElement>('[data-theme-color]')) {
    const own = meta.dataset.themeColor ?? '';
    const forced = scheme === own ? 'all' : 'not all';
    meta.media = scheme === 'auto' ? `(prefers-color-scheme: ${own})` : forced;
  }
}

@customElement('d-modes-menu')
export class ModesMenu extends LitElement {
  // Render in light DOM so the trigger inherits header-nav button styles
  // and the popover content uses site tokens directly.
  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  @state() private scheme: Scheme = 'auto';
  @state() private accent: Accent = 'mix';
  @state() private open = false;
  @state() private prefersDark = false;

  private readonly darkQuery = matchMedia('(prefers-color-scheme: dark)');

  @query('.modes-popover') private popoverEl?: HTMLElement;

  override connectedCallback(): void {
    super.connectedCallback();
    const root = document.documentElement;
    this.scheme = isScheme(root.dataset.scheme) ? root.dataset.scheme : 'auto';
    this.accent = isAccent(root.dataset.accent) ? root.dataset.accent : 'mix';
    this.onPreferenceChange();
    this.darkQuery.addEventListener('change', this.onPreferenceChange);
  }

  override disconnectedCallback(): void {
    this.darkQuery.removeEventListener('change', this.onPreferenceChange);
    super.disconnectedCallback();
  }

  override render(): TemplateResult {
    const preferred = this.prefersDark ? 'dark' : 'light';
    const symbol = SCHEME_SYMBOLS[this.scheme === 'auto' ? preferred : this.scheme];

    return html`
      <button
        type="button"
        class="modes-trigger"
        aria-haspopup="dialog"
        aria-expanded=${this.open ? 'true' : 'false'}
        @click=${this.onTriggerClick}
      >
        <svg class="modes-symbol" viewBox="0 0 24 24" aria-hidden="true">${symbol}</svg>
        <span class="modes-trigger__label">Modes</span>
      </button>
      <div
        class="modes-popover"
        popover="auto"
        role="dialog"
        aria-label="Theme settings"
        @toggle=${this.onPopoverToggle}
      >
        ${this.renderGroup('Scheme', 'scheme', SCHEMES, this.scheme)}
        ${this.renderGroup('Accent', 'accent', ACCENTS, this.accent)}
      </div>
    `;
  }

  private renderGroup(
    legend: string,
    name: 'scheme' | 'accent',
    options: readonly string[],
    current: string,
  ): TemplateResult {
    return html`
      <fieldset class="modes-group">
        <legend class="modes-group__legend eyebrow">${legend}</legend>
        <div class="toggle-group">
          ${options.map(
            value => html`
              <label class="toggle">
                <input
                  type="radio"
                  .name=${`modes-${name}`}
                  .value=${value}
                  ?checked=${value === current}
                  @change=${name === 'scheme' ? this.onSchemeChange : this.onAccentChange}
                />
                <span>${value}</span>
              </label>
            `,
          )}
        </div>
      </fieldset>
    `;
  }

  private onPreferenceChange = (): void => {
    this.prefersDark = this.darkQuery.matches;
  };

  private onTriggerClick = (): void => {
    this.popoverEl?.togglePopover();
  };

  private onPopoverToggle = (event: Event): void => {
    const e = event as ToggleEvent;
    this.open = e.newState === 'open';
  };

  private onSchemeChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    if (!isScheme(input.value)) return;
    this.scheme = input.value;
    document.documentElement.dataset.scheme = input.value;
    updateThemeColor(input.value);
    try {
      localStorage.setItem(STORAGE_SCHEME, input.value);
    } catch {
      /* storage may be unavailable (private mode, etc.) */
      void nothing;
    }
  };

  private onAccentChange = (event: Event): void => {
    const input = event.target as HTMLInputElement;
    if (!isAccent(input.value)) return;
    this.accent = input.value;
    document.documentElement.dataset.accent = input.value;
    try {
      localStorage.setItem(STORAGE_ACCENT, input.value);
    } catch {
      void nothing;
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'd-modes-menu': ModesMenu;
  }
}
