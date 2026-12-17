/**
 * Content and structure for the GitLens design-language case study.
 *
 * Wording comes from the case-study draft (story.md in the build kit, rev 53).
 * Edit the draft, then re-export. Don't reword here. Beat order, tracks, sides
 * and crops follow the experience spec's beat map.
 *
 * Card text is trusted HTML (inline <code> and <strong> only).
 */

export type Track = 'tokens' | 'components' | 'shared' | 'third-party';

export const trackLabels: Record<Track, string> = {
  tokens: 'tokens',
  components: 'GitLens components',
  shared: 'shared components',
  'third-party': 'third-party components',
};

/** Left-gutter x position of each track's line, in px (gutter is 88px wide). */
export const trackX: Record<Track, number> = {
  tokens: 16,
  components: 40,
  shared: 64,
  'third-party': 80,
};

/** The anchor name of a card that brings in `track`, which its node and line start position against. */
export const cardAnchor = (beatId: string, track: Track) => `--cs-card-${beatId}-${track}`;

/** A shot is a capture or crop, named without its theme suffix, e.g. `captures/07-commit-details-v12.2.0`. */
export interface ShotRef {
  src: string;
  /** What the shot shows, for alt text. The version and theme name are appended. */
  view: string;
  version: string;
}

/** A region of a capture as fractions of the full frame: x0, y0, x1, y1. */
export type Region = readonly [number, number, number, number];

export interface View {
  shot: ShotRef;
  region?: Region;
}

export interface Card {
  /** The first sentence: what Skim mode keeps. */
  lede: string;
  /** The rest of the card's text, hidden in Skim mode. */
  rest?: string;
  /** What the pinned capture crossfades or zooms to as this card crosses the reading line. */
  view?: View;
  /** A card after the first that brings in a track: it gets its own node on that track. */
  track?: Track;
}

export interface SpineLine {
  track: Track;
  from?: 'top' | 'node' | 'card';
  to?: 'bottom' | 'merge';
  dashed?: boolean | 'until-node' | 'from-node';
  thin?: boolean;
}

export interface Spine {
  lines: SpineLine[];
  /** The track whose node marks this beat. */
  node?: Track;
  /** Secondary, hollow node: e.g. tokens "nothing to find" in 2025. */
  ghost?: Track;
  /** The spine ends here, in a final node. */
  end?: boolean;
}

export interface Flip {
  label: string;
  options: { label: string; shot: ShotRef }[];
}

export interface Beat {
  id: string;
  /** Mono meta line on the first card, e.g. "May 2022". */
  date: string;
  /** Faint numeral behind the spread. */
  numeral: string;
  track: Track;
  /** Extra track note in the meta line. */
  trackNote?: string;
  title: string;
  /** Which side the cards sit on. The capture takes the other side. */
  side: 'left' | 'right';
  /** The beat's main capture. Omitted for the numbers beat and 2026 placeholders. */
  capture?: Flip | ShotRef;
  cards: Card[];
  /** Stats for the numbers beat. */
  stats?: { value: string; label: string }[];
  /** A 2026 set piece still to design. */
  placeholder?: { title: string; note: string };
  closing?: string;
  spine: Spine;
}

export interface Chapter {
  id: string;
  title: string;
  intro?: string[];
  beats: Beat[];
}

// ---------------------------------------------------------------------------
// Shots

const shot = (src: string, view: string, version: string): ShotRef => ({ src, view, version });

const welcome121 = shot('captures/01c-welcome-v12.1.0', 'Welcome page with uppercase, letter-spaced buttons', '12.1');
const settings121 = shot('captures/01b-settings-v12.1.0', 'Settings page with the large logo and large type', '12.1');
const commitDetails122 = shot(
  'captures/07-commit-details-v12.2.0',
  'Commit Details, the first Lit webview, beside theme.scss',
  '12.2',
);
const commitDetails198 = shot(
  'captures/07-commit-details-v19.8.0',
  'Inspect showing the same commit beside theme.scss, at IDE density',
  '19.8',
);
const graphScss156 = shot(
  'captures/15-graph-scss-v15.6.0',
  'graph.scss: Commit Graph styles taking radius and spacing from Shoelace tokens',
  '15.6',
);
const graph122 = shot('captures/03-graph-v12.2.0', 'The first Commit Graph, built on the React library', '12.2');
const focus141 = shot('captures/04-focus-v14.1.0', 'Focus view built from the shared web components', '14.1');

const regions = {
  uppercaseButton: [0.397, 0.621, 0.629, 0.673],
  commitDetailsPanel: [0, 0.13, 0.28, 0.4],
  inspectHeader: [0.035, 0.02, 0.26, 0.22],
  colorMixLines: [0.285, 0.07, 0.95, 0.33],
  foregroundLadder: [0.285, 0.495, 0.95, 0.615],
  shoelaceRules: [0, 0.17, 0.62, 0.58],
  graphBanner: [0.02, 0.05, 0.99, 0.21],
  focusRows: [0.02, 0.53, 0.99, 0.95],
} satisfies Record<string, Region>;

const graph171 = shot('captures/06-graph-v17.1.0', 'Commit Graph with the Lit app shell', '17.1');
const copilotGrep = shot(
  'captures/08a-copilot-grep-v19.8.0',
  'Copilot Chat finding a menu button component by grepping and reading source files',
  '19.8',
);
const copilotMcp = shot(
  'captures/08b-copilot-wcai-mcp-v19.8.0',
  'Copilot Chat finding the same component by calling the Web Component AI Tools MCP server',
  '19.8',
);

// ---------------------------------------------------------------------------
// Chapters

const L = (track: Track, extra: Omit<SpineLine, 'track'> = {}): SpineLine => ({ track, ...extra });

export const opening = {
  kicker: 'Case study · 2022–2026',
  title: 'GitLens design language',
  lede: [
    'I was one of GitLens’s first users in 2016. In 2022, its creator asked me to help build it.',
    'This is how GitLens went from a product with no design language to one that both people and agents build with, and the decisions that got it there.',
  ],
  summary: [
    {
      term: 'The problem',
      text: 'GitLens’s components and colors grew up on separate tracks. When agents started writing most of the code, there was no shared language for them to follow, so they invented values and rebuilt components that already existed.',
    },
    {
      term: 'My role',
      text: 'I brought design into GitLens as a discipline. I set the direction, designed the vocabulary and its rules, made the build-or-retire calls, and directed the agents doing the migration.',
    },
    {
      term: 'The outcome',
      text: 'One design language across every GitLens webview: semantic tokens that follow any VS Code theme, including both high-contrast kinds; components GitLens owns; a Graph bundle 198 KB lighter; and a system written down so agents reuse what exists instead of reinventing it.',
    },
  ],
};

export const chapters: Chapter[] = [
  {
    id: 'context',
    title: 'Context: what I inherited',
    beats: [
      {
        id: 'inherited',
        date: 'May 2022',
        numeral: '2022',
        track: 'tokens',
        title: 'What I inherited',
        side: 'left',
        capture: welcome121,
        cards: [
          {
            lede: 'GitLens grew from one engineer’s vision.',
            rest: 'When I joined in May 2022, its creator had designed every screen himself, and it showed in the best way: pure vanilla JavaScript, HTML, and CSS kept it fast, and it was built by someone who lived in Git all day.',
          },
          {
            lede: 'What it didn’t have was a design language.',
            rest: 'There were about seven webviews, each its own HTML template, stylesheet, and hand-written DOM script. There were no components. Colors were calculated at runtime: a script read about 15 VS Code theme variables and lightened, darkened, and faded them into roughly 40 variants like <code>--color-foreground--85</code>. Light and dark themes were handled with hand-written overrides, and high contrast wasn’t handled at all.',
            view: { shot: settings121 },
          },
          {
            lede: 'These were practical answers from a capable engineer.',
            rest: 'But they meant every new screen started from scratch, and nothing guaranteed that GitLens looked or behaved like one product, or like part of VS Code.',
            view: { shot: welcome121, region: regions.uppercaseButton },
          },
        ],
        spine: { lines: [L('tokens', { from: 'node' })], node: 'tokens' },
      },
    ],
  },
  {
    id: 'problem',
    title: 'How the problem built up',
    beats: [
      {
        id: 'first-components',
        date: 'Jul 2022',
        numeral: '2022',
        track: 'components',
        title: 'Two foundations: the first components',
        side: 'right',
        capture: commitDetails122,
        cards: [
          {
            lede: 'Seven weeks in, I added GitLens’s first Lit components.',
            view: { shot: commitDetails122, region: regions.commitDetailsPanel },
          },
          {
            lede: 'With those first new webviews, I also began moving GitLens from its roomy, brand-like look toward the density developers expect in an IDE, so it would read as part of VS Code, not a site inside it.',
            view: { shot: commitDetails198, region: regions.inspectHeader },
          },
        ],
        spine: { lines: [L('tokens'), L('components', { from: 'node' })], node: 'components' },
      },
      {
        id: 'graph-library',
        date: 'Aug 2022',
        numeral: '2022',
        track: 'shared',
        title: 'Two foundations: the Graph library',
        side: 'left',
        capture: graph122,
        cards: [
          {
            lede: 'In the same release, I turned an extracted set of React components into a real, published library for the new Commit Graph, and built the bridge that let it talk to the extension.',
          },
          { lede: 'Components started to have a system.', view: { shot: graph122, region: regions.graphBanner } },
        ],
        spine: { lines: [L('tokens'), L('components'), L('shared', { from: 'node' })], node: 'shared' },
      },
      {
        id: 'one-library',
        date: '2023',
        numeral: '2023',
        track: 'shared',
        title: 'One library across products',
        side: 'right',
        capture: focus141,
        cards: [
          {
            lede: 'I created a shared web components library, <code>@gitkraken/shared-web-components</code>.',
          },
          {
            lede: 'GitLens adopted it first, then GitKraken Desktop, then gitkraken.dev.',
            rest: 'Components became a GitKraken system, led from GitLens.',
            view: { shot: focus141, region: regions.focusRows },
          },
        ],
        spine: { lines: [L('tokens'), L('components'), L('shared')], node: 'shared' },
      },
      {
        id: 'color-halfway',
        date: '2024',
        numeral: '2024',
        track: 'tokens',
        title: 'Color, halfway',
        side: 'left',
        capture: commitDetails122,
        cards: [
          {
            lede: 'I moved color out of JavaScript and into CSS <code>color-mix()</code>, but the variables stayed the same: an opacity ladder and lightened or darkened copies of a few theme colors.',
            view: { shot: commitDetails122, region: regions.colorMixLines },
          },
          {
            lede: 'Size, spacing, type, and roundness had no scale of their own, only the ones borrowed from third-party component libraries.',
            view: { shot: graphScss156, region: regions.shoelaceRules },
            track: 'third-party',
          },
          {
            lede: 'Tokens moved, but they didn’t become a language.',
            view: { shot: commitDetails122, region: regions.foregroundLadder },
          },
        ],
        spine: {
          lines: [
            L('tokens', { dashed: 'from-node' }),
            L('components'),
            L('shared'),
            L('third-party', { from: 'card', thin: true }),
          ],
          node: 'tokens',
        },
      },
      {
        id: 'one-foundation',
        date: '2024–2025',
        numeral: '2025',
        track: 'components',
        title: 'One foundation',
        side: 'right',
        capture: {
          label: 'Commit Graph',
          options: [
            { label: 'v12.2 · React', shot: graph122 },
            { label: 'v17.1 · Lit', shot: graph171 },
          ],
        },
        cards: [
          {
            lede: 'I prototyped web components inside the React-based Graph in late 2024, and the real work began in January 2025.',
            rest: 'In April, GitLens 17 shipped the Graph view in web components, all but the graph visualization itself.',
          },
        ],
        spine: {
          lines: [L('tokens', { dashed: true }), L('components'), L('shared'), L('third-party', { thin: true })],
          node: 'components',
        },
      },
      {
        id: 'agents-arrive',
        date: '2025',
        numeral: '2025',
        track: 'components',
        trackNote: 'tokens: nothing to find',
        title: 'Agents arrive',
        side: 'left',
        capture: {
          label: 'Copilot session',
          options: [
            { label: 'Grepping files', shot: copilotGrep },
            { label: 'MCP tools', shot: copilotMcp },
          ],
        },
        cards: [
          {
            lede: 'Agents started writing most of GitLens’s code, and they did what you’d expect: invented values, reached for whatever looked close, and rebuilt components that already existed.',
          },
          {
            lede: 'I went after half of that.',
            rest: 'GitLens started generating a Custom Elements Manifest, and I built the Web Component AI Tools extension so agents could use these to see which components already existed.',
          },
          {
            lede: 'It worked for components.',
            rest: 'It did nothing for tokens: there was still no language for an agent to find.',
          },
        ],
        spine: {
          lines: [L('tokens', { dashed: true }), L('components'), L('shared'), L('third-party', { thin: true })],
          node: 'components',
        },
      },
      {
        id: 'gap',
        date: '2026',
        numeral: '2026',
        track: 'components',
        title: 'By 2026, the gap showed',
        side: 'right',
        stats: [
          { value: '1,000+', label: 'references to the old <code>--color-*</code> variables' },
          { value: '~300', label: 'hard-coded colors in the Commit Graph alone' },
          { value: '1', label: 'third-party library handling popups, menus, and selects' },
        ],
        cards: [
          {
            lede: 'There were more than a thousand references to the old <code>--color-*</code> variables, about 300 hard-coded colors in the Commit Graph alone, and a third-party component library handling popups, menus, and selects.',
            rest: 'Every agent change added a little more drift.',
          },
        ],
        closing:
          'The question wasn’t how to clean up the CSS. It was how to give GitLens one design language that both people and agents would actually use.',
        spine: {
          lines: [L('tokens', { dashed: true }), L('components'), L('shared'), L('third-party', { thin: true })],
          node: 'components',
          ghost: 'tokens',
        },
      },
    ],
  },
  {
    id: 'building',
    title: '2026: building the language',
    beats: [
      {
        id: 'scales',
        date: '2026 · 18.3',
        numeral: '2026',
        track: 'tokens',
        title: 'Scales first',
        side: 'left',
        placeholder: {
          title: 'Scales',
          note: 'Set piece to design: the spacing, type, radius and motion scales from tokens.scss (snippets 9a–9d).',
        },
        cards: [
          {
            lede: 'I started with the half of the system that has no color: spacing, type, radius, motion, elevation.',
            rest: 'Those scales shipped in 18.3 and gave every webview, and every agent, the same steps to build with.',
          },
        ],
        spine: {
          lines: [
            L('tokens', { dashed: 'until-node' }),
            L('components'),
            L('shared'),
            L('third-party', { thin: true }),
          ],
          node: 'tokens',
        },
      },
      {
        id: 'restarting-color',
        date: '2026',
        numeral: '2026',
        track: 'tokens',
        title: 'Restarting color',
        side: 'right',
        cards: [
          {
            lede: 'An agent-led attempt at color tokens that summer was heading the wrong way.',
            rest: 'The Graph overhaul in 19.0 had changed which UI patterns the system needed to support, and the agent had made naming decisions I didn’t agree with. I threw it out and reset the order of work: goals first, then exploration, then code. When the agent went broad too fast, I narrowed it to one domain at a time.',
          },
        ],
        spine: {
          lines: [L('tokens'), L('components'), L('shared'), L('third-party', { thin: true })],
          node: 'tokens',
        },
      },
      {
        id: 'rules',
        date: '2026',
        numeral: '2026',
        track: 'tokens',
        title: 'The rules',
        side: 'left',
        cards: [
          {
            lede: 'Every token had to pass a short set of principles I wrote for the system.',
            rest: 'The first one did most of the work: mint only what VS Code lacks. If VS Code already names a concept, GitLens uses it. A new token is only justified where GitLens has a concept VS Code doesn’t.',
          },
        ],
        spine: {
          lines: [L('tokens'), L('components'), L('shared'), L('third-party', { thin: true })],
          node: 'tokens',
        },
      },
      {
        id: 'foreground-ladder',
        date: '2026',
        numeral: '2026',
        track: 'tokens',
        title: 'The foreground ladder',
        side: 'right',
        placeholder: {
          title: 'Foreground ladder',
          note: 'Set piece to design: the same text level in three stages, theme.ts v12.1 → color-mix() v15.0 → the a38d84b5a mapping to descriptionForeground (snippets 10a, 10b, 10d).',
        },
        cards: [
          {
            lede: 'That rule turned the biggest color domain into a deletion.',
            rest: 'GitLens’s text colors had been an opacity ladder since 2022: calculated in JavaScript, then in CSS from 2024. In 2026 foreground minted zero tokens. Every level maps to a color VS Code already defines, so it follows any theme, high contrast included.',
          },
        ],
        spine: {
          lines: [L('tokens'), L('components'), L('shared'), L('third-party', { thin: true })],
          node: 'tokens',
        },
      },
      {
        id: 'settings-pilot',
        date: '2026',
        numeral: '2026',
        track: 'tokens',
        title: 'Piloting on Settings',
        side: 'left',
        placeholder: {
          title: 'Settings pilot',
          note: 'Set piece to design: Settings v19.5 vs v19.8 in all four theme kinds, with the divider as a moment inside the pilot.',
        },
        cards: [
          {
            lede: 'Before migrating everything, I moved one real view, Settings, onto the new color system as a proving run, checking every before-and-after across all four theme kinds.',
            rest: 'Most of it landed clean. One domain didn’t: the divider spec was based on a single VS Code usage, and in practice it came out about four times too faint and invisible in high-contrast dark. Catching that was the point of the pilot. I respecified it, and both high-contrast themes landed identical to what had shipped.',
          },
        ],
        spine: {
          lines: [L('tokens'), L('components'), L('shared'), L('third-party', { thin: true })],
          node: 'tokens',
        },
      },
      {
        id: 'in-house',
        date: 'Mar–Nov 2026',
        numeral: '2026',
        track: 'components',
        title: 'Bringing the components in-house',
        side: 'right',
        placeholder: {
          title: 'Web Awesome removal',
          note: 'Set piece to design: the popup, slider and Graph flips (v19.7 vs v19.8), and the select and switch as “0 pixels changed” beside the DOM change and the 198 KB.',
        },
        cards: [
          {
            lede: 'In March I retired the shared library I’d created in 2023 and moved its components into GitLens.',
            rest: 'In November we removed Web Awesome the same way, replacing its select, popup, switch and slider with our own. I required a before-and-after of every component and kept fixes to what the visual diff showed. The Graph bundle dropped 198 KB.',
          },
        ],
        spine: {
          lines: [
            L('tokens'),
            L('components'),
            L('shared', { to: 'merge' }),
            L('third-party', { to: 'merge', thin: true }),
          ],
          node: 'components',
        },
      },
      {
        id: 'design-md',
        date: '2026',
        numeral: '2026',
        track: 'tokens',
        title: 'Written down for agents',
        side: 'left',
        placeholder: {
          title: 'DESIGN.md and the manifest',
          note: 'Set piece to design: DESIGN.md rules, one custom-elements.json entry, and the agent skills (snippets 13a–13e).',
        },
        cards: [
          {
            lede: 'The last step was DESIGN.md: the system as a brief agents follow.',
            rest: 'I corrected the agent’s draft line by line. The bar is to look cohesive with VS Code, not identical to it, and existing violations are debt, not precedent. With the Custom Elements Manifest from 2025, agents can now find both halves: which components exist, and how to use the system. I also wrote agent skills that hold their work to our standards: WCAG 2.1 AA audits for components and whole flows, modern CSS practice, and a UX review that traces user flows instead of code paths.',
          },
        ],
        spine: { lines: [L('tokens', { to: 'merge' }), L('components')], node: 'components' },
      },
    ],
  },
];

export const outcome = {
  id: 'outcome',
  title: 'Outcome',
  intro: [
    'GitLens has a design language of its own for the first time. Every webview is on the system. A long tail of individual values is still moving over: references to the old variables fell from more than a thousand in October to about 450 today.',
  ],
  points: [
    {
      term: 'One system, not two tracks.',
      text: 'Components and tokens now live in the same codebase, under the same rules. GitLens depends on no outside component library.',
    },
    {
      term: 'Native to any theme.',
      text: 'Colors map to VS Code’s own tokens, so GitLens follows whatever theme you run, including both high-contrast themes, without special cases.',
    },
    { term: 'Lighter.', text: 'The Commit Graph bundle is 198 KB smaller.' },
    {
      term: 'Usable by agents.',
      text: 'The Custom Elements Manifest shows agents which components exist, and DESIGN.md shows them how to use the system. My team’s agents now reuse components instead of rebuilding them.',
    },
  ],
  placeholder: {
    title: 'The Graph, in every theme',
    note: 'Set piece to design: the current Graph (shot 14) following every theme, with the single blue line arriving.',
  },
  spine: { lines: [L('components')], node: 'components', end: true } satisfies Spine,
};

export const reflection = {
  id: 'reflection',
  title: 'Reflection',
  paragraphs: [
    'A design system now has two kinds of users. People read it, interpret it, and ask when something doesn’t fit. Agents don’t. They use what they can find and invent the rest. A system that lives in conventions and institutional knowledge works for the first kind and fails the second. Writing it down as scales, rules, a brief, and a manifest is what made GitLens’s system work for both.',
    'If I did it again, I’d codify the language in 2022, as soon as I started adding a lot of new UI. It wouldn’t have been right the first time, but it would have grown on purpose instead of drifting, and most of the 2026 cleanup might never have been needed.',
    'What’s next is the part only GitLens has: tokens for concepts VS Code doesn’t name, like refs, sync state, and agents, and the long tail of values still moving over.',
  ],
};

export const sourceUrl = 'https://github.com/gitkraken/vscode-gitlens';
