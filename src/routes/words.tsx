import { Link } from 'react-router-dom';
import { ErrorBoundary } from './error-boundary';
import { PATH_META } from '../lib/database.types';
import { GUIDED_PROGRAMS, GUIDED_PROGRAM_IDS } from '../lib/guided-programs';
import { programTermIds } from '../lib/plan';
import { useStudyData } from '../lib/use-study-data';

// Words (2026-12-08). Everything you can look up or pick by hand: search, the
// courses, every path, and the side doors that used to hide behind search.

const PAGE = 'mx-auto w-full max-w-md px-4 py-6 md:max-w-2xl lg:max-w-6xl lg:px-8 lg:py-8';
const EYEBROW = 'font-mono text-xs text-text-secondary';
const ROW =
  'flex min-h-[56px] flex-col justify-center rounded-xl border border-border-default bg-surface-card p-4 transition-colors hover:border-accent-jargon/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon';

const MORE: { to: string; label: string; detail: string }[] = [
  { to: '/mastered', label: 'mastered terms', detail: 'every term you know cold' },
  { to: '/spotted', label: 'spotted in the wild', detail: 'paste a transcript and see what you know' },
  { to: '/whats-new', label: "what's new", detail: 'terms added lately' },
  { to: '/atlas', label: 'concept atlas', detail: 'how the big ideas connect' },
];

function Meter({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="mt-3 flex items-center gap-3">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-border-default">
        <div className="h-full rounded-full bg-accent-jargon" style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono text-xs tabular-nums text-text-secondary">
        {done} of {total}
      </span>
    </div>
  );
}

export default function Words() {
  return (
    <ErrorBoundary>
      <WordsContent />
    </ErrorBoundary>
  );
}

function WordsContent() {
  const data = useStudyData();
  const picture = data.picture;

  if (data.status === 'loading') {
    return (
      <div className={PAGE} aria-busy="true" aria-label="loading words">
        <div className="h-[48px] animate-pulse rounded-xl border border-border-default bg-surface-card motion-reduce:animate-none" />
      </div>
    );
  }
  if (data.status === 'error' || !picture) {
    return (
      <div className={`${PAGE} text-center`}>
        <h1 className="text-base font-semibold text-text-primary">couldn't load your words</h1>
        <p className="mt-2 text-sm text-text-secondary">check your connection and try again.</p>
        <button
          type="button"
          onClick={data.reload}
          className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-accent-jargon/60 px-4 text-sm font-semibold text-accent-jargon-hi"
        >
          try again
        </button>
      </div>
    );
  }

  const paths = picture.activePaths.filter((p) => (picture.pathStats[p]?.total ?? 0) > 0);

  return (
    <div className={PAGE}>
      <h1 className="text-2xl font-semibold text-text-primary">words</h1>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event('jargon:open-search'))}
        className="mt-4 flex min-h-[48px] w-full items-center gap-3 rounded-xl border border-border-default bg-surface-card px-4 text-left text-sm text-text-secondary transition-colors hover:border-accent-jargon/60"
      >
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
          <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        look up any term
      </button>

      <h2 className={`${EYEBROW} mt-8`}>// courses</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {GUIDED_PROGRAM_IDS.map((id) => {
          const program = GUIDED_PROGRAMS[id];
          const ids = programTermIds(id);
          const done = ids.reduce((n, termId) => n + (picture.masteredIds.has(termId) ? 1 : 0), 0);
          return (
            <li key={id}>
              <Link to={`/program/${id}`} className={ROW}>
                <span className="text-xs text-accent-jargon-hi">{program.eyebrow}</span>
                <span className="mt-1 text-base font-semibold text-text-primary">{program.title}</span>
                <Meter done={done} total={ids.length} />
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className={`${EYEBROW} mt-8`}>// paths</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {paths.map((path) => {
          const stat = picture.pathStats[path]!;
          return (
            <li key={path}>
              <Link to={`/path/${path}`} className={ROW}>
                <span className="text-base font-semibold text-text-primary">{PATH_META[path].label}</span>
                <span className="mt-1 text-sm leading-snug text-text-secondary">{PATH_META[path].subtitle}</span>
                <Meter done={stat.mastered} total={stat.total} />
              </Link>
            </li>
          );
        })}
      </ul>

      <h2 className={`${EYEBROW} mt-8`}>// more</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {MORE.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className={ROW}>
              <span className="text-sm font-semibold text-text-primary">{item.label}</span>
              <span className="mt-1 text-xs text-text-secondary">{item.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
