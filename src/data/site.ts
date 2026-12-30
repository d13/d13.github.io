const buildDate = new Date();

/**
 * Site-wide metadata. Locked positioning copy lives in route components,
 * not here — this file is for chrome, contact, and identity only.
 */
export const site = {
  title: 'Keith Daulton | Engineering Leader',
  description:
    'An engineering leader who makes things people love to use. Fierce advocate for the people building products, and the people using them.',
  url: 'https://d13.github.io',
  author: 'Keith Daulton',
  buildYear: buildDate.getFullYear(),
  themeColor: '#eff1f4',
  themeColorDark: '#181c21',
  build: {
    version: `${String(buildDate.getFullYear())}.${String(buildDate.getMonth() + 1).padStart(2, '0')}`,
    number: process.env.GITHUB_RUN_NUMBER?.padStart(2, '0') ?? 'local',
  },
  // SEE: fixed versions and their hashes are listed at https://www.goatcounter.com/help/countjs-versions
  goatcounter: {
    endpoint: 'https://kd13.goatcounter.com/count',
    script: 'https://gc.zgo.at/count.v5.js',
    integrity: 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ',
  },
  og: {
    imageWidth: 2400,
    imageHeight: 1260,
    defaultImage: '/media/social/og-image-logo.png',
    defaultImageAlt:
      'An engineering leader who makes things people love to use. Keith Daulton, beside a folded blue and red ribbon logo.',
  },
} as const;

export type SiteConfig = typeof site;
