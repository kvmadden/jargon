import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIDED_PROGRAMS, GUIDED_PROGRAM_IDS } from './guided-programs';

// public/guided-programs.json is the one published course-to-path map. Ascent's
// jargon sync daemon fetches it from the live site instead of keeping its own
// copy. It holds only course ids and path ids, which the app already shows.
// To regenerate after editing guided-programs.ts:
//   UPDATE_GUIDED_PROGRAMS_JSON=1 npx vitest run src/lib/guided-programs-json.test.ts
const file = resolve(process.cwd(), 'public/guided-programs.json');

const expected = (): string =>
  `${JSON.stringify(
    {
      programs: Object.fromEntries(GUIDED_PROGRAM_IDS.map((id) => [id, GUIDED_PROGRAMS[id].pathId])),
    },
    null,
    2,
  )}\n`;

describe('public guided programs map', () => {
  it('matches guided-programs.ts exactly', () => {
    if (process.env.UPDATE_GUIDED_PROGRAMS_JSON === '1') writeFileSync(file, expected());
    expect(readFileSync(file, 'utf8')).toBe(expected());
  });

  it('lists every guided program with its path id and nothing else', () => {
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as { programs: Record<string, string> };
    expect(Object.keys(parsed.programs).sort()).toEqual([...GUIDED_PROGRAM_IDS].sort());
    for (const id of GUIDED_PROGRAM_IDS) expect(parsed.programs[id]).toBe(GUIDED_PROGRAMS[id].pathId);
  });
});
