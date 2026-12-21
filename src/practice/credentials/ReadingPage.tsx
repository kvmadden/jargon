import { useState, useLayoutEffect, useRef, type ReactNode } from 'react';
import { ArrowRight, Check, ChevronDown, Plus } from 'lucide-react';
import { PronounceButton } from '../../components/pronounce-button';
import { decodeIdentifier } from '../decoder';
import { WaitView, EditionCue, FaxView, CauseView, EarnedValue } from './Visuals';
import type { Track } from './packs';
import type { Reading } from './reader';
import { FactRecall } from './FactRecall';
import { ReadingSources } from './ReadingMenu';

type PageProps = {
  card: Reading;
  track: Track;
  recalling: boolean;
  setRecalling: (active: boolean) => void;
  fact: number;
  select: (f: number) => void;
  open: (id: string) => void;
  next: () => void;
  nextText: string;
};
function visualFor(track: Track, id: string): ReactNode {
  const key = track + '/' + id;
  switch (key) {
    case 'AIGP/edition':
      return <EditionCue embedded />;
    case 'CPHQ/clock':
      return <WaitView initial={20} />;
    case 'CPHQ/safety':
      return <CauseView />;
    case 'CSPO/the-call':
      return <FaxView />;
    case 'PMP/efficiency':
      return <EarnedValue />;
    default:
      return null;
  }
}

export function Vocabulary({ card, open }: { card: Reading; open: (v: string) => void }) {
  const list = card.codes.map((k) => decodeIdentifier(k)).filter((d) => !!d);
  if (!list.length) return null;
  return (
    <section className="lr-vocabulary" aria-label="Terms on this page">
      <h3>unpack a term</h3>
      <div>
        {list.map((d) => (
          <button key={d.id} type="button" onClick={() => open(d.id)}>
            {d.identifier}
          </button>
        ))}
      </div>
    </section>
  );
}
function Domains({ card, fact, choose }: { card: Reading; fact: number; choose: (i: number) => void }) {
  return (
    <figure className="lr-bars" aria-label="Share of exam content">
      {card.facts.map(([term], i) => {
        const [label, share] = term.split(' · ');
        return (
          <button
            type="button"
            className="lr-domain"
            key={term}
            onClick={() => choose(i)}
            aria-label={term}
            aria-pressed={fact === i}
          >
            <span>{label}</span>
            <span>
              <Check size={17} aria-hidden="true" />
              {share}
            </span>
            <i aria-hidden="true">
              <i style={{ width: share }} />
            </i>
          </button>
        );
      })}
      <figcaption aria-live="polite" aria-atomic="true">
        {card.facts.map(([label, answer], i) => (
          <div key={label} aria-hidden={fact !== i}>
            <h3>{label.split(' · ')[0]}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}
function FactList({
  card,
  fact,
  choose,
  domains,
  start,
}: {
  card: Reading;
  fact: number;
  choose: (n: number) => void;
  domains: boolean;
  start: (trigger: HTMLButtonElement) => void;
}) {
  const [collapsed, collapse] = useState(false);
  const [all, seeAll] = useState(false);
  const rows =
    !domains &&
    card.facts.map(([title, answer], i) => {
      const current = fact === i;
      const exposed = all || (current && !collapsed);
      return (
        <div className="lr-fact" key={title} data-active={exposed && !all}>
          <button
            type="button"
            className="lr-fact-name"
            aria-expanded={exposed}
            onClick={() => {
              if (!current) choose(i);
              collapse(!all && exposed);
              seeAll(false);
            }}
          >
            <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <b>{title}</b>
            <ChevronDown size={18} aria-hidden="true" />
          </button>
          {exposed ? <p>{answer}</p> : null}
        </div>
      );
    });
  return (
    <div className="lr-breakdown">
      {domains ? <Domains card={card} fact={fact} choose={choose} /> : null}
      <div className="lr-fact-tools">
        <button type="button" onClick={(e) => start(e.currentTarget)}>
          Test yourself
        </button>
        {!domains && (
          <button
            type="button"
            aria-pressed={all}
            onClick={() => {
              seeAll(!all);
              collapse(false);
            }}
          >
            {all ? 'One at a time' : 'Show all'}
          </button>
        )}
      </div>
      {rows}
    </div>
  );
}

export function ReadingPage({
  card,
  track,
  fact,
  select,
  open,
  next,
  nextText,
  recalling,
  setRecalling,
}: PageProps) {
  const body = visualFor(track, card.id);
  const isDomain = track === 'PMP' && card.id === 'map';
  const anchor = useRef<{ trigger: HTMLButtonElement; top: number } | null>(null);
  useLayoutEffect(() => {
    if (recalling || !anchor.current) return;
    const { trigger, top } = anchor.current;
    anchor.current = null;
    trigger.focus({ preventScroll: true });
    const shift = trigger.getBoundingClientRect().top - top;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
  }, [recalling]);
  const [name, detail] = card.facts[fact]!;
  const context = card.context;
  return (
    <>
      {recalling && <FactRecall card={card} track={track} start={fact} close={() => setRecalling(false)} />}
      <article className="lr-page" hidden={recalling}>
        <div className="lr-intro">
          <div className="lr-heading">
            <h2>{card.title}</h2>
            {!recalling && (
              <PronounceButton
                key={fact}
                label="Hear the lesson and selected explanation"
                className="lr-say"
                text={[card.title, card.anchor, name, detail].join('. ')}
              />
            )}
          </div>
          <p className="lr-anchor">{card.anchor}</p>
          {body ? (
            <div className="lr-visual">{body}</div>
          ) : isDomain ? null : (
            <div className="lr-example">
              <h3>in practice</h3>
              <p>{card.example}</p>
            </div>
          )}
        </div>
        <div className="lr-guide">
          <FactList
            card={card}
            fact={fact}
            choose={select}
            domains={isDomain}
            start={(trigger) => {
              anchor.current = { trigger, top: trigger.getBoundingClientRect().top };
              setRecalling(true);
            }}
          />
          <button type="button" className="lr-go" onClick={next}>
            {nextText}
            <ArrowRight size={20} aria-hidden="true" />
          </button>
          {body || isDomain ? (
            <details>
              <summary>
                See a worked example
                <Plus size={18} />
              </summary>
              <p>{card.example}</p>
            </details>
          ) : null}
          {context ? (
            <details>
              <summary>
                {context[0]}
                <Plus size={18} />
              </summary>
              <p>{context[1]}</p>
            </details>
          ) : null}
          <Vocabulary card={card} open={open} />
          <ReadingSources refs={card.refs} />
        </div>
      </article>
    </>
  );
}
