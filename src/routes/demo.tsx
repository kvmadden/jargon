import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PronounceButton } from '../components/pronounce-button';
import { Wordmark } from '../components/wordmark';
import { demoLinks } from '../lib/demo-links';
import { TERM } from '../lib/showcase-content';
import { ConceptStep } from '../practice/range/ConceptStep';
import { Limits } from '../practice/analytics/variation';

// The full practice bank is only needed when someone asks for another case.
const Decisions = lazy(() => import('../practice/analytics/AnotherCase').then(m => ({ default: m.Decisions })));

const examples = [
  {
    label: 'elevator', start: 'call the elevator', repeat: 'press again', action: 'press', result: 'call',
    prompt: 'You’re in the lobby. The elevator is slow. What happens if you press the up button again?',
    why: 'The button lights up when the call is registered. While it’s lit, another press leaves one call waiting.',
  },
  {
    label: 'shopping', start: 'simulate checkout', repeat: 'retry payment', action: 'attempt', result: 'charge',
    prompt: 'Checkout freezes after you tap pay. What happens if you retry with the same payment ID?',
    why: 'The shop recognizes the payment ID and returns the original receipt. A new order would get a different ID.',
  },
  {
    label: 'work orders', start: 'report the leak', repeat: 'resend report', action: 'send', result: 'ticket',
    prompt: 'You reported a leak, but the confirmation never arrived. Send the same report again.',
    why: 'The desk matches the report number to the open ticket. Maintenance still has one leak to fix.',
  },
];

const primary = 'min-h-[48px] w-full rounded-lg bg-accent-jargon-hi px-4 py-3 font-semibold text-bg-base hover:underline';
const link = 'inline-flex min-h-[44px] items-center justify-center text-sm font-semibold text-accent-jargon-hi hover:underline';
const panel = 'space-y-4 rounded-xl border border-border-default bg-surface-card p-4 sm:p-6';

function Everyday({ onPractice }: { onPractice: () => void }) {
  const [index, choose] = useState(0);
  const [count, press] = useState(0);
  const next = useRef<HTMLButtonElement>(null);
  const row = examples[index];
  const complete = count > 1;
  useEffect(() => {
    if (complete) next.current?.scrollIntoView?.({ block: 'nearest' });
  }, [complete]);
  return <>
    <div role="group" aria-label="pick a familiar example" className="flex gap-1 rounded-xl bg-surface-card p-1">
      {examples.map(({ label }, i) => <button type="button" key={label} aria-pressed={i === index}
        className={'min-h-[44px] flex-1 rounded-lg px-1 text-sm font-medium ' + (i === index
          ? 'bg-bg-base text-accent-jargon-hi ring-1 ring-border-default' : 'text-text-secondary')}
        onClick={() => { if (index !== i) { choose(i); press(0); } }}>{label}</button>)}
    </div>
    <section className={panel} aria-label={row.label}>
      <p className="leading-relaxed">{row.prompt}</p>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-bg-base px-3 py-4 text-center font-mono text-sm" role="status" aria-atomic="true">
        <span className="flex flex-col gap-1">
          <b className="text-4xl font-medium tabular-nums">{count}</b>{' '}
          {row.action}{count !== 1 && (row.action === 'press' ? 'es' : 's')}
        </span>
        <svg width="48" height="36" viewBox="0 0 48 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"
          className={count ? 'text-accent-jargon-hi' : 'text-text-muted'}>
          {[18, 7, 29].map((y, i) => <path key={y} d={'M6 ' + y + ' C22 ' + y + ' 18 18 39 18'} opacity={count > i ? 1 : .22} />)}
          <path d="m33 12 6 6-6 6" />
        </svg>
        <span className={'flex flex-col gap-1 ' + (count ? 'text-accent-jargon-hi' : 'text-text-secondary')}>
          <b className="text-4xl font-medium">{count ? 1 : 0}</b>{' '}{row.result}{count === 0 && 's'}
        </span>
      </div>
      <button type="button" className={complete ? link + ' w-full border border-border-default rounded-lg' : primary}
        onClick={() => press(n => n + 1)}>{count ? row.repeat : row.start}</button>
      {count === 1 && <p className="text-sm text-text-secondary">Try it again. Watch the number on the right.</p>}
      {complete && <div aria-live="polite" className="space-y-3 leading-relaxed">
        <p>{row.why}</p>
        <p><strong className="text-accent-jargon-hi">That’s {TERM.term}.</strong> {TERM.oneLine}</p>
      </div>}
    </section>
    {complete && <button ref={next} type="button" className={primary + ' scroll-mb-4'} onClick={onPractice}>check my understanding</button>}
  </>;
}

export default function Demo() {
  const { search } = useLocation();
  const links = demoLinks(search);
  const [quality, setQuality] = useState(links.quality);
  const [practice, setPractice] = useState(false);
  const [round, setRound] = useState(0);
  const [retry, setRetry] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const [answered, setAnswered] = useState(false);
  const revisit = useRef(false);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView?.({ block: 'start' });
  }, [quality, practice, round]);
  useEffect(() => {
    if (answered) feedback.current?.querySelector('[role="status"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [answered]);
  function open(next: boolean, questions = false) {
    setQuality(next);
    setPractice(questions);
    setRetry(false);
    revisit.current = false;
    setAnswered(false);
    setRound(0);
  }
  return <div ref={top} className="min-h-[100dvh] bg-bg-base text-text-primary safe-top safe-bottom">
    <header className="border-b border-border-default">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <Link className="inline-flex min-h-[44px] items-center" aria-label="Jargon home" to={links.home}><Wordmark showDot size={22} /></Link>
        <Link className={link} to={links.signIn}>member sign in</Link>
      </div>
    </header>
    <main className="mx-auto max-w-xl space-y-4 px-4 pb-8 pt-4 [overflow-wrap:anywhere] sm:pt-8">
      <div>
        <p className="font-mono text-xs text-accent-jargon-hi">{quality ? 'CPHQ · data analysis' : 'systems'} · {practice ? 'practice' : 'sample lesson'}</p>
        <div className="mt-1 flex items-center gap-2">
          <h1 ref={title} tabIndex={-1} className="text-3xl font-semibold leading-tight tracking-tight outline-none sm:text-4xl">
            {practice ? 'Your turn' : quality ? 'control limits' : TERM.term}
          </h1>
          {!practice && !quality && <PronounceButton text={TERM.term} />}
        </div>
        {!quality && !practice && <p className="mt-1 font-mono text-sm text-text-secondary">/ {TERM.pronunciation} /</p>}
      </div>
      {practice ? <>
        <section ref={feedback} className={panel} aria-label="practice question">
          {quality ? <Suspense fallback={<p>Loading practice…</p>}><Decisions topic="limits" /></Suspense>
            : <ConceptStep id="sys-idempotent" key={round} count={round} offset={0} retry={retry} single
                onDone={missed => { revisit.current = missed; setAnswered(true); }}
                onNext={() => { setRetry(revisit.current); setAnswered(false); setRound(n => n + 1); }} />}
        </section>
        <button className={link} type="button" onClick={() => open(quality)}>← back to the example</button>
      </> : quality ? <>
        <section className={panel} aria-label="control chart"><Limits /></section>
        <button type="button" className={primary} onClick={() => open(true, true)}>try a practice question</button>
      </> : <Everyday onPractice={() => open(false, true)} />}
      <footer className="flex flex-wrap items-center justify-between gap-x-4 border-t border-border-default pt-1">
        <button className={link} type="button" onClick={() => open(!quality)}>{quality ? 'try a tech term' : 'try a CPHQ lesson'}</button>
        <span className="text-xs text-text-secondary">Practice here stays on this page.</span>
      </footer>
    </main>
  </div>;
}
