import { UMBRELLA_BRAND_NAME } from '../lib/umbrellaBrand';
import { Link } from 'react-router-dom';
import { DRAFT_TWO, TERM } from '../lib/showcase-content';
import { Wordmark } from './wordmark';

interface LandingProps {
  onContinue: () => void;
}

export function Landing({ onContinue }: LandingProps) {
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
            Speak the room.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-text-secondary md:text-lg">
            Learn technical words through things you already know. See how a building super’s elevator can explain a word from his work chat.
          </p>
          <Link
            to="/showcase"
            className="mt-6 inline-flex min-h-[48px] items-center gap-3 rounded-md bg-accent-jargon-hi px-6 font-semibold text-bg-base hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-jargon-hi"
          >
            see a sample lesson <span aria-hidden="true">→</span>
          </Link>
        </section>
        <article aria-labelledby="sample-term" className="rounded-lg border border-accent-jargon/50 bg-surface-card p-6 md:p-8">
          <p className="font-mono text-xs text-accent-jargon-hi">from Teo’s work chat</p>
          <h2 id="sample-term" className="mt-3 text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-tight tracking-tight">
            {TERM.term}
          </h2>
          <p className="font-mono text-sm text-text-secondary">/ {TERM.pronunciation} /</p>
          <p className="mt-6 text-base leading-relaxed">{TERM.oneLine}</p>
          <div className="mt-6 border-t border-border-default pt-4">
            <h3 className="font-mono text-xs text-accent-jargon-hi">press the elevator call button</h3>
            <p className="mt-2 text-base leading-relaxed text-text-secondary">{DRAFT_TWO.means[1]}</p>
          </div>
        </article>
      </main>
      <footer className="mx-auto w-full max-w-6xl px-6 py-4 font-mono text-xs text-text-muted md:px-12">
        a <span className="lowercase">{UMBRELLA_BRAND_NAME}</span> by kevin madden
      </footer>
    </div>
  );
}
