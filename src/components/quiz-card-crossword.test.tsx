import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { QuizCardCrossword } from './quiz-card-crossword';
import { buildCrossword, crosswordWordCells, type CrosswordPuzzle } from '../lib/crossword';

function puzzle(): CrosswordPuzzle {
  const words = ['BRANCH', 'COMMIT', 'MERGE', 'REBASE', 'FETCH', 'CLONE', 'STASH'];
  const built = buildCrossword(
    words.map((answer) => ({ termId: `t-${answer.toLowerCase()}`, answer, clue: `clue for ${answer}`, enumeration: [answer.length] })),
    { seed: 'card-test' },
  );
  if (!built) throw new Error('fixture puzzle did not build');
  return built;
}

/** Solve the word the card is showing by tapping bank letters for its open cells. */
function solveActive(p: CrosswordPuzzle) {
  const clue = screen.getByTestId('crossword-clue').textContent ?? '';
  const word = p.words.find((w) => clue.includes(w.clue))!;
  const grid = screen.getByLabelText('crossword grid');
  crosswordWordCells(word).forEach(([r, c], i) => {
    const cell = grid.querySelector(`[aria-label^="row ${r + 1}, column ${c + 1},"]`)!;
    if (cell.getAttribute('aria-label')!.includes('empty')) {
      fireEvent.click(cell);
      fireEvent.click(screen.getByRole('button', { name: `letter ${word.answer[i]}` }));
    }
  });
  return word;
}

describe('QuizCardCrossword', () => {
  it('offers only the letters the puzzle uses, each at least 44px tall', () => {
    const p = puzzle();
    render(<QuizCardCrossword puzzle={p} onComplete={() => {}} />);
    const distinct = new Set(p.words.flatMap((w) => [...w.answer]));
    const letters = screen.getAllByRole('button', { name: /^letter / });
    expect(letters).toHaveLength(distinct.size);
    for (const b of [...letters, screen.getByRole('button', { name: 'delete letter' })]) {
      expect(b.className).toContain('min-h-[44px]');
    }
    // No text field: the system keyboard never opens, so the layout cannot jump.
    expect(document.querySelector('input, textarea, [contenteditable="true"]')).toBeNull();
  });

  it('reports every word as correct when solved cleanly', () => {
    const p = puzzle();
    const onComplete = vi.fn();
    render(<QuizCardCrossword puzzle={p} onComplete={onComplete} />);
    for (let i = 0; i < p.words.length && !screen.queryByText('// solved'); i++) solveActive(p);
    expect(screen.getByText('// solved')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /continue/ }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    const results = onComplete.mock.calls[0]![0];
    expect(results.map((r: { termId: string }) => r.termId).sort()).toEqual(p.words.map((w) => w.termId).sort());
    expect(results.every((r: { outcome: string }) => r.outcome === 'correct')).toBe(true);
  });

  it('marks a revealed word wrong and a refilled word partial', () => {
    const p = puzzle();
    const onComplete = vi.fn();
    render(<QuizCardCrossword puzzle={p} onComplete={onComplete} />);

    // Reveal the first word shown.
    const firstClue = screen.getByTestId('crossword-clue').textContent ?? '';
    const revealedWord = p.words.find((w) => firstClue.includes(w.clue))!;
    fireEvent.click(screen.getByRole('button', { name: 'reveal this word' }));

    // Fill the next word wrong once: every open cell gets a letter that is not its own.
    const clue = screen.getByTestId('crossword-clue').textContent ?? '';
    const missedWord = p.words.find((w) => clue.includes(w.clue))!;
    const grid = screen.getByLabelText('crossword grid');
    const bank = [...new Set(p.words.flatMap((w) => [...w.answer]))];
    crosswordWordCells(missedWord).forEach(([r, c], i) => {
      const cell = grid.querySelector(`[aria-label^="row ${r + 1}, column ${c + 1},"]`)!;
      if (cell.getAttribute('aria-label')!.includes('empty')) {
        fireEvent.click(cell);
        fireEvent.click(screen.getByRole('button', { name: `letter ${bank.find((ch) => ch !== missedWord.answer[i])}` }));
      }
    });
    expect(screen.queryByText('// solved')).toBeNull();

    for (let i = 0; i < p.words.length * 2 && !screen.queryByText('// solved'); i++) {
      const now = screen.getByTestId('crossword-clue').textContent ?? '';
      const w = p.words.find((x) => now.includes(x.clue))!;
      const cells = crosswordWordCells(w);
      // Overwrite every unlocked cell of the active word with the right letter.
      cells.forEach(([r, c], k) => {
        const cell = grid.querySelector(`[aria-label^="row ${r + 1}, column ${c + 1},"]`)!;
        if (!cell.getAttribute('aria-label')!.includes('solved') && !cell.getAttribute('aria-label')!.includes(`, ${w.answer[k]}`)) {
          fireEvent.click(cell);
          if (!(screen.getByTestId('crossword-clue').textContent ?? '').includes(w.clue)) fireEvent.click(cell);
          fireEvent.click(screen.getByRole('button', { name: `letter ${w.answer[k]}` }));
        }
      });
      if ((screen.queryByTestId('crossword-clue')?.textContent ?? '').includes(w.clue) && !screen.queryByText('// solved')) {
        fireEvent.click(screen.getByRole('button', { name: 'next clue' }));
      }
    }
    expect(screen.getByText('// solved')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /continue/ }));
    const results: Array<{ termId: string; outcome: string }> = onComplete.mock.calls[0]![0];
    expect(results.find((r) => r.termId === revealedWord.termId)!.outcome).toBe('wrong');
    expect(results.find((r) => r.termId === missedWord.termId)!.outcome).toBe('partial');
  });

  it('takes letters from a hardware keyboard', () => {
    const p = puzzle();
    render(<QuizCardCrossword puzzle={p} onComplete={() => {}} />);
    const clue = screen.getByTestId('crossword-clue').textContent ?? '';
    const word = p.words.find((w) => clue.includes(w.clue))!;
    fireEvent.keyDown(window, { key: word.answer[0]!.toLowerCase() });
    const [r, c] = crosswordWordCells(word)[0]!;
    expect(
      screen.getByLabelText('crossword grid').querySelector(`[aria-label^="row ${r + 1}, column ${c + 1}, ${word.answer[0]}"]`),
    ).not.toBeNull();
  });
});
