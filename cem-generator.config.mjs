import { litPlugin } from '@wc-toolkit/cem-generator-lit';

export default {
  include: ['src/scripts/**/*.ts'],
  exclude: ['src/scripts/**/*.css.ts'],
  plugins: [litPlugin()],
  customJsDocTags: {
    since: {},
    status: {},
  },
};
