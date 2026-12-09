import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  crosswordWordCells,
  type CrosswordPuzzle,
  type CrosswordWord,
} from '../lib/crossword';

/**
 * How one word went. `correct` means solved with no failed check, `partial`
 * means solved after at least one wrong fill, `wrong` means it was revealed.
 */
export interface CrosswordWordResult {
  termId: string;
  outcome: 'correct' | 'partial' | 'wrong';
}

interface Props {
  puzzle: CrosswordPuzzle;
  /** Small label above the grid, usually the path or module name. */
  sourceLabel: string;
  onComplete: (results: CrosswordWordResult[]) => void;
}

const cellKey = (r: number, c: number) => `${r},${c}`;

/**
 * Mini crossword card. Built for a phone held in one hand:
 *   - cells are sized from the viewport so an 8-column grid still gives 44pt cells
 *   - letters come from an on-screen bank of the puzzle's own letters, so the
 *     system keyboard never opens and the layout never jumps
 *   - the clue and the letter bank stay pinned to the bottom, under the thumb
 * A hardware keyboard works too (letters, backspace, arrows, tab).
 */
export function QuizCardCrossword({ puzzle, sourceLabel, onComplete }: Props) {
  const { words, rows, cols, solution } = puzzle;

  const [letters, setLetters] = useState<Record<string, string>>({});
  const [activeWord, setActiveWord] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [solved, setSolved] = useState<ReadonlySet<number>>(new Set());
  const [missed, setMissed] = useState<ReadonlySet<number>>(new Set());
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());
  const [shake, setShake] = useState<{ word: number; id: number } | null>(null);
  const finishedRef = useRef(false);

  const cellsByWord = useMemo(() => words.map((w) => crosswordWordCells(w)), [words]);

  /** cell → indexes of the words running through it. */
  const wordsAtCell = useMemo(() => {
    const map = new Map<string, number[]>();
    cellsByWord.forEach((cells, wi) => {
      for (const [r, c] of cells) {
        const k = cellKey(r, c);
        map.set(k, [...(map.get(k) ?? []), wi]);
      }
    });
    return map;
  }, [cellsByWord]);

  const numberAtCell = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of words) map.set(cellKey(w.row, w.col), w.number);
    return map;
  }, [words]);

  const lockedCells = useMemo(() => {
    const set = new Set<string>();
    for (const wi of solved) for (const [r, c] of cellsByWord[wi]!) set.add(cellKey(r, c));
    return set;
  }, [solved, cellsByWord]);

  const bank = useMemo(() => {
    const set = new Set<string>();
    for (const w of words) for (const ch of w.answer) set.add(ch);
    return Array.from(set).sort();
  }, [words]);

  const allSolved = solved.size === words.length;
  const word: CrosswordWord = words[activeWord]!;
  const activeCells = cellsByWord[activeWord]!;

  const selectWord = useCallback(
    (wi: number, at?: number) => {
      setActiveWord(wi);
      if (typeof at === 'number') {
        setCursor(at);
        return;
      }
      // Land on the first cell that still needs a letter.
      const cells = cellsByWord[wi]!;
      const firstOpen = cells.findIndex(([r, c]) => !letters[cellKey(r, c)]);
      setCursor(firstOpen === -1 ? 0 : firstOpen);
    },
    [cellsByWord, letters],
  );

  const stepWord = useCallback(
    (delta: 1 | -1) => {
      if (words.length === 0) return;
      // Prefer the next unsolved word, so the arrows skip finished clues.
      for (let i = 1; i <= words.length; i++) {
        const wi = (activeWord + delta * i + words.length * i) % words.length;
        if (!solved.has(wi)) {
          selectWord(wi);
          return;
        }
      }
    },
    [activeWord, selectWord, solved, words.length],
  );

  function tapCell(r: number, c: number) {
    if (allSolved) return;
    const k = cellKey(r, c);
    const through = wordsAtCell.get(k) ?? [];
    if (through.length === 0) return;
    const isCursorCell =
      through.includes(activeWord) &&
      activeCells[cursor]?.[0] === r &&
      activeCells[cursor]?.[1] === c;
    // Tapping the cell you are already on flips between across and down.
    const target =
      isCursorCell && through.length > 1
        ? through.find((wi) => wi !== activeWord)!
        : through.includes(activeWord)
          ? activeWord
          : (through.find((wi) => !solved.has(wi)) ?? through[0]!);
    const at = cellsByWord[target]!.findIndex(([rr, cc]) => rr === r && cc === c);
    selectWord(target, at);
  }

  /** After a letter lands, settle every word through that cell. */
  function settle(next: Record<string, string>, r: number, c: number) {
    const through = wordsAtCell.get(cellKey(r, c)) ?? [];
    const newlySolved: number[] = [];
    const newlyMissed: number[] = [];
    for (const wi of through) {
      if (solved.has(wi)) continue;
      const cells = cellsByWord[wi]!;
      const filled = cells.every(([rr, cc]) => !!next[cellKey(rr, cc)]);
      if (!filled) continue;
      const right = cells.every(([rr, cc], i) => next[cellKey(rr, cc)] === words[wi]!.answer[i]);
      if (right) newlySolved.push(wi);
      else newlyMissed.push(wi);
    }
    if (newlyMissed.length > 0) {
      setMissed((prev) => new Set([...prev, ...newlyMissed]));
      if (newlyMissed.includes(activeWord)) {
        setShake((prev) => ({ word: activeWord, id: (prev?.id ?? 0) + 1 }));
      }
    }
    if (newlySolved.length > 0) {
      const nextSolved = new Set([...solved, ...newlySolved]);
      setSolved(nextSolved);
      if (newlySolved.includes(activeWord) && nextSolved.size < words.length) {
        for (let i = 1; i <= words.length; i++) {
          const wi = (activeWord + i) % words.length;
          if (!nextSolved.has(wi)) {
            const cells = cellsByWord[wi]!;
            const firstOpen = cells.findIndex(([rr, cc]) => !next[cellKey(rr, cc)]);
            setActiveWord(wi);
            setCursor(firstOpen === -1 ? 0 : firstOpen);
            break;
          }
        }
      }
    }
    return newlySolved.includes(activeWord);
  }

  function typeLetter(ch: string) {
    if (allSolved) return;
    const cell = activeCells[cursor];
    if (!cell) return;
    const [r, c] = cell;
    const k = cellKey(r, c);
    if (lockedCells.has(k)) {
      // A crossing letter already locked in. Skip over it.
      if (cursor < activeCells.length - 1) setCursor(cursor + 1);
      return;
    }
    const next = { ...letters, [k]: ch };
    setLetters(next);
    const movedOn = settle(next, r, c);
    if (movedOn) return;
    // Advance to the next cell that still needs a letter.
    for (let i = cursor + 1; i < activeCells.length; i++) {
      const [rr, cc] = activeCells[i]!;
      if (!lockedCells.has(cellKey(rr, cc))) {
        setCursor(i);
        return;
      }
    }
  }

  function backspace() {
    if (allSolved) return;
    let i = cursor;
    const here = activeCells[i];
    if (!here) return;
    const hereKey = cellKey(here[0], here[1]);
    if (!letters[hereKey] || lockedCells.has(hereKey)) {
      // Nothing to clear here. Step back to the previous editable cell.
      i -= 1;
      while (i >= 0 && lockedCells.has(cellKey(activeCells[i]![0], activeCells[i]![1]))) i -= 1;
      if (i < 0) return;
    }
    const [r, c] = activeCells[i]!;
    const next = { ...letters };
    delete next[cellKey(r, c)];
    setLetters(next);
    setCursor(i);
  }

  function revealWord() {
    if (allSolved || solved.has(activeWord)) return;
    const next = { ...letters };
    activeCells.forEach(([r, c], i) => {
      next[cellKey(r, c)] = word.answer[i]!;
    });
    setLetters(next);
    setRevealed((prev) => new Set([...prev, activeWord]));
    // Revealing one word can finish a crossing word too. Settle every cell.
    const nextSolved = new Set(solved);
    // A crossing word the reveal finishes got its last letter for free, so it
    // is not a clean solve. It counts as solved with help (partial), not as
    // correct and not as revealed.
    const finishedByReveal: number[] = [];
    words.forEach((w, wi) => {
      if (nextSolved.has(wi)) return;
      const right = cellsByWord[wi]!.every(([r, c], i) => next[cellKey(r, c)] === w.answer[i]);
      if (right) {
        nextSolved.add(wi);
        if (wi !== activeWord) finishedByReveal.push(wi);
      }
    });
    if (finishedByReveal.length > 0) setMissed((prev) => new Set([...prev, ...finishedByReveal]));
    setSolved(nextSolved);
    if (nextSolved.size < words.length) {
      for (let i = 1; i <= words.length; i++) {
        const wi = (activeWord + i) % words.length;
        if (!nextSolved.has(wi)) {
          const cells = cellsByWord[wi]!;
          const firstOpen = cells.findIndex(([r, c]) => !next[cellKey(r, c)]);
          setActiveWord(wi);
          setCursor(firstOpen === -1 ? 0 : firstOpen);
          break;
        }
      }
    }
  }

  // Hardware keyboard, for desktop. The on-screen bank is the phone path.
  const handlersRef = useRef({ typeLetter, backspace, stepWord });
  handlersRef.current = { typeLetter, backspace, stepWord };
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handlersRef.current.typeLetter(e.key.toUpperCase());
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handlersRef.current.backspace();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        handlersRef.current.stepWord(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        handlersRef.current.stepWord(-1);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function finish() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onComplete(
      words.map((w, wi) => ({
        termId: w.termId,
        outcome: revealed.has(wi) ? 'wrong' : missed.has(wi) ? 'partial' : 'correct',
      })),
    );
  }

  // A tall puzzle can run past the pinned clue panel. Keep the cursor in view.
  const gridRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = gridRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [activeWord, cursor]);

  const cleanCount = words.filter((_, wi) => !revealed.has(wi) && !missed.has(wi)).length;
  const activeSet = new Set(activeCells.map(([r, c]) => cellKey(r, c)));
  const cursorCell = activeCells[cursor];
  const enumeration = word.enumeration.join(', ');
  // The bank fills whole rows of 7. Backspace takes whatever is left of the last row.
  const bankCells = Math.ceil((bank.length + 1) / 7) * 7;
  const backspaceSpan = bankCells - bank.length;

  return (
    <div className="flex-1 flex flex-col min-h-0" data-testid="crossword-card">
      <div className="px-4 pt-4">
        <p className="text-sm text-text-muted">{sourceLabel}</p>
        <div className="flex items-baseline justify-between gap-3 mt-1">
          <h2 className="text-xl font-semibold text-text-primary">mini crossword</h2>
          <p className="text-sm font-mono text-text-secondary tabular-nums" aria-live="polite">
            {solved.size} / {words.length}
          </p>
        </div>
      </div>

      {/* The grid. Cell size comes from the viewport: an 8-column puzzle on a
          390pt phone still gets 44pt cells (12pt side padding, no gaps), and it never grows past 48pt. A
          puzzle taller than the space above the clue panel scrolls here, and
          the auto margins center a short one without clipping a tall one. */}
      <div className="flex-1 flex px-3 py-4 min-h-0 overflow-y-auto">
        <div
          ref={gridRef}
          role="group"
          aria-label="crossword grid"
          className="grid gap-0 m-auto"
          style={{
            ['--cell' as string]: `min(48px, calc((100vw - 24px) / ${cols}))`,
            gridTemplateColumns: `repeat(${cols}, var(--cell))`,
            gridAutoRows: 'var(--cell)',
          }}
        >
          {Array.from({ length: rows * cols }, (_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const k = cellKey(r, c);
            if (!solution[r]![c]) return <div key={k} aria-hidden="true" />;
            const through = wordsAtCell.get(k) ?? [];
            const isLocked = lockedCells.has(k);
            const isActive = activeSet.has(k) && !allSolved;
            const isCursor = !allSolved && cursorCell?.[0] === r && cursorCell?.[1] === c;
            const wasRevealed = through.some((wi) => revealed.has(wi)) && isLocked;
            const shaking = shake && through.includes(shake.word) && isActive && !isLocked;
            let cls = 'bg-surface-card border-border-default text-text-primary';
            if (isLocked) {
              cls = wasRevealed
                ? 'bg-surface-card border-border-default text-text-secondary'
                : 'bg-accent-jargon/[0.18] border-accent-jargon/40 text-text-primary';
            }
            if (isActive && !isLocked) cls = 'bg-accent-jargon/[0.12] border-accent-jargon/40 text-text-primary';
            if (isCursor) cls += ' ring-2 ring-accent-jargon ring-inset';
            const num = numberAtCell.get(k);
            return (
              <button
                key={shaking ? `${k}-${shake!.id}` : k}
                type="button"
                data-cell=""
                onClick={() => tapCell(r, c)}
                aria-label={`row ${r + 1}, column ${c + 1}${letters[k] ? `, ${letters[k]}` : ', empty'}${isLocked ? ', solved' : ''}`}
                aria-pressed={isCursor}
                data-active-word={isActive ? 'true' : undefined}
                className={`relative flex items-center justify-center border rounded-sm font-mono text-xl font-medium uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon ${cls} ${shaking ? 'animate-shake-wrong motion-reduce:animate-none' : ''}`}
              >
                {num !== undefined && (
                  <span className="absolute top-1 left-1 text-2xs font-mono leading-none text-text-muted" aria-hidden="true">
                    {num}
                  </span>
                )}
                {letters[k] ?? ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pinned under the thumb: the clue, then either the letter bank or the result. */}
      <div className="sticky bottom-0 bg-bg-base border-t border-border-default px-4 pt-3 pb-4 safe-bottom">
        {allSolved ? (
          <div role="status" aria-live="polite">
            <p className="text-sm font-mono text-accent-jargon-hi">// solved</p>
            <p className="text-base text-text-primary mt-1">
              {cleanCount === words.length
                ? `all ${words.length} words, first try.`
                : `${cleanCount} of ${words.length} words without help.`}
            </p>
            <p className="text-sm text-text-secondary mt-1">
              each word counts as a review, so these terms are rescheduled.
            </p>
            <button
              type="button"
              onClick={finish}
              autoFocus
              className="w-full bg-accent-jargon text-text-primary font-semibold text-sm rounded-lg py-3 min-h-[44px] mt-4 inline-flex items-center justify-center gap-2 active:bg-accent-jargon-lo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
            >
              continue
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-stretch gap-2">
              <button
                type="button"
                onClick={() => stepWord(-1)}
                aria-label="previous clue"
                className="w-12 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-text-secondary text-lg active:bg-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
              >
                ‹
              </button>
              <div className="flex-1 min-w-0" aria-live="polite">
                <p className="text-2xs font-mono uppercase tracking-wider text-accent-jargon-hi truncate">
                  {word.number} {word.direction}
                  <span className="text-text-muted"> · {enumeration} letters</span>
                </p>
                {/* Four lines, fixed. Clues of any length leave the grid and the
                    letters where they are, and the rare longer clue scrolls. */}
                <p className="text-sm text-text-primary leading-snug mt-1 h-[5.5em] overflow-y-auto" data-testid="crossword-clue">
                  {word.frame && <span className="font-mono text-accent-jargon-hi">{word.frame}. </span>}
                  {word.clue}
                </p>
              </div>
              <button
                type="button"
                onClick={() => stepWord(1)}
                aria-label="next clue"
                className="w-12 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-text-secondary text-lg active:bg-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
              >
                ›
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mt-2" role="group" aria-label="letters">
              {bank.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => typeLetter(ch)}
                  aria-label={`letter ${ch}`}
                  className="min-h-[44px] rounded-md bg-surface-card border border-border-default text-text-primary font-mono text-base font-medium active:bg-accent-jargon/[0.18] active:border-accent-jargon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
                >
                  {ch}
                </button>
              ))}
              <button
                type="button"
                onClick={backspace}
                aria-label="delete letter"
                style={{ gridColumn: `span ${backspaceSpan} / span ${backspaceSpan}` }}
                className="min-h-[44px] rounded-md bg-surface-card border border-border-default text-text-secondary font-mono text-base active:bg-surface-card-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
              >
                ⌫
              </button>
            </div>

            <div className="flex justify-end mt-1">
              <button
                type="button"
                onClick={revealWord}
                className="min-h-[44px] px-3 text-sm text-text-secondary underline underline-offset-4 decoration-border-default active:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon rounded-md"
              >
                reveal this word
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
