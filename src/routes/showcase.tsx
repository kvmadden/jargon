import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Wordmark } from '../components/wordmark';
import { PronounceButton } from '../components/pronounce-button';
import { ErrorBoundary } from './error-boundary';
import {
  CRITERIA,
  DRAFT_ONE,
  DRAFT_TWO,
  PERSON,
  STEPS,
  SWAP,
  TERM,
  VERDICT_ONE,
  VERDICT_TWO,
  failures,
  type Verdict,
} from '../lib/showcase-content';

/**
 * /showcase: a public, no-sign-in replay of one personalized explanation.
 *
 * a made-up person, one real term, the writer's first draft, the checker
 * sending it back, the rewrite, and the card that ships. nothing here reads an
 * account, a session or the database, and nothing calls the writer or the
 * checker. the content lives in lib/showcase-content.ts.
 *
 * Kevin, 12/1: every step fits one screen at 1440x900 and 390x844 with no
 * scrolling, and shows one focal thing.
 */
export default function Showcase() {
  return (
    <ErrorBoundary>
      <ShowcaseContent />
    </ErrorBoundary>
  );
}

function stepFromParam(value: string | null): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= STEPS.length ? n - 1 : 0;
}

function ShowcaseContent() {
  const [params, setParams] = useSearchParams();
  const index = stepFromParam(params.get('step'));
  const step = STEPS[index].id;
  const stageRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  const go = (next: number) => {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, next));
    setParams(clamped === 0 ? {} : { step: String(clamped + 1) }, { replace: true });
  };

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (stageRef.current) stageRef.current.scrollTop = 0;
    stageRef.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') go(index + 1);
      if (event.key === 'ArrowLeft') go(index - 1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const isLast = index === STEPS.length - 1;

  return (
    <div
      className="flex h-[100dvh] flex-col overflow-hidden bg-bg-base text-text-primary safe-top safe-bottom"
      data-testid="showcase"
      data-step={step}
    >
      <header className="shrink-0 border-b border-border-default">
        <div className="mx-auto flex w-full max-w-[1280px] items-center gap-3 px-4 py-1 md:gap-4 md:px-8 md:py-2">
          <div className="shrink-0">
            <Link
              to="/"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-md text-accent-jargon focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon"
              aria-label="Jargon home"
            >
              <Wordmark size={22} showDot />
            </Link>
            <p className="font-mono text-xs text-text-secondary">case study · {index + 1}/{STEPS.length}</p>
          </div>
          <Stepper index={index} onPick={go} />
        </div>
      </header>

      <main
        ref={stageRef}
        tabIndex={-1}
        className="mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col gap-3 overflow-y-auto px-4 py-3 focus:outline-none md:gap-6 md:px-8 md:py-6"
        aria-live="polite"
        data-testid="showcase-stage"
      >
        {step === 'meet' && <MeetStep />}
        {step === 'draft' && <DraftStep />}
        {step === 'check' && <CheckStep />}
        {step === 'rewrite' && <RewriteStep />}
        {step === 'ship' && <ShipStep />}
      </main>

      <nav className="shrink-0 border-t border-border-default" aria-label="replay steps">
        <div className="mx-auto flex w-full max-w-[1280px] items-center gap-3 px-4 py-2 md:px-8 md:py-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="min-h-[48px] rounded-md border border-border-default px-4 text-sm text-text-secondary transition-colors hover:text-text-primary disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon"
          >
            Back
          </button>
          <div className="flex flex-1 justify-center">
            <Link to="/demo" className="inline-flex min-h-[44px] items-center text-center text-sm font-semibold text-accent-jargon-hi hover:underline">try a lesson</Link>
          </div>
          {isLast ? (
            <button
              type="button"
              onClick={() => go(0)}
              className="min-h-[48px] rounded-md border border-accent-jargon px-4 text-sm font-semibold text-accent-jargon-hi transition-colors hover:bg-accent-jargon/[0.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon"
            >
              Watch it again
            </button>
          ) : (
            <button
              type="button"
              onClick={() => go(index + 1)}
              className="min-h-[48px] rounded-md bg-accent-jargon px-6 text-sm font-semibold text-text-primary transition-colors active:bg-accent-jargon-lo focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon"
            >
              Next: {STEPS[index + 1].label}
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}

function Stepper({ index, onPick }: { index: number; onPick: (n: number) => void }) {
  return (
    <ol className="ml-auto flex min-w-0 items-stretch gap-0 sm:gap-1" aria-label="steps">
      {STEPS.map((s, i) => {
        const state = i < index ? 'done' : i === index ? 'now' : 'next';
        return (
          <li key={s.id} className="min-w-0">
            <button
              type="button"
              onClick={() => onPick(i)}
              aria-current={state === 'now' ? 'step' : undefined}
              aria-label={`step ${i + 1}: ${s.label}`}
              className="flex min-h-[44px] w-[44px] max-w-full flex-col justify-center gap-1 rounded-sm px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon lg:w-[104px] lg:px-2"
            >
              <span
                className={`block h-1 w-full rounded-full ${state === 'next' ? 'bg-border-default' : 'bg-accent-jargon'}`}
              />
              <span
                className={`hidden text-left font-mono text-xs lowercase lg:block ${
                  state === 'now' ? 'text-text-primary' : 'text-text-muted'
                }`}
              >
                {s.label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// ─── shared bits ───────────────────────────────────────────────────────────
//
// Kevin, 12/1 (second look): use the space. The headline sits on top and the
// step's one focal card grows to fill everything down to the footer, with type
// that scales up on wide screens.

function Eyebrow({ children, tone = 'accent' }: { children: ReactNode; tone?: 'muted' | 'accent' | 'fail' }) {
  const color = tone === 'accent' ? 'text-accent-jargon-hi' : tone === 'fail' ? 'text-accent-triage' : 'text-text-muted';
  return <p className={`font-mono text-xs uppercase tracking-[0.08em] md:text-sm ${color}`}>{children}</p>;
}

function StepHead({ eyebrow, title, tone }: { eyebrow: string; title: string; tone?: 'accent' | 'fail' }) {
  return (
    <div className="w-full shrink-0">
      <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
      <h1 className="mt-1 text-2xl font-semibold leading-tight tracking-tight md:mt-2 md:text-5xl">{title}</h1>
    </div>
  );
}

/** The step's one focal surface: fills the space between the headline and the footer. */
function Focal({
  children,
  tone = 'default',
  className = '',
  label,
}: {
  children: ReactNode;
  tone?: 'default' | 'fail' | 'accent' | 'deep';
  className?: string;
  label?: string;
}) {
  const skin =
    tone === 'fail'
      ? 'border-accent-triage/60 bg-surface-card'
      : tone === 'accent'
        ? 'border-accent-jargon bg-surface-card shadow-[0_0_0_4px_var(--accent-jargon-tint)]'
        : tone === 'deep'
          ? 'border-accent-jargon/60 bg-surface-deep'
          : 'border-border-default bg-surface-card';
  return (
    <section aria-label={label} className={`flex min-h-0 flex-1 flex-col rounded-xl border p-4 md:p-12 ${skin} ${className}`}>
      {children}
    </section>
  );
}

/** A section title with a soft divider, per the lesson look ("What it means"). */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border-default/60 pt-2 md:pt-4">
      <h3 className="text-sm font-semibold text-text-secondary md:text-lg">{title}</h3>
      <div className="mt-1 md:mt-3">{children}</div>
    </section>
  );
}

function Bullets({ items, size = 'base' }: { items: string[]; size?: 'base' | 'big' }) {
  const text = size === 'big' ? 'text-lg leading-snug md:text-3xl md:leading-snug' : 'text-base leading-relaxed md:text-xl md:leading-relaxed';
  return (
    <ul className="flex flex-col gap-2 md:gap-4">
      {items.map((item) => (
        <li key={item} className={`flex gap-3 text-text-primary ${text}`}>
          <span aria-hidden="true" className="shrink-0 text-accent-jargon-hi">•</span>
          <span data-body>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// ─── steps ─────────────────────────────────────────────────────────────────

function MeetStep() {
  return (
    <>
      <StepHead eyebrow="scripted example · fictional learner" title="How Jargon checks an analogy." />
      <div className="grid min-h-0 w-full flex-1 gap-3 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-6">
        <Focal label="the learner" className="justify-center gap-3 md:gap-8">
          <div className="flex items-center gap-3 md:gap-4">
            <span
              aria-hidden="true"
              className="grid h-12 w-12 place-items-center rounded-full bg-accent-jargon/[0.12] font-mono text-sm text-accent-jargon-hi md:h-16 md:w-16 md:text-lg"
            >
              {PERSON.initials}
            </span>
            <div>
              <p className="text-lg font-semibold md:text-4xl">{PERSON.name}</p>
              <p className="font-mono text-xs lowercase tracking-wider text-text-muted md:text-sm">made-up learner</p>
            </div>
          </div>
          <dl className="flex flex-col gap-2 md:gap-6">
            {PERSON.fields.map((field) => (
              <div key={field.key}>
                <dt className="font-mono text-xs uppercase tracking-wider text-text-muted md:text-sm">{field.key}</dt>
                <dd className="mt-1 text-base leading-relaxed text-text-secondary md:mt-2 md:text-2xl md:leading-relaxed" data-body>
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </Focal>
        <Focal tone="deep" label="the word" className="justify-center">
          <Eyebrow tone="muted">the word they keep hearing</Eyebrow>
          <p className="mt-2 font-mono text-3xl font-medium md:mt-4 md:text-7xl">{TERM.term}</p>
          <p className="mt-1 font-mono text-sm text-text-secondary md:mt-3 md:text-xl">/ {TERM.pronunciation} /</p>
          <p className="mt-3 text-base leading-relaxed text-text-secondary md:mt-8 md:text-2xl md:leading-relaxed" data-body>
            {TERM.oneLine}
          </p>
        </Focal>
      </div>
    </>
  );
}

function DraftStep() {
  return (
    <>
      <StepHead eyebrow="the writer · uses teo's job" title="First draft: boiler rounds." />
      <Focal label="draft 1" className="justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs uppercase tracking-wider text-text-muted md:text-sm">draft 1 · before the check</p>
          <p className="rounded-full border border-accent-jargon/60 px-3 py-1 font-mono text-xs text-accent-jargon-hi md:text-sm">
            written for teo · building super
          </p>
        </div>
        <div className="flex flex-col gap-4 md:gap-8">
          <Section title="What it means">
            <Bullets items={DRAFT_ONE.means} size="big" />
          </Section>
          <Section title="In the wild">
            <p className="text-base italic leading-relaxed text-text-secondary md:text-2xl md:leading-relaxed" data-body>
              “{DRAFT_ONE.example}”
            </p>
          </Section>
        </div>
        <p className="text-sm text-text-muted md:text-lg" data-body>
          It sounds right. A second model reads it before Teo ever does.
        </p>
      </Focal>
    </>
  );
}

function VerdictList({ verdict }: { verdict: Verdict }) {
  return (
    <ul className="grid min-h-0 flex-1 content-between gap-x-12 md:grid-cols-2 md:grid-rows-4 md:content-stretch">
      {CRITERIA.map((criterion) => {
        const check = verdict[criterion.id];
        const fail = check.result === 'fail';
        return (
          <li
            key={criterion.id}
            className={`flex items-start gap-3 border-b border-border-default/60 py-2 md:items-center md:gap-4 md:py-3 ${
              fail ? 'text-text-primary' : 'text-text-secondary'
            }`}
            data-result={check.result}
          >
            <span
              aria-hidden="true"
              className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-sm font-mono text-sm md:h-8 md:w-8 md:text-base ${
                fail ? 'bg-accent-triage text-text-primary' : 'bg-accent-jargon/[0.12] text-accent-jargon-hi'
              }`}
            >
              {fail ? '×' : '✓'}
            </span>
            <div className="min-w-0">
              <p className={`text-sm leading-snug md:text-xl ${fail ? 'font-semibold' : ''}`}>
                <span className="sr-only">{fail ? 'fail: ' : 'pass: '}</span>
                {criterion.label}
              </p>
              {fail && (
                <p className="mt-1 text-sm leading-snug text-text-secondary md:text-base" data-body>
                  {check.reasoning}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function CheckStep() {
  const fails = failures(VERDICT_ONE).length;
  return (
    <>
      <StepHead eyebrow="the checker · a second model" title="The checker sends it back." tone="fail" />
      <Focal tone="fail" label="checker · draft 1" className="gap-2 md:gap-4 md:py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-text-secondary md:text-xl" data-body>
            Draft 1: “{DRAFT_ONE.means[0]}”
          </p>
          <p className="font-mono text-sm uppercase tracking-wider text-accent-triage md:text-lg" data-testid="verdict">
            × sent back · {fails} of {CRITERIA.length} fail
          </p>
        </div>
        <VerdictList verdict={VERDICT_ONE} />
      </Focal>
    </>
  );
}

/** The comparison as a picture: one press and seven presses, one car either way. */
function HallCallFigure() {
  const row = (presses: number) => (
    <div className="flex items-center justify-center gap-3 md:gap-6">
      <div className="flex w-[96px] items-center justify-end gap-1 md:w-[248px] md:gap-2" aria-hidden="true">
        {Array.from({ length: presses }, (_, i) => (
          <span key={i} className="h-2 w-2 rounded-full border border-accent-jargon-hi bg-accent-jargon/40 md:h-6 md:w-6" />
        ))}
      </div>
      <span className="w-[80px] whitespace-nowrap text-center font-mono text-sm text-text-secondary md:w-[144px] md:text-xl">
        {presses} {presses === 1 ? 'press' : 'presses'}
      </span>
      <span aria-hidden="true" className="font-mono text-text-muted md:text-2xl">
        →
      </span>
      <span className="whitespace-nowrap rounded-md border border-accent-jargon bg-accent-jargon/[0.12] px-3 py-2 font-mono text-sm text-text-primary md:px-6 md:py-4 md:text-2xl">
        1 car
      </span>
    </div>
  );
  return (
    <figure className="flex flex-col items-center justify-center gap-3 md:gap-8" aria-label="one press or seven presses, one car either way">
      {row(1)}
      {row(7)}
      <figcaption className="text-center font-mono text-xs uppercase tracking-wider text-text-muted md:text-base">
        the repeat changes nothing
      </figcaption>
    </figure>
  );
}

function RewriteStep() {
  return (
    <>
      <StepHead eyebrow="the writer · second pass, with the reasons" title="Same job, better comparison: the hall call button." />
      <div className="grid min-h-0 w-full flex-1 gap-3 md:grid-cols-2 md:gap-6">
        <Focal label="the swap" className="justify-center gap-3 md:gap-8">
          <p className="text-lg text-text-muted line-through decoration-accent-triage decoration-2 md:text-3xl">{SWAP.out}</p>
          <p className="text-xl font-semibold text-text-primary md:text-4xl md:leading-tight">→ {SWAP.in}</p>
          <p className="text-base leading-relaxed text-text-secondary md:text-2xl md:leading-relaxed" data-body>
            {SWAP.why}
          </p>
        </Focal>
        <Focal tone="deep" label="the comparison" className="justify-center">
          <HallCallFigure />
        </Focal>
      </div>
    </>
  );
}

function ShipStep() {
  const pass = CRITERIA.filter((c) => VERDICT_TWO[c.id].result === 'pass').length;
  return (
    <>
      <StepHead eyebrow={`the checker · ${pass} of ${CRITERIA.length} pass`} title="This is the card Teo gets." />
      <Focal tone="accent" label="what teo sees" className="md:grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:content-center md:gap-12">
        <div className="flex flex-col gap-2 md:justify-center md:gap-4">
          <p className="font-mono text-xs uppercase tracking-wider text-text-muted md:text-sm">
            {TERM.path} · <span className="text-accent-jargon-hi">{TERM.difficulty}</span>
          </p>
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-3xl font-semibold md:text-7xl">{TERM.term}</h2>
            <PronounceButton text={TERM.term} label={`hear ${TERM.term}`} />
          </div>
          <p className="hidden font-mono text-lg text-text-secondary md:block">/ {TERM.pronunciation} /</p>
          <p className="text-base leading-relaxed text-text-primary md:text-2xl md:leading-relaxed" data-body>
            {TERM.oneLine}
          </p>
          <p className="hidden w-fit rounded-full border border-accent-jargon/60 px-3 py-1 font-mono text-sm text-accent-jargon-hi md:block">
            your field · building super
          </p>
        </div>
        <div className="mt-3 flex flex-col gap-3 md:mt-0 md:justify-center md:gap-6">
          <Section title="What it means">
            <Bullets items={DRAFT_TWO.means} />
          </Section>
          <Section title="In the wild">
            <p className="text-base italic leading-relaxed text-text-secondary md:text-xl md:leading-relaxed" data-body>
              “{DRAFT_TWO.example}”
            </p>
          </Section>
        </div>
      </Focal>
      <span className="sr-only" data-testid="ship-verdict">
        {CRITERIA.map((c) => `${c.label} ${VERDICT_TWO[c.id].result}`).join(' ')}
      </span>
    </>
  );
}
