import { ChangeDetail } from './range/ChangeDetail';
import { useEffect, useRef, useState } from 'react';
import { explain, lenses, pastExplanations, watchExplanations, type Result, type Subject } from './translation';
import { EXAMPLE_LESSONS } from './analytics/example-lessons';
import type { Word } from './range/WordPractice';
import type { PracticeCase } from './types';

const chip = 'min-h-[44px] rounded-lg border border-border-default px-3 py-2 text-sm font-medium';
const chosen = ' border-accent-jargon-hi bg-accent-jargon/[0.14] text-accent-jargon-hi';

function Explanation({ user, subject }: { user: string; subject: Subject }) {
  const offline = user === 'offline';
  const interactive = subject.id.startsWith('case:example-');
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(() => pastExplanations(user,subject.id));
  const [lens, setLens] = useState<number | null>(past[0]?.lens ?? null);
  const [response, setResponse] = useState<Result | null>(null);
  const [working, setWorking] = useState(false);
  const [rehearse, setRehearse] = useState(false);
  const [uncover, setUncover] = useState(false);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    const unsubscribe = watchExplanations(() => setPast(pastExplanations(user,subject.id)));
    return () => { active.current = false; unsubscribe(); };
  }, [user,subject.id]);

  async function choose(i: number) {
    if (working) return;
    setLens(i);
    setResponse(null);
    setRehearse(false);
    setUncover(false);
    if (past.some(q => q.lens === i)) return;
    setWorking(true);
    const result = await explain(user,subject,i);
    if (!active.current) return;
    setWorking(false);
    setPast(pastExplanations(user,subject.id));
    setResponse(result);
  }
  const selected = lens ?? past[0]?.lens;
  const saved = past.find(q => q.lens === selected);
  // A stale in-memory copy must not bring back an archived answer.
  const text = saved?.text || (!response?.saved ? response?.text : undefined);
  const source = <div className="space-y-2 text-sm leading-relaxed">
    <p><strong>{subject.label}</strong> · {subject.meaning}</p>
    {subject.example && subject.example !== subject.meaning && <p className="border-l-2 border-accent-jargon pl-3">{subject.example}</p>}
    {subject.why && subject.why !== subject.meaning && <p className="text-text-secondary">{subject.why}</p>}
  </div>;

  return <details onToggle={e => setOpen(e.currentTarget.open)} className="my-2 min-w-0 rounded-xl border border-border-default bg-surface-card px-3 text-left font-sans normal-case text-text-primary">
    <summary className="min-h-[46px] cursor-pointer py-3 text-sm font-semibold text-accent-jargon-hi">
      {interactive
        ? offline ? 'how this example works' : past.length ? 'revisit the AI explanation for this example' : 'explain this example with AI'
        : offline ? 'in everyday words' : past.length ? 'revisit your AI explanation' : 'explain with AI'}
    </summary>
    {open && <div className="space-y-3 pb-3 [overflow-wrap:anywhere]">
      {!offline && <>
        <p className="text-sm text-text-secondary">{interactive
          ? 'Choose an angle for the fixed example below. Your slider settings and answers stay out of the AI request.'
          : 'Choose an angle. New explanations use the lesson and a preset question.'} Saved answers stay in questions on this device.</p>
        <div className="flex flex-wrap gap-2">{lenses.map(([label],i) =>
          <button type="button" key={label} className={chip + (lens === i ? chosen : '')} disabled={working}
            aria-pressed={i === selected} onClick={() => void choose(i)}>{label}{past.some(q => q.lens === i) ? ' · saved' : ''}</button>)}</div>
      </>}
      {working && <p role="status" className="text-sm">preparing an explanation… you can keep studying.</p>}
      {!saved && response && response.status !== 'ready' && <p role="status" className="text-sm text-text-secondary">
        {response.status === 'queued' ? 'No AI answer came back. The question is saved for retry.' : 'AI is unavailable. You can still use the original lesson.'}
      </p>}
      {rehearse && <div className="rounded-lg bg-bg-base p-3 text-sm leading-relaxed">
        <p>Explain <strong>{subject.label}</strong> to a new teammate. Give one example, then name a detail that would change your answer.</p>
        {!uncover && <button type="button" className={chip + chosen + ' mt-2'} onClick={() => setUncover(true)}>compare with the lesson</button>}
      </div>}
      {(!rehearse || uncover) && <>
        {text && <div role="status" className="space-y-1 border-l-2 border-accent-jargon pl-3">
          <p className="text-sm text-accent-jargon-hi">AI explanation · {saved ? 'saved' : 'this session'} · check against the lesson</p>
          <p className="whitespace-pre-line text-base leading-relaxed">{text}</p>
        </div>}
        {text && !uncover
          ? <details><summary className="min-h-[44px] cursor-pointer py-3 text-sm font-semibold">original lesson</summary>{source}</details>
          : source}
        {uncover && <p className="text-sm text-text-secondary">Did you keep the same meaning and conditions? Try explaining it with a different example.</p>}
      </>}
      {!interactive && (!rehearse || uncover) && (subject.id.startsWith('case:')
        ? <ChangeDetail caseIds={[subject.id.slice(5).replace(/^example-/,'')]} />
        : <ChangeDetail termIds={[subject.id]} />)}
      <button type="button" className={chip} onClick={() => {setRehearse(!rehearse); setUncover(false);}}>
        {rehearse ? 'back to explanation' : 'try saying it yourself'}
      </button>
    </div>}
  </details>;
}

export function ExplainTerm({ term, user }: { term: Word; user: string }) {
  if (!user || !term?.term || !term.id) return null;
  return <Explanation key={JSON.stringify([user,term.id])} user={user} subject={{
    id: term.id, label: term.term, path: term.path, meaning: term.one_line_definition,
    example: term.example_in_sentence ?? undefined, why: term.why_it_matters ?? undefined,
  }} />;
}

export function ExplainCase({ item, user }: { item?: PracticeCase; user?: string }) {
  if (!user || !item) return null;
  return <Explanation key={JSON.stringify([user,item.id])} user={user} subject={{
    id: 'case:' + item.id, label: item.title, meaning: item.concept, example: item.example, why: item.takeaway,
  }} />;
}

// Accept only the parent catalog ID. The illustrated lesson, cache and
// question are independent of the case and of the current chart state.
export function ExplainExample({ id, user }: { id: string; user?: string }) {
  const lesson = EXAMPLE_LESSONS.find(entry => entry.id === 'example-' + id);
  if (!user || !lesson) return null;
  return <Explanation key={JSON.stringify([user,lesson.id])} user={user} subject={{
    id: 'case:' + lesson.id, label: lesson.title, meaning: lesson.concept,
    example: lesson.example, why: lesson.takeaway,
  }} />;
}
