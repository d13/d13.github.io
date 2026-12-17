/** Shared page state for the case study: theme and reading mode on <html>, persisted. */

export type ReadingMode = 'read' | 'skim';

export const stateChanged = 'cs-state-changed';

const root = document.documentElement;

function store(key: string | undefined, value: string): void {
  if (!key) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

export function getTheme(): string {
  return root.dataset.csTheme ?? '';
}

/** Applies a theme. `persist: false` previews it without storing the choice. */
export function setTheme(id: string, options: { persist?: boolean; storageKey?: string } = {}): void {
  root.dataset.csTheme = id;
  if (options.persist) store(options.storageKey, id);
  window.dispatchEvent(new CustomEvent(stateChanged));
}

export function getMode(): ReadingMode {
  return root.dataset.csMode === 'skim' ? 'skim' : 'read';
}

export function setMode(mode: ReadingMode, storageKey?: string): void {
  // Keep the reader's place: the section at the reading line stays put across the reflow.
  const anchor = currentSection();
  const before = anchor?.getBoundingClientRect().top;
  root.dataset.csMode = mode;
  store(storageKey, mode);
  if (anchor && before != null) {
    window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
  }
  window.dispatchEvent(new CustomEvent(stateChanged));
}

export function sections(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[data-cs-section]')];
}

/** The last section whose top has passed the reading line (50% of the viewport). */
export function currentSection(): HTMLElement | undefined {
  const line = window.innerHeight / 2;
  let current: HTMLElement | undefined;
  for (const el of sections()) {
    if (el.getBoundingClientRect().top <= line) current = el;
    else break;
  }
  return current ?? sections()[0];
}
