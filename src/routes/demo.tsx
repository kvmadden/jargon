import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { PronounceButton } from '../components/pronounce-button';
import { Wordmark } from '../components/wordmark';
import { demoLinks, samples, type Sample } from '../lib/demo-links';
import { TERM } from '../lib/showcase-content';
import { Everyday } from '../practice/samples/Everyday';
import { SamplePractice } from '../practice/samples/SamplePractice';
import { CredentialExample } from '../practice/samples/CredentialExample';
import '../components/guest-shell.css';
import '../practice/samples/sample.css';

export default function Demo() {
  const { search } = useLocation();
  const links = demoLinks(search);
  return <SampleReader key={links.href} links={links} />;
}

function SampleReader({ links }: { links: ReturnType<typeof demoLinks> }) {
  const [topic, setTopic] = useState<Sample>(links.sample);
  const [practice, setPractice] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const tech = topic === 'systems';
  const card = samples[topic];

  useLayoutEffect(() => {
    if (menu.current) menu.current.open = false;
    title.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView?.({ block: 'start' });
  }, [topic, practice]);
  function example(next: Sample) {
    setTopic(next);
    setPractice(false);
  }
  return <div ref={top} className="sample-root min-h-[100dvh] bg-bg-base text-text-primary safe-top safe-bottom">
    <header className="border-b border-border-default">
      <div className="guest-bar">
        <Link className="inline-flex min-h-[44px] items-center" aria-label="Jargon home" to={links.home}><Wordmark showDot size={22} /></Link>
        <Link className="sample-link" aria-label="member sign in" to={links.signIn}><span><span className="guest-member">member </span>sign in</span></Link>
      </div>
    </header>
    <main data-practice={practice || undefined} data-lesson={practice ? undefined : topic}>
      {practice ? <SamplePractice topic={topic} /> : <>
        <div className="sample-heading">
          <p className="sample-label">{card.topic}</p>
          <div className="flex items-center gap-2">
            <h1 ref={title} tabIndex={-1}>{card.title}</h1>
            {tech && <PronounceButton text={TERM.term} />}
          </div>
          {tech && <p className="font-mono text-sm text-text-secondary">/ {TERM.pronunciation} /</p>}
        </div>
        {topic === 'systems' ? <Everyday onPractice={() => setPractice(true)} /> : <>
          <CredentialExample key={topic} topic={topic} />
          <button type="button" className="sample-primary" onClick={() => setPractice(true)}>
            try a practice question <ArrowRight size={18} aria-hidden="true" />
          </button>
        </>}
      </>}
      <footer>
        <div className="sample-secondary">
          {practice ? <button className="sample-link" type="button" onClick={() => example(topic)}>
            <ChevronLeft size={16} aria-hidden="true" /> Back to example
          </button> :
          <button className="sample-link" type="button" onClick={() => example(tech ? 'CPHQ' : 'systems')}>
            {tech ? 'try a CPHQ lesson' : 'try a tech term'}
          </button>}
          <details className="sample-menu" ref={menu}>
            <summary>More lessons <ChevronDown size={16} aria-hidden="true" /></summary>
            <div>
              {(Object.keys(samples) as Sample[]).filter(s => s !== topic && (practice || s !== (tech ? 'CPHQ' : 'systems'))).map(k =>
                <button type="button" key={k} onClick={() => example(k)}>{k === 'systems' ? 'Tech term' : k} · {samples[k].title}</button>)}
            </div>
          </details>
        </div>
        {practice && <p className="text-sm text-text-secondary">Leaving practice clears this round.</p>}
      </footer>
    </main>
  </div>;
}
