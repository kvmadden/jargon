import { beforeEach, describe, it, expect, vi, afterEach } from 'vitest';
import { readMark, saveMark, bookmarkKey } from './saves';
import { firstFile, pristineFile, reasonWasRight } from './standard-files';
import { sections, studyTracks } from './catalog';
import { decodeIdentifier } from '../decoder';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());
describe('study bookmarks', () => {
  it.each(studyTracks)('opens a new %s course on the first lesson and resolves every reference', (track) => {
    const rows = sections[track];
    expect(readMark('reader', track).id).toBe(rows[0]?.card.id);
    expect(new Set(rows.map((r) => r.card.id)).size).toBe(rows.length);
    for (const { card } of rows) {
      expect(card.title).toBeTruthy();
      expect(card.example.length).toBeGreaterThan(8);
      expect(card.refs.length).toBeGreaterThan(0);
      for (const [, url] of card.refs) expect(new URL(url).protocol).toBe('https:');
      for (const name of card.codes) expect(decodeIdentifier(name)?.id, name).toBe(name);
    }
  });
  it('keeps a lesson, case and place for only the correct track and learner', () => {
    const initial = readMark('reader', 'AIGP');
    const seen = ['label'];
    const saved = {
      ...initial,
      seen,
      id: 'the-numbers',
      file: pristineFile({ ...firstFile(), read: [0, 1, 2, 3], first: 1 }, 1),
    };
    expect(saveMark('reader', 'AIGP', saved, initial)).toBe('saved');
    const latest = readMark('reader', 'AIGP');
    expect(latest).toMatchObject({ seen, id: 'the-numbers', file: saved.file });
    expect(readMark('other', 'AIGP').id).toBe('label');
    expect(readMark('reader', 'CPHQ').id).toBe('clock');
    expect(saveMark('reader', 'AIGP', { ...initial, id: 'edition' }, initial)).toBe('conflict');
    expect(readMark('reader', 'AIGP').id).toBe('the-numbers');
  });
  it('restarts an unfinished document pair from the same case, keeping earlier results', () => {
    const initial = readMark('reader', 'AIGP');
    const file = { ...pristineFile({ ...firstFile(), read: [0, 1, 2, 3], first: 2 }, 2),
      revision: undefined, stage: 'explain' as const, pick: 3 };
    const store = (snapshot: unknown) => localStorage.setItem(bookmarkKey('reader', 'AIGP'),
      JSON.stringify({ ...initial, id: 'the-numbers', file: snapshot }));
    store(file);
    expect(readMark('reader', 'AIGP').file).toMatchObject({
      trial: 2, first: 2, current: 3, stage: 'choose', pick: null, revision: 2
    });
    store({ ...file, first: 3, stage: 'feedback', clue: 1 });
    const old = readMark('reader','AIGP').file;
    expect(old.stage).toBe('feedback');
    expect(reasonWasRight(old)).toBe(true);
    expect(reasonWasRight({ ...old, revision: 2, clue: 0 })).toBe(true);
  });

  it('recovers from stale ids, malformed JSON and out-of-range case state', () => {
    const clean = readMark('reader', 'AIGP');
    for (const raw of [
      '<',
      'null',
      '[]',
      JSON.stringify({ ...clean, id: 'bad' }),
      JSON.stringify({ ...clean, seen: [null] }),
      JSON.stringify({ ...clean, id: 'the-numbers', file: { ...firstFile(), current: 72, stage: 'choose' } }),
      JSON.stringify({ ...clean, file: { ...firstFile(), read: [1, 2, 3], trial: -1, stage: 'feedback' } }),
      JSON.stringify({ ...clean, file: { ...firstFile(), stage: 'explain', pick: null } }),
    ]) {
      localStorage.setItem(bookmarkKey('reader', 'AIGP'), raw);
      const restored = readMark('reader', 'AIGP');
      expect(restored.id).toBe('label');
      expect(restored.file).toEqual(firstFile());
    }
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw Error('private');
    });
    expect(readMark('reader', 'AIGP').id).toBe('label');
    expect(saveMark('reader', 'AIGP', clean, clean)).toBe('temporary');
  });
});

it('keeps every short form in the reading path searchable and separates errors from price quotes', () => {
  const missing = new Set<string>();
  // US, EU and AI are addressed here too. Roman numerals refer to section labels.
  for (const group of Object.values(sections)) {
    for (const { card: c } of group) {
      const main = [c.title, c.anchor, ...c.facts.flat(), c.example, ...(c.context ?? [])].join(' ');
      for (const [, token] of main.matchAll(/\b([A-Z]{2,})(?:s|\b)/g)) {
        if (['II', 'III', 'VII'].includes(token!)) continue;
        if (!decodeIdentifier(token!)) missing.add(token!);
      }
    }
  }
  expect([...missing]).toEqual([]);
  expect(decodeIdentifier('FP')?.meaning).toMatch(/false alarm/i);
  expect(decodeIdentifier('fixed price')?.track).toBe('pmp');
  for (const title of studyTracks) expect(decodeIdentifier(title)?.literalExpansion).toBeTruthy();
});
