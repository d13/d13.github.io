const edge = (x: number) => `polygon(-30% 0, ${String(x)}% 0, ${String(x + 30)}% 50%, ${String(x)}% 100%, -30% 100%)`;

/** Reveals an element from left to right behind a bracket-shaped edge. */
export async function wipeIn(element: HTMLElement): Promise<void> {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  try {
    await element.animate(
      { clipPath: [edge(-30), edge(100)] },
      { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
    ).finished;
  } catch {
    return;
  }
}
