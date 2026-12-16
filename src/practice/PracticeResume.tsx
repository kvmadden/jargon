import { Link } from 'react-router-dom';
import { lastMix } from './analytics/pace-store';
import { lastSet } from './assessment/bookmarks';
import { readConceptResume } from './range/conceptResume';

// Keep Today independent of the vocabulary request and the question bank.
export function PracticeResume({ user, concepts = true }: { user: string; concepts?: boolean }) {
  const test = lastSet(user);
  const mix = lastMix(user);
  const path = concepts && readConceptResume(user);
  const links = [];
  if (test) links.push({ to: '/practice?challenge=1&resume=1', label: test.label });
  if (mix) links.push({ to: '/practice?mix=resume', label: mix.label });
  if (path) {
    const n = path.turn + Number(path.committed);
    const progress = path.continuous ? String(n) : n + ' of ' + path.ids.length;
    links.push({ to: '/practice?concepts=1', label: 'resume concepts · ' + progress + ' answered' });
  }
  if (!links.length) return null;
  return <nav aria-label="continue practice" className="rounded-xl border border-border-default bg-surface-card px-4 py-1">
    {links.map(({ to, label }) => <Link key={to} to={to}
      className="flex min-h-[48px] items-center justify-between gap-3 border-b border-border-default py-2 text-sm font-semibold text-accent-jargon-hi last:border-0">
      <span>{label}</span><span aria-hidden="true">→</span>
    </Link>)}
  </nav>;
}
