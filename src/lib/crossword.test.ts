import { describe, expect, it } from 'vitest';
import {
  buildCrossword,
  buildLessonCrossword,
  crosswordAnswer,
  crosswordClue,
  crosswordEntriesFromTerms,
  crosswordWordCells,
  CROSSWORD_COMFORT_ROWS,
  CROSSWORD_MAX_COLS,
  CROSSWORD_MAX_ROWS,
  type CrosswordEntry,
  type CrosswordPuzzle,
} from './crossword';
import type { TermRow } from './database.types';

function entry(answer: string, i = 0): CrosswordEntry {
  return { termId: `t-${answer.toLowerCase()}-${i}`, answer, clue: `clue for ${answer}`, enumeration: [answer.length] };
}

function term(id: string, name: string, definition = `definition of ${id}`): TermRow {
  return { id, term: name, one_line_definition: definition, path: 'git-cli', domain: 'coding', difficulty: 1 } as TermRow;
}

/**
 * The invariant a crossword must hold: every run of two or more letters in
 * the grid, across or down, is exactly one placed word. Anything else is an
 * accidental word the solver has no clue for.
 */
function assertValid(puzzle: CrosswordPuzzle) {
  expect(puzzle.cols).toBeLessThanOrEqual(CROSSWORD_MAX_COLS);
  expect(puzzle.rows).toBeLessThanOrEqual(CROSSWORD_MAX_ROWS);
  const grid = puzzle.solution;
  for (const w of puzzle.words) {
    crosswordWordCells(w).forEach(([r, c], i) => {
      expect(grid[r]![c]).toBe(w.answer[i]);
    });
  }
  const runs: string[] = [];
  for (let r = 0; r < puzzle.rows; r++) {
    let run = '';
    for (let c = 0; c <= puzzle.cols; c++) {
      const ch = c < puzzle.cols ? grid[r]![c] : null;
      if (ch) run += ch;
      else {
        if (run.length >= 2) runs.push(`across:${run}`);
        run = '';
      }
    }
  }
  for (let c = 0; c < puzzle.cols; c++) {
    let run = '';
    for (let r = 0; r <= puzzle.rows; r++) {
      const ch = r < puzzle.rows ? grid[r]![c] : null;
      if (ch) run += ch;
      else {
        if (run.length >= 2) runs.push(`down:${run}`);
        run = '';
      }
    }
  }
  const expected = puzzle.words.map((w) => `${w.direction}:${w.answer}`);
  expect(runs.sort()).toEqual(expected.sort());
  // Every word crosses at least one other word, so the puzzle is one piece.
  if (puzzle.words.length > 1) {
    for (const w of puzzle.words) {
      const mine = new Set(crosswordWordCells(w).map(([r, c]) => `${r},${c}`));
      const touches = puzzle.words.some(
        (o) => o !== w && crosswordWordCells(o).some(([r, c]) => mine.has(`${r},${c}`)),
      );
      expect(touches).toBe(true);
    }
  }
  // Numbers run in reading order.
  const starts = puzzle.words.map((w) => ({ n: w.number, pos: w.row * 100 + w.col }));
  for (const a of starts) for (const b of starts) if (a.n < b.n) expect(a.pos).toBeLessThan(b.pos);
}

describe('crosswordAnswer', () => {
  it('joins short multi-word terms and reports the letter counts', () => {
    expect(crosswordAnswer('tool use')).toEqual({ answer: 'TOOLUSE', enumeration: [4, 3] });
    expect(crosswordAnswer('fine-tune')).toEqual({ answer: 'FINETUNE', enumeration: [4, 4] });
    expect(crosswordAnswer('agent loop')).toEqual({ answer: 'AGENTLOOP', enumeration: [5, 4] });
    expect(crosswordAnswer('cherry-pick')).toEqual({ answer: 'CHERRYPICK', enumeration: [6, 4] });
  });

  it('uses one word of a long name and blanks it in the name', () => {
    expect(crosswordAnswer('approval gate')).toEqual({ answer: 'APPROVAL', enumeration: [8], frame: '___ gate' });
    expect(crosswordAnswer('human in the loop')).toEqual({ answer: 'HUMAN', enumeration: [5], frame: '___ in the loop' });
    expect(crosswordAnswer('rules-based system')).toEqual({ answer: 'SYSTEM', enumeration: [6], frame: 'rules-based ___' });
    // Prefers a word that fits across over a longer one that can only run down.
    expect(crosswordAnswer('stopping condition')).toEqual({ answer: 'STOPPING', enumeration: [8], frame: '___ condition' });
    expect(crosswordAnswer('continuous integration')).toEqual({ answer: 'CONTINUOUS', enumeration: [10], frame: '___ integration' });
  });

  it('falls back to the spelled-out name of an abbreviation', () => {
    expect(crosswordAnswer('PR (pull request)')).toEqual({ answer: 'REQUEST', enumeration: [7], frame: 'pull ___' });
    expect(crosswordAnswer('RAG (retrieval)')).toEqual({ answer: 'RAG', enumeration: [3] });
    expect(crosswordAnswer('CI')).toBeNull();
  });

  it('refuses digits, symbols and single words that are too long', () => {
    expect(crosswordAnswer('p95')).toBeNull();
    expect(crosswordAnswer('PL-300')).toBeNull();
    expect(crosswordAnswer('C#')).toBeNull();
    expect(crosswordAnswer('.env')).toBeNull();
    expect(crosswordAnswer('')).toBeNull();
    expect(crosswordAnswer('hallucination')).toBeNull();
  });
});

describe('crosswordClue', () => {
  it('blanks the term out of its own definition', () => {
    expect(crosswordClue('commit', 'A commit records a set of changes.')).toBe('A ___ records a set of changes.');
    expect(crosswordClue('agent loop', 'Inside an agent loop the model acts.')).toBe('Inside an ___ the model acts.');
    expect(crosswordClue('branch', 'Branches keep work apart.')).toBe('___ keep work apart.');
    expect(crosswordClue('PR (pull request)', 'A pull request, or PR, proposes a merge.')).toBe('A ___, or ___, proposes a merge.');
  });

  it('blanks the answer word when the answer is one word of the name', () => {
    expect(crosswordClue('approval gate', 'A gate that waits for approval.', 'APPROVAL')).toBe('A gate that waits for ___.');
  });

  it('leaves a definition alone when the term is not in it', () => {
    expect(crosswordClue('push', 'Sending local commits to a remote.')).toBe('Sending local commits to a remote.');
  });
});

describe('crosswordEntriesFromTerms', () => {
  it('drops unusable terms and duplicate answers', () => {
    const entries = crosswordEntriesFromTerms([
      term('git-commit', 'commit'),
      term('flow-commit', 'commit'),
      term('git-pr', 'PR (pull request)'),
      term('x-p95', 'p95'),
      term('git-merge', 'merge'),
    ]);
    expect(entries.map((e) => e.termId)).toEqual(['git-commit', 'git-pr', 'git-merge']);
    expect(entries[1]).toMatchObject({ answer: 'REQUEST', frame: 'pull ___' });
  });
});

describe('buildCrossword', () => {
  const gitWords = ['COMMIT', 'PUSH', 'BRANCH', 'MERGE', 'PULL', 'FETCH', 'CLONE', 'FORK', 'DIFF', 'STASH', 'REBASE', 'REMOTE', 'ORIGIN', 'HEAD', 'TAG'];

  it('builds a valid 5 to 8 word puzzle from a normal module', () => {
    const puzzle = buildCrossword(gitWords.map(entry), { seed: 'a' });
    expect(puzzle).not.toBeNull();
    expect(puzzle!.words.length).toBeGreaterThanOrEqual(5);
    expect(puzzle!.words.length).toBeLessThanOrEqual(8);
    assertValid(puzzle!);
  });

  it('gives the same puzzle for the same seed', () => {
    const a = buildCrossword(gitWords.map(entry), { seed: 'lesson-1' });
    const b = buildCrossword(gitWords.map(entry), { seed: 'lesson-1' });
    expect(a).toEqual(b);
  });

  it('stays valid across many seeds and word sets', () => {
    const sets = [
      gitWords,
      ['AGENT', 'LOOP', 'MEMORY', 'TOOLUSE', 'PROMPT', 'TOKEN', 'MODEL', 'CONTEXT', 'GROUNDING', 'ITERATION', 'GUARDRAIL', 'AGENTLOOP'],
      ['CONTINUOUS', 'CHERRYPICK', 'REPOSITORY', 'DEPLOYMENT', 'REBASE', 'COMMIT', 'ORIGIN', 'REMOTE', 'TAG'],
      ['DAX', 'MEASURE', 'COLUMN', 'TABLE', 'FILTER', 'SLICER', 'VISUAL', 'REPORT', 'MODEL'],
    ];
    let built = 0;
    for (const set of sets) {
      for (let s = 0; s < 40; s++) {
        const puzzle = buildCrossword(set.map(entry), { seed: `seed-${s}` });
        if (!puzzle) continue;
        built += 1;
        assertValid(puzzle);
      }
    }
    // The sweep must have actually checked puzzles, not skipped them all.
    expect(built).toBeGreaterThan(100);
  });

  describe('tricky word sets', () => {
    it('returns null when the words share no letters', () => {
      expect(buildCrossword(['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF'].map(entry), { seed: 'x' })).toBeNull();
    });

    it('handles words made of one repeated letter pattern without overlapping them', () => {
      const puzzle = buildCrossword(['ABAB', 'BABA', 'ABBA', 'BAAB', 'AABB', 'BBAA'].map(entry), { seed: 'x', minWords: 2 });
      expect(puzzle).not.toBeNull();
      assertValid(puzzle!);
    });

    it('handles a word that is a substring of another', () => {
      const puzzle = buildCrossword(['REBASE', 'BASE', 'SEA', 'EASE', 'BEAR', 'SABRE'].map(entry), { seed: 'x', minWords: 3 });
      expect(puzzle).not.toBeNull();
      assertValid(puzzle!);
    });

    it('drops duplicates and words that are too long or too short', () => {
      const puzzle = buildCrossword(
        [entry('COMMIT', 1), entry('COMMIT', 2), entry('ORCHESTRATION'), entry('CI'), entry('MERGE'), entry('TAG'), entry('REMOTE'), entry('ORIGIN')],
        { seed: 'x', minWords: 3 },
      );
      expect(puzzle).not.toBeNull();
      const answers = puzzle!.words.map((w) => w.answer);
      expect(new Set(answers).size).toBe(answers.length);
      expect(answers).not.toContain('ORCHESTRATION');
      expect(answers).not.toContain('CI');
      assertValid(puzzle!);
    });

    it('handles eight-letter words that fill the full width', () => {
      const puzzle = buildCrossword(
        ['FINETUNE', 'EMBEDDING'.slice(0, 8), 'TOKENIZE', 'INFERENC', 'TRAINING', 'NEURONET'].map(entry),
        { seed: 'wide', minWords: 2 },
      );
      expect(puzzle).not.toBeNull();
      assertValid(puzzle!);
    });

    it('runs words wider than the grid down, never across', () => {
      let sawLong = 0;
      for (let i = 0; i < 30; i++) {
        const entries = ['CONTINUOUS', 'CHERRYPICK', 'REPOSITORY', 'COMMIT', 'ORIGIN', 'REMOTE', 'CLONE', 'PUSH', 'STASH'].map(entry);
        // Requiring a long word forces one in. Left alone, the generator
        // prefers a compact puzzle and skips them.
        const puzzle = buildCrossword(entries, { seed: `long-${i}`, minWords: 3, requiredTermId: entries[i % 3]!.termId });
        expect(puzzle).not.toBeNull();
        assertValid(puzzle!);
        for (const w of puzzle!.words) {
          if (w.answer.length > CROSSWORD_MAX_COLS) {
            sawLong += 1;
            expect(w.direction).toBe('down');
          }
        }
      }
      expect(sawLong).toBeGreaterThanOrEqual(30);
      // A long required word still leads the puzzle.
      const entries = ['CONTINUOUS', 'COMMIT', 'ORIGIN', 'REMOTE', 'CLONE', 'STASH'].map(entry);
      const p = buildCrossword(entries, { seed: 'req', requiredTermId: entries[0]!.termId });
      expect(p?.words.some((w) => w.answer === 'CONTINUOUS' && w.direction === 'down')).toBe(true);
    });

    it('prefers a puzzle that fits a phone without scrolling', () => {
      const pool = ['DIFF', 'FORK', 'REQUEST', 'MERGE', 'FETCH', 'BRANCH', 'REBASE', 'CONFLICT', 'COMMIT', 'PUSH', 'CLONE', 'STASH', 'REMOTE', 'ORIGIN'];
      for (let i = 0; i < 20; i++) {
        const puzzle = buildCrossword(pool.map(entry), { seed: `fit-${i}` });
        expect(puzzle).not.toBeNull();
        expect(puzzle!.rows).toBeLessThanOrEqual(CROSSWORD_COMFORT_ROWS);
      }
    });

    it('returns null when there are too few usable words', () => {
      expect(buildCrossword(['COMMIT', 'MERGE'].map(entry), { seed: 'x' })).toBeNull();
      expect(buildCrossword([], { seed: 'x' })).toBeNull();
    });

    it('always includes the required term, or returns null', () => {
      for (let s = 0; s < 20; s++) {
        const entries = gitWords.map(entry);
        const required = entries[3]!;
        const puzzle = buildCrossword(entries, { seed: `r-${s}`, requiredTermId: required.termId });
        expect(puzzle).not.toBeNull();
        expect(puzzle!.words.some((w) => w.termId === required.termId)).toBe(true);
      }
      expect(buildCrossword(gitWords.map(entry), { seed: 'x', requiredTermId: 'missing' })).toBeNull();
      // A required word that crosses nothing cannot be placed with the rest.
      const lonely = [entry('ZZZ'), ...['COMMIT', 'MERGE', 'REMOTE', 'ORIGIN', 'CLONE'].map(entry)];
      const p = buildCrossword(lonely, { seed: 'x', requiredTermId: lonely[0]!.termId });
      expect(p).toBeNull();
    });
  });
});

describe('buildLessonCrossword', () => {
  const pool = ['commit', 'push', 'branch', 'merge', 'pull', 'fetch', 'clone', 'fork', 'diff', 'stash'].map((n) =>
    term(`git-${n}`, n),
  );

  it('uses only terms the learner has seen, plus the current term', () => {
    const seen = new Set(['git-push', 'git-branch', 'git-merge', 'git-fetch', 'git-clone', 'git-stash']);
    const puzzle = buildLessonCrossword({ primary: pool[0]!, pool, seenTermIds: seen, seed: 's' });
    expect(puzzle).not.toBeNull();
    for (const w of puzzle!.words) {
      expect(w.termId === 'git-commit' || seen.has(w.termId)).toBe(true);
    }
    expect(puzzle!.words.some((w) => w.termId === 'git-commit')).toBe(true);
    assertValid(puzzle!);
  });

  it('returns null when too few terms have been seen', () => {
    const puzzle = buildLessonCrossword({ primary: pool[0]!, pool, seenTermIds: new Set(['git-push']), seed: 's' });
    expect(puzzle).toBeNull();
  });

  it('returns null when the current term cannot be a crossword answer', () => {
    const puzzle = buildLessonCrossword({
      primary: term('x-p95', 'p95'),
      pool,
      seenTermIds: new Set(pool.map((t) => t.id)),
      seed: 's',
    });
    expect(puzzle).toBeNull();
  });
});
