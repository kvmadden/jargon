import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUserStore } from '../stores/user-store';
import { fetchPathTerms, fetchUserProgress, recordAnswer } from '../lib/data';
import { buildPracticeCrossword } from '../lib/crossword';
import type { TermRow, UserProgressRow } from '../lib/database.types';
import { isPathId, PATH_META } from '../lib/database.types';
import { PathGlyph } from '../components/path-glyph';
import { QuizCardCrossword, type CrosswordWordResult } from '../components/quiz-card-crossword';
import { ErrorBoundary } from './error-boundary';

export default function Crossword() {
  return (
    <ErrorBoundary>
      <CrosswordContent />
    </ErrorBoundary>
  );
}

/** Today's date in the learner's own time zone, so the daily puzzle turns over at their midnight. */
function localDay(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * /crossword/:pathId. A mini crossword from one path, on its own page. The
 * puzzle is the same all day for a given path (a reload does not reshuffle it)
 * until the learner asks for another. Each word solved is recorded as a review
 * of that term, for terms the learner has met before.
 */
function CrosswordContent() {
  const { pathId } = useParams<{ pathId: string }>();
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const validPath = isPathId(pathId) ? pathId : null;

  const [terms, setTerms] = useState<TermRow[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgressRow>>({});
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<CrosswordWordResult[] | null>(null);
  const [recorded, setRecorded] = useState(0);

  // Keyed on the id, not the user object. The auth store hands out a new
  // object on every token refresh, and that must not reload a puzzle mid-solve.
  const userId = user?.id;
  useEffect(() => {
    if (!userId || !validPath) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [t, p] = await Promise.all([fetchPathTerms(validPath), fetchUserProgress(userId)]);
        if (cancelled) return;
        setTerms(t);
        setProgress(p);
      } catch {
        if (!cancelled) setTerms([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, validPath]);

  // Built once per round from the progress loaded at that point. Recording the
  // results below updates `progress`, which must not rebuild the puzzle the
  // learner just finished.
  const built = useMemo(
    () =>
      loading || !validPath
        ? null
        : buildPracticeCrossword({ terms, progressByTermId: progress, seed: `${validPath}:${localDay()}:${round}` }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loading, validPath, terms, round],
  );

  async function handleComplete(wordResults: CrosswordWordResult[]) {
    setResults(wordResults);
    if (!user) return;
    const termById = new Map(terms.map((t) => [t.id, t] as const));
    const rows = await Promise.all(
      wordResults.map(async (r) => {
        const term = termById.get(r.termId);
        const prev = progress[r.termId];
        // A term the learner has not been taught yet keeps its first lesson.
        if (!term || !prev || (prev.correct_count ?? 0) + (prev.incorrect_count ?? 0) === 0) return null;
        try {
          const { row } = await recordAnswer({ userId: user.id, term, outcome: r.outcome, prev });
          return row;
        } catch {
          return null;
        }
      }),
    );
    const saved = rows.filter((row): row is UserProgressRow => row !== null);
    setRecorded(saved.length);
    if (saved.length > 0) {
      setProgress((prev) => {
        const next = { ...prev };
        for (const row of saved) next[row.term_id] = row;
        return next;
      });
    }
  }

  const backTo = validPath ? `/path/${validPath}` : '/home';
  const meta = validPath ? PATH_META[validPath] : null;

  return (
    <div className="min-h-screen flex flex-col bg-bg-base safe-top">
      <header className="sticky top-0 z-20 bg-bg-base/95 backdrop-blur border-b border-border-default px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(backTo)}
            className="w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-md flex items-center justify-center text-text-secondary text-lg active:bg-surface-card transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon"
            aria-label="back"
          >
            ‹
          </button>
          {validPath && meta && (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <PathGlyph path={validPath} active />
              <h1 className="text-base font-semibold text-text-primary truncate">{meta.label}</h1>
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 flex flex-col min-h-0 w-full max-w-2xl mx-auto">
        {!validPath ? (
          <p className="text-sm text-text-muted text-center p-8">unknown path</p>
        ) : loading ? (
          <p className="text-sm text-text-muted text-center p-8">loading…</p>
        ) : results ? (
          <main className="p-4">
            <p className="text-sm font-mono text-accent-jargon-hi">// crossword done</p>
            <h2 className="text-2xl font-semibold text-text-primary mt-2">
              {results.filter((r) => r.outcome === 'correct').length} of {results.length} first try
            </h2>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              {recorded > 0
                ? `${recorded} ${recorded === 1 ? 'term' : 'terms'} counted as reviewed and rescheduled.`
                : 'nothing was rescheduled. these terms have not come up in a lesson yet.'}
            </p>
            <ul className="flex flex-col gap-1 mt-6">
              {results.map((r) => {
                const term = terms.find((t) => t.id === r.termId);
                return (
                  <li key={r.termId}>
                    <button
                      type="button"
                      onClick={() => navigate(`/term/${r.termId}`)}
                      className="w-full bg-surface-card border border-border-default rounded-md px-3 min-h-[44px] flex items-center justify-between gap-3 text-left transition-colors hover:border-accent-jargon/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            r.outcome === 'correct' ? 'bg-accent-jargon' : r.outcome === 'partial' ? 'bg-accent-vantage' : 'bg-accent-triage'
                          }`}
                        />
                        <span className="text-sm text-text-primary truncate">{term?.term ?? r.termId}</span>
                      </span>
                      <span className="text-xs text-text-muted shrink-0">
                        {r.outcome === 'correct' ? 'first try' : r.outcome === 'partial' ? 'second try' : 'revealed'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-col gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  setResults(null);
                  setRecorded(0);
                  setRound((n) => n + 1);
                }}
                className="w-full bg-accent-jargon text-text-primary font-semibold text-sm rounded-lg py-3 min-h-[44px] active:bg-accent-jargon-lo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
              >
                another puzzle
              </button>
              <button
                type="button"
                onClick={() => navigate(backTo)}
                className="w-full bg-surface-card border border-border-default text-text-secondary font-medium text-sm rounded-lg py-3 min-h-[44px] active:bg-bg-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
              >
                back to {meta?.label ?? 'the path'}
              </button>
            </div>
          </main>
        ) : built ? (
          <QuizCardCrossword
            key={`${validPath}-${round}`}
            puzzle={built.puzzle}
            sourceLabel={built.includesUnseen ? 'includes terms you have not met yet' : 'terms you have met'}
            onComplete={handleComplete}
          />
        ) : (
          <main className="p-4">
            <h2 className="text-lg font-semibold text-text-primary">no puzzle here yet</h2>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              a crossword needs at least five terms whose names share letters. this path does not have enough.
            </p>
            <button
              type="button"
              onClick={() => navigate(backTo)}
              className="mt-4 bg-surface-card border border-border-default text-text-primary font-medium text-sm rounded-lg px-4 min-h-[44px] active:bg-bg-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon transition-colors"
            >
              back
            </button>
          </main>
        )}
      </div>
    </div>
  );
}
