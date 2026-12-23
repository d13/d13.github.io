export interface WorkflowStep {
  id: string;
  label: string;
  caption: string;
}

export const workflowSteps: WorkflowStep[] = [
  {
    id: 'set-up',
    label: 'Set up',
    caption: 'Settings you can search and preview, and a guided fix when GitLens doesn’t recognize your remote.',
  },
  {
    id: 'start',
    label: 'Start',
    caption: 'Pick an issue in Launchpad and hand it to the agent of your choice.',
  },
  {
    id: 'focus',
    label: 'Focus',
    caption: 'A Commit Graph header with one main action that changes with what you’re doing.',
  },
  {
    id: 'see-your-agents',
    label: 'See your agents',
    caption: 'Who’s working where, and which commits they wrote.',
  },
  {
    id: 'land-it',
    label: 'Land it',
    caption: 'Follow a PR through the merge queue, then clean up the branch once it’s in.',
  },
];

export const defaultStepId = 'focus';

export interface PreviewTheme {
  id: string;
  name: string;
  background: string;
  foreground: string;
  markBlue: string;
  markRed: string;
}

export const previewThemes: PreviewTheme[] = [
  {
    id: 'dark-plus',
    name: 'Dark+',
    background: '#1e1e1e',
    foreground: '#e4e6ea',
    markBlue: '#45c6fe',
    markRed: '#c9a1fe',
  },
  {
    id: 'light-plus',
    name: 'Light+',
    background: '#ffffff',
    foreground: '#1f2328',
    markBlue: '#0669f7',
    markRed: '#c517b6',
  },
  {
    id: 'monokai',
    name: 'Monokai',
    background: '#272822',
    foreground: '#f8f8f2',
    markBlue: '#66d9ef',
    markRed: '#f92672',
  },
  {
    id: 'solarized-dark',
    name: 'Solarized Dark',
    background: '#002b36',
    foreground: '#d5dcdc',
    markBlue: '#268bd2',
    markRed: '#e0602a',
  },
  {
    id: 'hc-dark',
    name: 'Dark High Contrast',
    background: '#000000',
    foreground: '#ffffff',
    markBlue: '#6fc3df',
    markRed: '#f38518',
  },
  {
    id: 'hc-light',
    name: 'Light High Contrast',
    background: '#ffffff',
    foreground: '#000000',
    markBlue: '#0347ac',
    markRed: '#850c7a',
  },
];
