import { pathCases, trackFor } from './range/paths';
import type { PracticeEntryProps } from './entry';
import { routeForName } from './range/links';
import { WordPractice } from './range/WordPractice';
import { exampleForTerm, exampleUrl } from './analytics/examples';
import { carePath, interviewPath } from './study-path';
import { Link } from 'react-router-dom';
import { useUserStore } from '../stores/user-store';
import { cases, matches } from './catalog';
import { preferred, readPractice } from './progress';

// Surface a relevant case without changing the user's pinned course, due
// reviews or the study button. No empty placeholder for unrelated terms.
export default function PracticeSuggestion({ program, terms, termName, plan = false, words, peers }: PracticeEntryProps) {
  const user = useUserStore(state => state.user);
  if (!user) return null;
  const example = termName && !program ? exampleForTerm(termName) : undefined;
  const target = example?.id ?? (termName && !program
    ? (routeForName(termName) ?? routeForName(words?.[0]?.term ?? ''))?.id : undefined);
  const track = !program && !plan && words?.length && words.every(w => w.path === words[0].path)
    ? trackFor(words[0].path) : undefined;
  const related = track ? pathCases(track) : [];
  const specific = cases.filter(c => target ? c.id === target : matches(c, program, terms ?? (track ? words?.map(w => w.id) : undefined)));
  const pool = specific.length ? specific : cases.filter(c => related.includes(c.id));
  if (!pool.length && !words?.length && (terms || program)) return null;
  const progress = readPractice(user.id, cases);
  const next = preferred(pool, progress) ?? pool[0];
  const missed = cases.reduce((sum, c) => sum + (progress[c.id]?.missed.length ?? 0), 0);
  const browse = program && pool.length ? '/practice?course=' + program :
    track ? '/practice?track=' + track : '/practice';
  const keepTrack = track && next && related.includes(next.id) ? 'track=' + track : '';
  const go = keepTrack ? '/practice/' + next!.id + '?' + keepTrack + (termName ? '&example=1' : '') : example ? exampleUrl(example) : next ? '/practice/' + next.id + (program ? '?course=' + program : termName ? '?example=1' : '') : browse;

  return <section aria-label="applied practice" className="my-2 rounded-xl border border-border-default bg-surface-card px-4 py-3 text-text-primary">
    <div className="flex flex-wrap items-center justify-between gap-x-2">
      <h2 className="font-mono text-sm text-text-secondary">// practice</h2>
      <Link to={browse} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi">
        {program && pool.length ? 'course cases' : track ? 'related cases' : 'all cases'} →
      </Link>
    </div>
    {plan ? <Link className="block min-h-[48px] py-1" to="/practice?mix=1">
      <span className="block font-semibold">mix all subjects →</span>
      <span className="mt-1 block text-sm text-text-secondary">try a new situation, then change the evidence and see what happens</span>
    </Link> : next && <Link className="block min-h-[48px] py-1" to={go}>
      <span className="block font-semibold">{example?.action ?? next.title} →</span>
      <span className="mt-1 block text-sm text-text-secondary">{example ? 'interactive example' : !specific.length && termName ? 'related case' : progress[next.id]?.done ? 'practice again' : progress[next.id] ? 'resume' : 'try a case'} · {next.topic}</span>
    </Link>}
    {plan && <Link className="block min-h-[48px] py-2" to="/practice?concepts=1">
      <span className="block font-semibold">plan a five-concept review →</span>
      <span className="mt-1 block text-sm text-text-secondary">choose a path, practice missed ideas and explain a decision in your own words</span>
    </Link>}
    {plan && <Link to="/practice" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi">
      seven weeks in pharmacy →
    </Link>}
    {plan && <Link className="mt-2 block min-h-[48px] border-t border-border-default pt-3" to={carePath}>
      <span className="block font-semibold">managed care &amp; healthcare quality →</span>
      <span className="mt-1 block text-sm text-text-secondary">seven short cases · CPHQ practice and interview questions</span>
    </Link>}
    {plan && <Link className="mt-2 block min-h-[48px] border-t border-border-default pt-3" to={interviewPath}>
      <span className="block font-semibold">interview practice →</span>
      <span className="mt-1 block text-sm text-text-secondary">choose a role topic and try a one-minute answer</span>
    </Link>}
    {(!terms || (track && !termName)) && !plan && pool.length > 0 && <Link to={browse + (program || track ? '&' : '?') + 'mix=1'}
      className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi">
      {program ? 'mix course questions' : track ? 'mix related cases' : 'mix all subjects'} →
    </Link>}
    {!!words?.length && <WordPractice key={JSON.stringify([user.id, ...words.map(w => w.id)])}
      words={words} user={user.id} peers={peers} />}
    {missed > 0 && !terms && <Link to="/practice?review=1" className="inline-flex min-h-[44px] items-center text-sm text-accent-jargon-hi">
      revisit missed questions ({missed}) →
    </Link>}
  </section>;
}
