import { UMBRELLA_BRAND_NAME } from '../lib/umbrellaBrand';
import { Link } from 'react-router-dom';
import { samples, type demoLinks } from '../lib/demo-links';
import { TERM } from '../lib/showcase-content';
import { Wordmark } from './wordmark';
import './guest-shell.css';

interface LandingProps {
  demo: ReturnType<typeof demoLinks>;
  onContinue: () => void;
}

export function Landing({ onContinue, demo }: LandingProps) {
  const card = samples[demo.sample];
  const tech = demo.sample === 'systems';
  return (
    <div className="guest-landing min-h-[100dvh] flex flex-col bg-bg-base text-text-primary safe-top safe-bottom">
      <header className="border-b border-border-default">
        <div className="guest-bar">
          <Wordmark size={22} showDot className="shrink-0 whitespace-nowrap" />
          <button
            type="button"
            aria-label="member sign in"
            onClick={onContinue}
            className="min-h-[44px] rounded-md text-[0.94rem] font-semibold text-accent-jargon-hi hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-jargon-hi"
          >
            <span className="guest-member">member </span>sign in
          </button>
        </div>
      </header>
      <main className="mx-auto my-auto grid w-full items-center">
        <section aria-labelledby="landing-title">
          <h1 id="landing-title" className="font-semibold leading-[1.08] tracking-tight">
            {tech ? 'Speak the room.' : demo.sample + ' practice'}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-text-secondary">
            {tech
              ? 'Learn a technical term through something you already know. Then try it in a new situation.'
              : 'Try a short lesson here, or sign in to open your ' + (demo.diagnostic ? 'full diagnostic.' : 'study path.')}
          </p>
          <Link
            to={demo.href}
            className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-3 rounded-lg bg-accent-jargon-hi px-4 py-3 font-semibold text-bg-base hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-jargon-hi"
          >
            {demo.label} <span aria-hidden="true">→</span>
          </Link>
        </section>
        <article aria-labelledby="sample-term" className="rounded-xl border border-border-default bg-surface-card">
          <p className="font-mono text-xs text-accent-jargon-hi">{tech ? 'systems · sample word' : card.topic}</p>
          <h2 id="sample-term" className="mt-2 font-medium leading-tight tracking-tight">
            {card.title}
          </h2>
          {tech && <p className="font-mono text-sm text-text-secondary">/ {TERM.pronunciation} /</p>}
          <p className="mt-4 text-base leading-relaxed">
            {card.question}
          </p>
          <div className="mt-4 border-t border-border-default pt-4">
            <h3 className="font-mono text-xs text-accent-jargon-hi">your turn</h3>
            <p className="mt-2 text-base leading-relaxed text-text-secondary">{card.invitation}</p>
          </div>
        </article>
      </main>
      <footer className="mx-auto flex w-full flex-wrap items-center justify-between gap-x-4 py-4 font-mono text-xs text-text-secondary">
        <span>a <span className="lowercase">{UMBRELLA_BRAND_NAME}</span> by kevin madden</span>
        {demo.home === '/' && (
          <Link className="inline-flex min-h-[44px] items-center hover:underline" to="/showcase">case study · how jargon checks an analogy</Link>
        )}
      </footer>
    </div>
  );
}
