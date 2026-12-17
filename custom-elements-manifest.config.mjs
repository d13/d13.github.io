import { cemSorterPlugin } from '@wc-toolkit/cem-sorter';
import { jsDocTagsPlugin } from '@wc-toolkit/jsdoc-tags';
import { getTsProgram, typeParserPlugin } from '@wc-toolkit/type-parser';

export default {
  globs: ['src/scripts/**/*.ts'],
  exclude: ['src/scripts/**/*.css.ts'],
  outdir: '.',
  litelement: true,
  overrideModuleCreation({ ts, globs }) {
    const program = getTsProgram(ts, globs, 'tsconfig.json');
    return program.getSourceFiles().filter(sf => globs.find(glob => sf.fileName.includes(glob)));
  },
  plugins: [
    typeParserPlugin(),
    jsDocTagsPlugin({
      tags: {
        since: {},
        status: {},
      },
    }),
    cemSorterPlugin(),
  ],
};
