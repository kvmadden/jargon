import { UMBRELLA_BRAND_NAME } from '../lib/umbrellaBrand';
import { Link } from 'react-router-dom';
import type { demoLinks } from '../lib/demo-links';
import { TERM } from '../lib/showcase-content';
import { Wordmark } from './wordmark';

interface LandingProps {
  demo: ReturnType<typeof demoLinks>;
  onContinue: () => void;
}

export function Landing({ onContinue, demo }: LandingProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-bg-base text-text-primary safe-top safe-bottom">
      <header className="border-b border-border-default">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3 md:px-12">
          <Wordmark size={24} showDot />
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[44px] rounded-md px-3 text-sm font-medium text-text-secondary hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-jargon-hi"
          >
            member sign in
          </button>
        </div>
      </header>
      <main className="mx-auto my-auto grid w-full max-w-6xl items-center gap-8 px-6 py-8 md:grid-cols-2 md:gap-12 md:px-12 md:py-16">
        <section aria-labelledby="landing-title">
          <h1 id="landing-title" className="max-w-md text-[clamp(3rem,7vw,6rem)] font-semibold leading-[1.03] tracking-tight">
            {demo.quality ? 'CPHQ practice' : 'Speak the room.'}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-text-secondary md:text-lg">
            {demo.quality
              ? 'Try a control chart here, or sign in to open your ' + (demo.diagnostic ? 'full diagnostic.' : 'study plan.')
              : 'Learn a technical term through something you already know. Then try it in a new situation.'}
          </p>
          <Link
            to={demo.href}
            className="mt-6 inline-flex min-h-[48px] items-center gap-3 rounded-md bg-accent-jargon-hi px-6 font-semibold text-bg-base hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-jargon-hi"
          >
            {demo.label} <span aria-hidden="true">→</span>
          </Link>
        </section>
        <article aria-labelledby="sample-term" className="rounded-lg border border-accent-jargon/50 bg-surface-card p-6 md:p-8">
          <p className="font-mono text-xs text-accent-jargon-hi">{demo.quality ? 'quality · data analysis' : 'systems · sample word'}</p>
          <h2 id="sample-term" className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-tight tracking-tight">
            {demo.quality ? 'control limits' : TERM.term}
          </h2>
          {!demo.quality && <p className="font-mono text-sm text-text-secondary">/ {TERM.pronunciation} /</p>}
          <p className="mt-6 text-base leading-relaxed">
            {demo.quality ? 'The failure rate is 17% this week. Is that a warning sign?' : '“The button is already lit. What happens if I press it again?”'}
          </p>
          <div className="mt-6 border-t border-border-default pt-4">
            <h3 className="font-mono text-xs text-accent-jargon-hi">your turn</h3>
            <p className="mt-2 text-base leading-relaxed text-text-secondary">{demo.quality ? 'Change how many orders you check. Watch what happens to the same 17%.' : 'Try an elevator button, a checkout or a work order. See what changes when you repeat a request.'}</p>
          </div>
        </article>
      </main>
      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 px-6 py-4 font-mono text-xs text-text-secondary md:px-12">
        <span>a <span className="lowercase">{UMBRELLA_BRAND_NAME}</span> by kevin madden</span>
        {demo.home === '/' && (
          <Link className="inline-flex min-h-[44px] items-center hover:underline" to="/showcase">case study · how jargon checks an analogy</Link>
        )}
      </footer>
    </div>
  );
}
