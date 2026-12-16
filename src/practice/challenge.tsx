import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AnswerDraft } from './case-drafts';
import { Exhibit } from './evidence';
import { isCorrect, numberValue } from './progress';
import type { Challenge, Evidence } from './types';

export const primary = 'inline-flex min-h-[48px] items-center justify-center rounded-lg bg-accent-jargon-lo px-4 py-3 font-semibold text-text-primary hover:brightness-110 disabled:opacity-50';
export const quiet = 'inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-default px-4 py-2 text-sm font-semibold text-text-primary hover:bg-surface-card';
const field = 'w-full rounded-lg border border-border-default bg-surface-card px-4 py-3 text-base text-text-primary focus:border-accent-jargon-hi';

interface Props {
  q: Challenge;
  evidence: Evidence;
  onMiss: () => void;
  onNext: (missed: boolean) => void;
  last: boolean;
  onExplore?: () => void;
  initial?: AnswerDraft;
  onDraft?: (draft: AnswerDraft) => void;
}

export function Question({ q, evidence, onMiss, onNext, last, onExplore, initial, onDraft }: Props) {
  const [value, setValue] = useState(initial?.value ?? '');
  const [feedback, setFeedback] = useState<AnswerDraft['feedback']>(initial?.feedback);
  const [missed, setMissed] = useState(initial?.missed ?? false);
  const [checks, setChecks] = useState<number[]>(initial?.checks ?? []);
  const [reply, setReply] = useState(initial?.reply ?? '');
  const [showReply, setShowReply] = useState(initial?.showReply ?? false);
  useLayoutEffect(() => {
    onDraft?.({ value, feedback, missed, checks, reply, showReply });
  }, [value, feedback, missed, checks, reply, showReply, onDraft]);
  const feedbackBox = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const ready = q.kind === 'number' ? numberValue(value) !== null && (q.unit === '%' || !value.includes('%')) : !!value.trim();
  useEffect(() => {
    if (feedback) feedbackBox.current?.focus();
    else {
      form.current?.focus({ preventScroll: true });
      form.current?.scrollIntoView?.({ block: 'start' });
    }
  }, [feedback]);

  function submit() {
    if (!ready || feedback) return;
    if (q.kind === 'brief') return setFeedback('compare');
    if (isCorrect(q, value)) return setFeedback('correct');
    setFeedback('missed');
    setMissed(true);
    onMiss();
  }

  const retry = () => {
    if (q.kind !== 'brief') setValue('');
    else setChecks([]);
    setFeedback(undefined);
  };
  return <form ref={form} aria-labelledby="case-prompt" tabIndex={-1} className="grid min-w-0 scroll-mt-[214px] sm:scroll-mt-[164px] focus:outline-none gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)] lg:items-start lg:gap-8"
    onSubmit={e => { e.preventDefault(); submit(); }}>
    <div className="min-w-0 lg:sticky lg:top-[96px]"><Exhibit data={q.evidence ?? evidence} /></div>
    <div className="min-w-0 space-y-4">
      <h2 id="case-prompt" className="scroll-mt-[100px] text-xl font-semibold leading-snug focus:outline-none">{q.prompt}</h2>
      {q.kind === 'choice' && <fieldset aria-labelledby="case-prompt" disabled={!!feedback} className="space-y-2">
        {q.choices.map((c, i) =>
          <label key={i} className={'flex min-h-[48px] cursor-pointer items-start gap-3 rounded-lg border p-3 text-body ' +
            (value === String(i) ? 'border-accent-jargon-hi bg-accent-jargon/[0.12]' : 'border-border-default bg-surface-card hover:bg-surface-card-hi')}>
            <input type="radio" name="response" className="mt-1 h-4 w-4 shrink-0 accent-accent-jargon-hi"
              value={i} checked={value === String(i)} onChange={e => setValue(e.target.value)} />
            <span>{c.text}</span>
          </label>)}
      </fieldset>}
      {q.kind === 'number' && <label className="block">
        <span className="mb-2 block text-sm text-text-secondary">your answer in {q.unit}</span>
        <input className={field} value={value} inputMode="text" autoComplete="off" type="text" readOnly={!!feedback}
          spellCheck={false} onChange={e => setValue(e.target.value)} />
        {!ready && !!value && <span className="mt-2 block text-sm text-accent-vantage">enter a number with an optional minus sign or decimal point.</span>}
      </label>}
      {q.kind === 'brief' && <label className="block">
        <span className="mb-2 block text-sm text-text-secondary">your response · {onDraft ? 'unsaved edits stay in this tab' : 'drafts clear when you leave this question'}</span>
        <textarea className={field} rows={5} maxLength={4000} value={value} readOnly={!!feedback}
          onChange={e => setValue(e.target.value)} />
      </label>}
      {!feedback && <div>
        <button type="submit" className={primary + ' w-full'} disabled={!ready}>{q.kind === 'brief' ? 'compare my response' : 'check my answer'}</button>
        <details className="mt-2 text-sm">
          <summary className="min-h-[44px] cursor-pointer py-3 text-accent-jargon-hi">give me a hint</summary>
          <p>{q.hint}</p>
        </details>
      </div>}
      {feedback && <div ref={feedbackBox} tabIndex={-1} className="scroll-mt-[100px] space-y-3 rounded-xl border border-border-default p-4 focus:outline-none">
        {q.kind === 'brief' ? <>
          <h3 className="font-semibold">one possible response</h3>
          <p className="text-body">{q.example}</p>
          <p className="text-sm text-text-secondary">check your own work. mark what you included.</p>
          {q.criteria.map((c, i) => <label key={c} className="flex min-h-[44px] items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-accent-jargon-hi" checked={checks.includes(i)}
              onChange={e => setChecks(e.target.checked ? [...checks, i] : checks.filter(n => n !== i))} />{c}
          </label>)}
          <button type="button" className={quiet} onClick={retry}>revise my response</button>
          {q.followUp && <details open={!!initial?.reply} className="rounded-lg bg-bg-base px-3">
            <summary className="min-h-[48px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">take a follow-up question</summary>
            <label className="block space-y-3">
              <span className="block text-body">{q.followUp.prompt}</span>
              <textarea className={field} rows={4} maxLength={2000} value={reply} readOnly={showReply}
                onChange={e => setReply(e.target.value)} />
            </label>
            <div className="space-y-3 py-3" aria-live="polite">
              {showReply && <p className="text-body">{q.followUp.example}</p>}
              <button type="button" disabled={!reply.trim()} className={quiet + ' disabled:opacity-50'}
                onClick={() => setShowReply(!showReply)}>{showReply ? 'revise my reply' : 'compare my reply'}</button>
              <p className="text-sm text-text-secondary">optional rehearsal · you judge the trade-off</p>
            </div>
          </details>}
        </> : <>
          <h3 className="font-semibold" role="status">{feedback === 'correct' ? 'correct' : feedback === 'solution' ? 'worked answer' : 'try that again'}</h3>
          {feedback === 'missed'
            ? <p className="text-body">{q.kind === 'choice' ? q.choices[Number(value)]!.why : q.hint}</p>
            : <p className="text-body">{q.kind === 'choice' ? <>
              <strong>{q.choices[q.correct]!.text}</strong>{' '}{q.choices[q.correct]!.why}
            </> : <><strong>{q.answer} {q.unit}</strong>{' · '}{q.why}</>}</p>}
          {feedback === 'missed' && <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={retry}>try again</button>
            {onExplore && <button type="button" className={quiet} onClick={onExplore}>work it out visually</button>}
            <button type="button" className={quiet} onClick={() => setFeedback('solution')}>show the answer</button>
          </div>}
          {missed && <p className="text-sm text-text-secondary">you can revisit this question in practice</p>}
        </>}
        {feedback !== 'missed' && <button type="button" className={primary + ' w-full'}
          onClick={() => onNext(missed || (q.kind === 'brief' && checks.length !== q.criteria.length))}>
          {q.kind === 'brief' && checks.length !== q.criteria.length ? 'finish and revisit this response' : last ? 'finish case' : 'next question →'}
        </button>}
      </div>}
    </div>
  </form>;
}
