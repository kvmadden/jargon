import { ChangeDetail } from './ChangeDetail';
import { PathPlan } from './PathPlan';
import { PATH_META } from '../../lib/database.types';
import type { Word } from './WordPractice';
import { useState } from 'react';
import { GUIDED_PROGRAMS, type GuidedProgramId } from '../../lib/guided-programs';
import { SCENARIOS, scenarioForTermId } from '../../lib/scenario-content';
import { getTranscript } from '../../lib/transcript-content';
import { firstPracticeWord, Round } from './WordPractice';
import { bookmarkedCourses, readConceptResume, saveConceptResume, type ConceptResume } from './conceptResume';

const guidedCourses = Object.values(GUIDED_PROGRAMS).map(p => ({
  id: p.id as string, title: p.id === 'agentic-era-operator' ? 'AI at work' : p.title,
  ids: p.modules.flatMap(m => [...m.termIds]),
}));
const guided = new Set(guidedCourses.flatMap(c => c.ids));
const other = SCENARIOS.map(s => s.termId).filter(id => !guided.has(id));
const development = (id: string) => /^(ai|aid|cc)-/.test(id);
const fallback = [{ id: 'assistants', title: 'AI tools and assistants', ids: other.filter(development) },
  { id: 'delivery', title: 'software delivery and systems', ids: other.filter(id => !development(id)) }];

type Props = { user: string; program?: GuidedProgramId; vocabulary?: readonly Word[] };

export default function ConceptStudy(props: Props) {
  return <StudyPaths key={JSON.stringify([props.user, props.program])} {...props} />;
}

function StudyPaths({ user, program, vocabulary = [] }: Props) {
  const index = new Map(vocabulary.map(t => [t.id,t]));
  const extended = new Map<string,{ id: string; title: string; ids: string[] }>();
  for (const t of vocabulary) {
    if (!t.path || guided.has(t.id) || !t.term?.trim() || !t.one_line_definition?.trim()) continue;
    if (!extended.has(t.path)) extended.set(t.path, { id:t.path, title: PATH_META[t.path]?.label ?? t.path, ids:[] });
    extended.get(t.path)!.ids.push(t.id);
  }
  const paths = [...extended.values()].sort((a,b) => a.title.localeCompare(b.title));
  const courses = [...guidedCourses, ...(paths.length ? paths : fallback)];
  const [course, setCourse] = useState(() => program ?? readConceptResume(user)?.course ?? courses[0].id);
  const list = courses.find(c => c.id === course) ?? courses[0];
  const paused = bookmarkedCourses(user);
  const words = list.ids.map(id => {
    const row = index.get(id);
    if (row) return row;
    const chat = getTranscript(id)!;
    return { id, term: chat.options[chat.correctIndex], one_line_definition: scenarioForTermId(id)!.why! };
  });
  return <div className="mx-auto max-w-xl space-y-3 py-2">
    {!program && <select aria-label="choose a group of concepts" value={list.id} onChange={e => setCourse(e.target.value)}
      className="min-h-[48px] w-full rounded-lg border border-border-default bg-surface-card px-3 text-base">
      {courses.map(c => <option key={c.id} value={c.id}>{c.title} · {c.ids.length}{c.id !== list.id && paused.has(c.id) && ' · paused'}</option>)}
    </select>}
    <StudySession key={JSON.stringify([user,list.id])} words={words} user={user} course={list.id} />
  </div>;
}

function StudySession({ user, words, course }: { user: string; words: Word[]; course: string }) {
  const index = new Map(words.map(w => [w.id, w]));
  const [saved, setSaved] = useState(() => readConceptResume(user, course));
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const [finished, setFinished] = useState<{ size: number; retry: string[]; continuous: boolean }>();
  const [size, setSize] = useState(() => saved && !saved.continuous ? saved.ids.length : 5);
  function checkpoint(next?: ConceptResume) {
    setSaved(next);
    setFailed(!saveConceptResume(user, course, next));
  }
  function begin(selection: string[] | 'continuous') {
    const continuous = selection === 'continuous';
    const ids = continuous ? words.map(w => w.id) : selection;
    if (!ids.length) return;
    if (!continuous) setSize(ids.length);
    setFinished(undefined);
    checkpoint({ course, ids, continuous, turn: 0, current: continuous ? firstPracticeWord(words, user) : ids[0],
      last: '', retry: [], committed: false });
    setActive(true);
  }
  function finish() {
    if (!saved) return;
    const count = saved.turn + Number(saved.committed);
    setFinished(count ? { size: count, retry: saved.retry, continuous: saved.continuous } : undefined);
    checkpoint();
    setActive(false);
  }
  const warning = failed && <p role="alert" className="text-sm">this browser couldn’t save the bookmark. keep this path open to keep your place.</p>;
  const action = 'min-h-[44px] text-sm font-semibold text-accent-jargon-hi';
  if (saved && saved.ids.some(id => !index.has(id))) {
    return <div className="space-y-2">
      <p>some concepts in this set aren’t available here. try again when the full path loads or keep your results and start fresh.</p>
      <button type="button" className={action} onClick={() => { checkpoint(); setActive(false); }}>clear this bookmark</button>
      {warning}
    </div>;
  }
  if (saved && active) {
    return <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" className={action} onClick={() => setActive(false)}>
          <svg aria-hidden="true" className="mr-1 inline-block align-middle" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <rect x="2" y="1" width="3" height="12" rx="1" />
            <rect x="9" y="1" width="3" height="12" rx="1" />
          </svg>pause
        </button>
        {!failed && <span className="text-xs text-text-secondary">place saved on this device</span>}
      </div>
      {warning}
      <Round user={user} words={saved.ids.map(id => index.get(id)!)} peers={words}
        complete={saved.continuous ? undefined : finish} resume={saved} onCheckpoint={checkpoint} />
    </div>;
  }
  if (saved) {
    const count = saved.turn + Number(saved.committed);
    return <section aria-label="paused practice" className="space-y-2 rounded-xl bg-bg-base p-3">
      <p className="font-semibold">paused · {saved.continuous ? 'continuous practice' : count + ' of ' + saved.ids.length + ' answered'}</p>
      <p className="text-sm text-text-secondary">{saved.continuous && count + ' answered · '}{saved.retry.length} to revisit
        {saved.committed && ' · last answer recorded'}</p>
      {warning}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className={action + ' rounded-lg border border-accent-jargon-hi px-3'}
          onClick={() => { checkpoint(saved); setActive(true); }}>resume →</button>
        <button type="button" className="min-h-[44px] text-sm text-text-secondary" onClick={finish}>
          {count ? 'finish here' : 'end set'}
        </button>
      </div>
    </section>;
  }
  return <>
    {warning}
    {finished && <div role="status" className="space-y-2 rounded-xl bg-bg-base p-3 text-sm">
      <p>{finished.size} practiced · {finished.retry.length} {finished.continuous ? 'to revisit' : 'missed or guessed'}</p>
      {!!finished.retry.length && <>
        <p>{finished.retry.slice(0, 10).map(id => index.get(id)?.term).join(' · ')}
          {finished.retry.length > 10 && ' · +' + (finished.retry.length - 10) + ' more'}</p>
        <button type="button" onClick={() => begin(finished.retry.slice(0, 10))}
          className={action}>{finished.retry.length > 10 ? 'retry the first 10 →' : 'retry in another format →'}</button>
      </>}
    </div>}
    <PathPlan words={words} user={user} initialSize={size} onStart={begin} />
    <ChangeDetail termIds={words.map(w=>w.id)} onPractice={id=>begin([id])} />
    <button type="button" className="min-h-[44px] text-sm text-text-secondary" onClick={()=>begin('continuous')}>
      practice continuously →
    </button>
  </>;
}
