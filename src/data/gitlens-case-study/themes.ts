/**
 * Themes for the GitLens case study page.
 *
 * Each theme maps the page's `--gl-*` tokens to that VS Code theme's values, so a
 * theme switch restyles everything. Lane colors are GitLens's own Commit Graph
 * lane defaults (`gitlens.graphLaneNColor`, v19.8.0), picked by the theme's kind.
 */

export type ThemeId = 'dark-plus' | 'light-plus' | 'hc-dark' | 'hc-light' | 'monokai' | 'solarized-dark';
export type ThemeKind = 'dark' | 'light' | 'hc-dark' | 'hc-light';

export interface CaseStudyTheme {
  id: ThemeId;
  name: string;
  kind: ThemeKind;
  group: 'dark themes' | 'light themes' | 'high contrast themes';
  /** The capture variant to fall back to when a shot has none for this theme. */
  fallback: 'dark-plus' | 'light-plus';
}

export const themes: CaseStudyTheme[] = [
  { id: 'dark-plus', name: 'Dark+', kind: 'dark', group: 'dark themes', fallback: 'dark-plus' },
  { id: 'monokai', name: 'Monokai', kind: 'dark', group: 'dark themes', fallback: 'dark-plus' },
  { id: 'solarized-dark', name: 'Solarized Dark', kind: 'dark', group: 'dark themes', fallback: 'dark-plus' },
  { id: 'light-plus', name: 'Light+', kind: 'light', group: 'light themes', fallback: 'light-plus' },
  { id: 'hc-dark', name: 'Dark High Contrast', kind: 'hc-dark', group: 'high contrast themes', fallback: 'dark-plus' },
  {
    id: 'hc-light',
    name: 'Light High Contrast',
    kind: 'hc-light',
    group: 'high contrast themes',
    fallback: 'light-plus',
  },
];

export const defaultThemeId: ThemeId = 'dark-plus';
export const themeStorageKey = 'd13:gitlens-cs:theme';
export const modeStorageKey = 'd13:gitlens-cs:mode';

export function getTheme(id: string | null | undefined): CaseStudyTheme | undefined {
  return themes.find(t => t.id === id);
}
