import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { expect, it } from 'vitest';
import theme from '../../tailwind.config.js';

// The project's spacing scale replaces Tailwind defaults. An unsupported
// class compiles without an error and silently loses its gap or tap area.
const unit = /^(?:gap(?:-[xy])?|space-[xy]|[pm][trblxy]?|inset(?:-[xy])?|(?:min-|max-)?[hw]|size|bottom|left|right|top|scroll-m[btlrxy]?|translate-[xy])-(\d+(?:\.\d+)?)$/;
function unsupported(line: string) {
  if (/^\s*(?:\/\/|\/\*|\*|<path )/.test(line)) return [];
  return line.split(/[\s:'"\x60]/).filter(token => {
    const key = unit.exec(token)?.[1];
    return key && !Object.hasOwn(theme.theme.spacing, key);
  });
}

it('recognizes an ungenerated utility without mistaking SVG paths or explicit sizes for one', () => {
  expect(unsupported('className="mt-5 w-[20px] gap-2"')).toEqual(['mt-5']);
  expect(unsupported('<path d="M20 20 m-5 4" />')).toEqual([]);
});

it('uses real spacing utilities throughout lessons, practice and their public entry points', () => {
  const src = resolve(__dirname, '..');
  const problems: string[] = [];
  function inspect(file: string) {
    const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, note => note.replace(/[^\n]/g, ' '));
    source.split('\n').forEach((line, i) => {
      for (const token of unsupported(line)) problems.push(relative(src, file) + ':' + (i + 1) + ' ' + token);
    });
  }
  for (const f of readdirSync(join(src, 'practice'), {recursive:true, encoding:'utf8'})) {
    if (/\.tsx$/.test(f) && !f.endsWith('.test.tsx')) inspect(join(src, 'practice', f));
  }
  for (const f of readdirSync(join(src, 'components'))) {
    if (/^(quiz-card-|lesson-|term-|learn-|diagnostic-panel|bottom-sheet|landing)/.test(f)
      && f.endsWith('.tsx') && !f.endsWith('.test.tsx')) inspect(join(src, 'components', f));
  }
  for (const f of ['splash', 'atlas', 'demo', 'showcase', 'lesson-runner', 'practice']) {
    inspect(join(src, 'routes', f + '.tsx'));
  }
  expect(problems).toEqual([]);
});
