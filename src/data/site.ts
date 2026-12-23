const buildDate = new Date();

/**
 * Site-wide metadata. Locked positioning copy lives in route components,
 * not here — this file is for chrome, contact, and identity only.
 */
export const site = {
  title: 'Keith Daulton | Engineering Leader',
  description: 'Engineering leader, design technologist, and front-end engineer. Independent practice at D13.',
  keywords:
    'engineering leader, design technology, design systems, front end, user experience, web components, GitLens, portfolio',
  url: 'https://d13.github.io',
  author: 'Keith Daulton',
  buildYear: buildDate.getFullYear(),
  themeColor: '#ffffff',
  themeColorDark: '#181c21',
  build: {
    version: `${String(buildDate.getFullYear())}.${String(buildDate.getMonth() + 1).padStart(2, '0')}`,
    number: process.env.GITHUB_RUN_NUMBER?.padStart(2, '0') ?? 'local',
  },
  og: {
    defaultImage: '/media/social/og-image-2026.png',
  },
} as const;

export type SiteConfig = typeof site;
