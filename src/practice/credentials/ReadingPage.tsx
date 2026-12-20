import { useState, type ReactNode } from 'react';
import { ArrowRight, ChevronDown, Plus, RotateCcw } from 'lucide-react';
import { PronounceButton } from '../../components/pronounce-button';
import { decodeIdentifier } from '../decoder';
import { WaitView, EditionCue, FaxView, CauseView, EarnedValue } from './Visuals';
import type { Track } from './packs';
import type { Reading } from './reader';
import { ReadingSources } from './ReadingMenu';

type PageProps = {
  card: Reading;
  track: Track;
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
      return <EditionCue />;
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
function Domains({ card, active, select }: { card: Reading; active: number; select: (n: number) => void }) {
  const values = card.facts.map(([term]) => Number(term.match(/(\d+)%/)?.[1]));
  return (
    <figure className="lr-data">
      <figcaption>Share of exam content</figcaption>
      <div className="lr-bars">
        {card.facts.map(([term], i) => (
          <button key={term} type="button" aria-label={term} aria-pressed={active === i} onClick={() => select(i)}>
            <span>{term.split(' · ')[0]}</span>
            <b>{values[i]}%</b>
            <i aria-hidden="true">
              <i style={{ width: values[i] + '%' }} />
            </i>
          </button>
        ))}
      </div>
      <p>The longer the bar, the larger the share. Tap a subject to see what it covers.</p>
    </figure>
  );
}
function FactList({ card, fact, choose }: { card: Reading; fact: number; choose: (n: number) => void }) {
  const [concealed, hide] = useState(false);
  const [all, seeAll] = useState(false);
  return (
    <div className="lr-breakdown">
      <div className="lr-fact-tools">
        <button
          type="button"
          aria-pressed={concealed}
          onClick={() => {
            hide(!concealed);
            seeAll(false);
          }}
        >
          {concealed ? 'Show the explanation' : 'Hide and recall'}
        </button>
        <button
          type="button"
          aria-pressed={all}
          onClick={() => {
            seeAll(!all);
            hide(false);
          }}
        >
          {all ? 'One at a time' : 'Show all'}
        </button>
      </div>
      {card.facts.map(([title, answer], i) => {
        const current = fact === i;
        const exposed = all || (current && !concealed);
        return (
          <div className="lr-fact" key={i} data-active={current}>
            <button
              type="button"
              className="lr-fact-name"
              aria-expanded={exposed}
              onClick={() => {
                choose(i);
                hide(!all && exposed);
                seeAll(false);
              }}
            >
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <b>{title}</b>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
            {exposed ? (
              <p>{answer}</p>
            ) : current && concealed ? (
              <button className="lr-hint" type="button" onClick={() => hide(false)}>
                <RotateCcw aria-hidden="true" size={17} />
                Say what it means, then check.
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function ReadingPage({ card, track, fact, select, open, next, nextText }: PageProps) {
  const body = visualFor(track, card.id);
  const isDomain = track === 'PMP' && card.id === 'map';
  const [key, reset] = useState(0);
  const [name, detail] = card.facts[fact]!;
  const context = card.context;
  return (
    <article className="lr-page">
      <div className="lr-intro">
        <div className="lr-heading">
          <h2>{card.title}</h2>
          <PronounceButton
            key={fact}
            label="Hear the lesson and selected explanation"
            className="lr-say"
            text={[card.title, card.anchor, name, detail].join('. ')}
          />
        </div>
        <p className="lr-anchor">{card.anchor}</p>
        {isDomain ? (
          <Domains
            card={card}
            active={fact}
            select={(n) => {
              select(n);
              reset(key + 1);
            }}
          />
        ) : body ? (
          <div className="lr-visual">{body}</div>
        ) : (
          <div className="lr-example">
            <h3>in practice</h3>
            <p>{card.example}</p>
          </div>
        )}
      </div>
      <div className="lr-guide">
        <FactList key={key} card={card} fact={fact} choose={select} />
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
  );
}
