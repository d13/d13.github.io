import { css, html, LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';

const startHold = 850;
const startRatio = 0.75;
const tokens: readonly (readonly [string, number])[] = [
  ['wa-dia', 60],
  ['log', 0],
];
const perLetter = 26;
const thinkAt = 1450;
const foundAt = 2350;
const typeAt = 2750;
const detailsAfter = 220;
const perLine = 55;
const captionAfter = 120;
const captionBursts = [2, 1, 2, 1, 2, 1, 1];
const perWord = 28;
const burstPause = 70;

/**
 * Plays the hero figure as an agent reply: the logo opens, the sparkle becomes a cursor, a tool call resolves,
 * then the component name, its details and the caption stream in.
 */
@customElement('d-logo-reveal')
export class LogoReveal extends LitElement {
  static override styles = css`
    :host {
      display: block;
    }
  `;

  private readonly still = matchMedia('(prefers-reduced-motion: reduce)');
  private observer?: IntersectionObserver;
  private timers: number[] = [];
  private startTimer = 0;
  private fontsReady = false;
  private inView = false;
  private started = false;
  private figure?: HTMLElement;
  private parts?: NonNullable<ReturnType<LogoReveal['prepare']>>;

  override render() {
    return html`<slot></slot>`;
  }

  override firstUpdated(): void {
    const figure = this.querySelector<HTMLElement>('.tag-figure--logo');
    if (!figure || this.still.matches || figure.hasAttribute('data-plain')) {
      return;
    }

    const parts = this.prepare(figure);
    if (!parts) {
      return;
    }
    this.figure = figure;
    this.parts = parts;
    figure.dataset.logo = 'wait';

    this.observer = new IntersectionObserver(
      entries => {
        this.inView = entries.some(e => {
          const fit = Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? innerHeight);
          return e.isIntersecting && e.intersectionRect.height >= fit * startRatio;
        });
        this.tryStart();
      },
      { threshold: Array.from({ length: 21 }, (_, n) => n / 20) },
    );
    this.observer.observe(figure);
    document.addEventListener('visibilitychange', this.tryStart);

    void Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => {
      this.fontsReady = true;
      this.tryStart();
    });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopWatching();
    clearTimeout(this.startTimer);
    this.timers.forEach(timer => {
      clearTimeout(timer);
    });
  }

  private readonly tryStart = (): void => {
    clearTimeout(this.startTimer);
    if (this.started || !this.fontsReady || !this.ready()) {
      return;
    }
    this.startTimer = window.setTimeout(() => {
      const { figure, parts } = this;
      if (this.started || !this.ready() || !figure || !parts) {
        return;
      }
      this.started = true;
      this.stopWatching();
      requestAnimationFrame(() => void this.play(figure, parts));
    }, startHold);
  };

  private ready(): boolean {
    return this.inView && document.visibilityState === 'visible';
  }

  private stopWatching(): void {
    this.observer?.disconnect();
    document.removeEventListener('visibilitychange', this.tryStart);
  }

  private wait(ms: number): Promise<void> {
    return new Promise(resolve => {
      this.timers.push(window.setTimeout(resolve, ms));
    });
  }

  private prepare(figure: HTMLElement) {
    const type = figure.querySelector<HTMLElement>('.tag-figure__type');
    const spark = figure.querySelector<HTMLElement>('.tag-figure__spark');
    const caret = figure.querySelector<HTMLElement>('.tag-figure__caret');
    const call = figure.querySelector<HTMLElement>('.tag-figure__call');
    if (!type || !spark || !caret || !call) {
      return undefined;
    }

    const name = type.textContent ?? '';
    const label = document.createElement('span');
    label.className = 'o-sr-only';
    label.textContent = name;
    type.before(label);
    type.setAttribute('aria-hidden', 'true');
    type.textContent = '';
    const chars = Array.from(new Intl.Segmenter().segment(name), s => s.segment);
    const letters = chars.map(ch => {
      const span = document.createElement('span');
      span.className = 'tag-figure__ch';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = ch;
      type.append(span);
      return span;
    });

    const details: HTMLElement[] = [];
    for (const group of figure.querySelectorAll('.tag-figure__api > div')) {
      const term = group.querySelector<HTMLElement>('dt');
      const dd = group.querySelector('dd');
      if (term) details.push(term);
      if (!dd) continue;
      const lines = [...dd.childNodes]
        .map(n => (n.nodeType === Node.TEXT_NODE ? (n.textContent?.trim() ?? '') : ''))
        .filter(text => text !== '');
      dd.textContent = '';
      for (const text of lines) {
        const line = document.createElement('span');
        line.className = 'tag-figure__line';
        line.textContent = text;
        dd.append(line);
        details.push(line);
      }
    }

    const caption = figure.querySelector('figcaption');
    const words = caption?.textContent?.trim().split(/\s+/) ?? [];
    if (caption) caption.textContent = '';
    const tokensOut = words.map((word, n) => {
      const tok = document.createElement('span');
      tok.className = 'tag-figure__tok';
      tok.textContent = n < words.length - 1 ? `${word} ` : word;
      caption?.append(tok);
      return tok;
    });

    return {
      spark,
      caret,
      call,
      letters,
      details,
      words: tokensOut,
    };
  }

  private async play(figure: HTMLElement, parts: NonNullable<ReturnType<LogoReveal['prepare']>>): Promise<void> {
    const { spark, caret, call, letters, details, words } = parts;

    const from = spark.getBoundingClientRect();
    const to = caret.getBoundingClientRect();
    figure.style.setProperty('--spark-dx', `${String(to.left + to.width / 2 - (from.left + from.width / 2))}px`);
    figure.style.setProperty('--spark-dy', `${String(to.top + to.height / 2 - (from.top + from.height / 2))}px`);
    figure.style.setProperty('--spark-scale', String(to.width / from.width));
    caret.style.insetInlineStart = '0px';
    figure.dataset.logo = 'play';

    await this.wait(thinkAt);
    caret.classList.add('is-thinking');
    call.classList.add('is-calling');
    await this.wait(foundAt - thinkAt);
    call.classList.add('is-found');
    await this.wait(typeAt - foundAt);
    caret.classList.replace('is-thinking', 'is-typing');

    let i = 0;
    for (const [token, pause] of tokens) {
      for (let k = 0; k < token.length && i < letters.length; k++, i++) {
        letters[i].classList.add('is-on');
        caret.style.insetInlineStart = `${String(letters[i].offsetLeft + letters[i].offsetWidth)}px`;
        await this.wait(perLetter);
      }
      await this.wait(pause);
    }
    for (; i < letters.length; i++) letters[i].classList.add('is-on');

    caret.classList.replace('is-typing', 'is-resting');
    call.classList.add('is-leaving');
    figure.dataset.logo = 'done';

    await this.wait(detailsAfter);
    for (const el of details) {
      el.classList.add('is-on');
      await this.wait(perLine);
    }

    await this.wait(captionAfter);
    let w = 0;
    for (const size of captionBursts) {
      for (let k = 0; k < size && w < words.length; k++, w++) {
        words[w].classList.add('is-on');
        await this.wait(perWord);
      }
      await this.wait(burstPause);
    }
    for (; w < words.length; w++) words[w].classList.add('is-on');
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'd-logo-reveal': LogoReveal;
  }
}
