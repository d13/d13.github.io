import type { ImageMetadata } from 'astro';
import focus from '../assets/home/workflow-focus.png';
import landIt from '../assets/home/workflow-land-it.png';
import seeYourAgents from '../assets/home/workflow-see-your-agents.png';
import setUp from '../assets/home/workflow-set-up.png';
import start from '../assets/home/workflow-start.png';

export interface WorkflowStep {
  id: string;
  label: string;
  caption: string;
  picture: { src: ImageMetadata; alt: string; portraitCrop?: string };
}

export const workflowSteps: WorkflowStep[] = [
  {
    id: 'set-up',
    label: 'Set up',
    caption: 'A first-run screen that sets up your remote, AI, agents, and integrations.',
    picture: {
      src: setUp,
      alt: 'The Commit Graph’s first-run screen, with cards to set up an unrecognized remote, AI, agents and integrations',
      portraitCrop: '50%',
    },
  },
  {
    id: 'start',
    label: 'Start',
    caption: 'Start work on an issue and hand it to the agent of your choice.',
    picture: {
      src: start,
      alt: 'A picker titled “Choose an Agent” over the Commit Graph, listing Copilot Chat, Claude Code and OpenCode',
      portraitCrop: '29%',
    },
  },
  {
    id: 'focus',
    label: 'Focus',
    caption: 'A Commit Graph header with one main action that changes with what you’re doing.',
    picture: {
      src: focus,
      alt: 'The GitLens repository in the Commit Graph, with the header’s Pull menu open for a branch that is four commits behind',
      portraitCrop: '45%',
    },
  },
  {
    id: 'see-your-agents',
    label: 'See your agents',
    caption: 'Who’s working where, and which commits they wrote.',
    picture: {
      src: seeYourAgents,
      alt: 'The Commit Graph, where Claude’s icon marks the commits it helped write, above a details panel listing one working agent and one past session',
    },
  },
  {
    id: 'land-it',
    label: 'Land it',
    caption: 'Follow a PR through the merge queue, then clean up the branch once it’s in.',
    picture: {
      src: landIt,
      alt: 'A pull request in GitLens marked “In merge queue”, first in line with its checks running',
    },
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
