import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { DecisionChoices, DecisionReview, showDecision } from '../Decision';
import './story.css';
import { primary, quiet } from '../challenge';
import { orderedAigpLessons } from '../aigp/lessons';
import { orderedCphqLessons } from '../cphq-lessons';
import { packs, trackInfo, displayOrder, type Track } from './packs';
import Diagnostic from './Diagnostic';
import { Learn } from './Learn';
import { Library } from './Library';
import { home, exam } from './catalog';
import { learnPath } from './reader';
import { full } from './full';
import { checkpoint } from './checkpoint';

const box = 'rounded-xl border border-border-default bg-surface-card p-4';
const muted = 'text-sm text-text-secondary';
const link =
  'inline-flex min-h-[44px] items-center font-semibold text-sm text-accent-jargon-hi hover:underline';
const tracks = Object.keys(packs) as Track[];
const studyKey = (id: string, track: Track) => 'jargon:story:1:' + track + ':' + id;
const steps = (track: Track) => packs[track].length;
// Old picks still use the same answer keys and score. Never tell a returning
// reader they picked the new wording for a question they have not seen.
type Progress = { index: number; picks: number[]; previousCount: number };
function readStory(user: string, track: Track): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(studyKey(user, track)) || 'null');
    if (
      p &&
      Array.isArray(p.picks) &&
      p.picks.every((x: unknown) => x === 0 || x === 1 || x === 2) &&
      Number.isInteger(p.index) &&
      p.index >= 0 &&
      p.index <= p.picks.length &&
      p.picks.length <= steps(track)
    )
      return {
        index: p.index,
        picks: p.picks,
        previousCount:
          Number.isInteger(p.previousCount) && p.previousCount >= 0 && p.previousCount <= p.picks.length
            ? p.previousCount
            : p.picks.length,
      };
  } catch {
    /* A blocked store still allows a single sitting. */
  }
  return { index: 0, picks: [], previousCount: 0 };
}
function External({ url, name }: { url: string; name: string }) {
  return (
    <a className={link} href={url} target="_blank" rel="noreferrer">
      {name} ↗
    </a>
  );
}
function Tools() {
  return (
    <details className="border-y border-border-default">
      <summary className="font-semibold">exam day · notes, highlighting and crossing out</summary>
      <div className="space-y-3 pb-4">
        <p>
          At home, use the tools inside the exam. Leave paper and pens outside. The controls in this practice
          set are optional.
        </p>
        <div>
          <h3 className="font-semibold">AIGP + PMP · Pearson OnVUE</h3>
          <p className={muted}>
            Both list a digital whiteboard for typing or drawing. Highlight and strikethrough are available in
            some Pearson configurations. Check your tutorial before counting on either.
          </p>
          <div className="flex flex-wrap gap-x-4">
            <External
              name="try the whiteboard"
              url="https://www.pearsonvue.com/us/en/onvue/whiteboard.html"
            />
            <External name="AIGP" url="https://www.pearsonvue.com/us/en/iapp/onvue.html" />
            <External name="PMP" url="https://www.pearsonvue.com/us/en/pmi/onvue.html" />
          </div>
        </div>
        <div>
          <h3 className="font-semibold">CPHQ · PSI, US</h3>
          <p className={muted}>
            You can bookmark and revisit. Comments go to the exam team. Practice without a personal notepad,
            highlighter or strikeout. A remote break needs an approved accommodation.
          </p>
          <External
            name="NAHQ · testing rules"
            url="https://cdn.nahq.org/wp-content/uploads/2022/01/2026-US-handbook_V.2026.7.pdf#page=18"
          />
        </div>
        <div>
          <h3 className="font-semibold">CSPO · Scrum Alliance</h3>
          <p className={muted}>Complete the qualifying course. There’s no certification exam.</p>
          <External
            name="course requirements"
            url="https://support.scrumalliance.org/hc/en-us/articles/360037548392-Is-there-a-test-requirement-for-CSPO-certification"
          />
        </div>
      </div>
    </details>
  );
}
function Topics({ track }: { track: Track }) {
  const [query, setQuery] = useState('');
  const list = track === 'AIGP' ? orderedAigpLessons() : track === 'CPHQ' ? orderedCphqLessons() : [];
  if (!list.length) return null;
  const matches = list.filter((l) =>
    [l.title, l.domain, l.teach, l.example, ...l.identifiers, ...l.contrast.flat()]
      .join(' ')
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <details className="border-t border-border-default">
      <summary className="font-semibold">topic index · {list.length} lessons</summary>
      <label className={muted}>
        find a topic
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-3 mt-1 block min-h-[48px] w-full rounded-lg border border-border-default bg-surface-card px-3 text-base text-text-primary"
        />
      </label>
      {!matches.length && <p className={muted}>no match · try a shorter term</p>}
      {matches.map((l) => (
        <details key={l.id} className="border-t border-border-default">
          <summary className="font-medium text-accent-jargon-hi">
            {l.title}
            <span className={'block ' + muted}>
              {l.domain} · {l.minutes} min
            </span>
          </summary>
          <div className="space-y-3 pb-3">
            <p className="font-semibold">{l.recall}</p>
            <details className={box}>
              <summary>check your answer</summary>
              <p className="font-semibold">{l.answer}</p>
              <p className="my-3">{l.teach}</p>
              <dl>
                {l.contrast.map(([k, v]) => (
                  <div key={k} className="mt-2">
                    <dt className="font-semibold">{k}</dt>
                    <dd className={muted}>{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="py-3">{l.example}</p>
              <p className="font-semibold">{l.apply}</p>
              <details>
                <summary>see the application</summary>
                <p>{l.applyAnswer}</p>
              </details>
              <External name="source" url={l.source} />
            </details>
          </div>
        </details>
      ))}
    </details>
  );
}

const extras: Record<Track, [string, string][]> = {
  AIGP: [['guided lessons', '/practice?q=AIGP']],
  CSPO: [
    [
      'course requirements',
      'https://support.scrumalliance.org/hc/en-us/articles/360037548392-Is-there-a-test-requirement-for-CSPO-certification',
    ],
  ],
  PMP: [
    ['five guided modules', '/program/pmp-exam'],
    ['PMP practice', '/practice?course=pmp-exam'],
  ],
  CPHQ: [
    ['56-question diagnostic', '/practice?q=CPHQ&challenge=1'],
    ['seven managed care cases', '/practice?path=managed-care'],
    ['mixed practice', '/practice?q=CPHQ'],
  ],
};
function Story({ track, user, offline }: { track: Track; user: string; offline: boolean }) {
  const [story, setStory] = useState(() => readStory(user, track));
  const [problem, setProblem] = useState(false);
  const [retry, setRetry] = useState(false);
  const header = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const { index, picks } = story;
  const list = packs[track];
  const info = trackInfo[track];
  const active = list[index];
  const pick = picks[index];
  const order = displayOrder[index] ?? [0, 1, 2];
  const score = picks.filter((p, i) => p === list[i]?.best).length;
  function write(next: Progress) {
    setStory(next);
    try {
      localStorage.setItem(studyKey(user, track), JSON.stringify(next));
      setProblem(false);
    } catch {
      setProblem(true);
    }
  }
  function go(to: number) {
    write({ ...story, index: to });
    setRetry(false);
    header.current?.focus({ preventScroll: true });
    header.current?.scrollIntoView?.({ block: 'start' });
  }
  function choose(option: number) {
    if (index !== picks.length) return;
    write({ ...story, picks: [...picks, option] });
    requestAnimationFrame(() => showDecision(feedback.current));
  }
  return (
    <section className="j-exam story">
      <header ref={header} tabIndex={-1}>
        <div className="story-top">
          <Link to={home}>
            <ChevronLeft size={17} aria-hidden="true" /> all study paths
          </Link>
          <span>
            {track} · {active ? index + 1 + ' of ' + list.length : 'recap'}
          </span>
        </div>
        <progress aria-label="decisions made" value={picks.length} max={list.length} />
        <h1>{info.title}</h1>
      </header>
      {problem && (
        <p role="alert" className="text-accent-vantage">
          this browser could not save your story. keep the page open.
        </p>
      )}
      {active ? (
        <article key={index}>
          <div className="story-scene">
            <p className="story-chapter">{active.chapter}</p>
            <p>{active.scene}</p>
          </div>
          <h2>{active.ask}</h2>
          {pick === undefined ? (
            <DecisionChoices choices={active.answers} order={order} onChoose={choose} />
          ) : (
            <div className="story-feedback" ref={feedback} tabIndex={-1}>
              <DecisionReview
                choices={active.answers}
                pick={pick}
                best={active.best}
                previous={index < story.previousCount}
              >
                <aside className="story-rule">
                  <h3>{active.term}</h3>
                  <p>{active.rule}</p>
                </aside>
              </DecisionReview>
              <button className="story-next" type="button" onClick={() => go(index + 1)}>
                {index + 1 === list.length ? 'review the story' : 'next decision'}{' '}
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            </div>
          )}
        </article>
      ) : (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            {score} of {list.length} best choices
          </h2>
          {story.previousCount > 0 && (
            <p className={muted}>This total includes answers from an earlier version.</p>
          )}
          <p className={muted}>Try explaining each term from memory. Open a row to check yourself.</p>
          {list.map((step, n) => (
            <details key={step.term} className="border-t border-border-default">
              <summary>
                <b>{step.term}</b>
                {step.best !== picks[n] && <span className="ml-2 text-sm text-accent-vantage">review</span>}
              </summary>
              <p>{step.rule}</p>
              <button className={link} onClick={() => go(n)}>
                revisit decision {n + 1} →
              </button>
            </details>
          ))}
          {retry ? (
            <div className={box}>
              <p>Replace your previous choices for this story?</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className={quiet} onClick={() => setRetry(false)}>
                  keep choices
                </button>
                <button
                  className={primary}
                  onClick={() => {
                    write({ index: 0, picks: [], previousCount: 0 });
                    setRetry(false);
                    header.current?.scrollIntoView?.({ block: 'start' });
                  }}
                >
                  restart story
                </button>
              </div>
            </div>
          ) : (
            <button className={quiet} onClick={() => setRetry(true)}>
              play again
            </button>
          )}
        </section>
      )}
      <div className="story-links">
        {active && index > 0 && (
          <button type="button" onClick={() => go(index - 1)}>
            <ChevronLeft size={16} aria-hidden="true" /> previous decision
          </button>
        )}
        <Link to={learnPath(track)}>
          Open the {track} lessons <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <Topics track={track} />
      <details className="border-t border-border-default">
        <summary>More practice and references</summary>
        <div className="flex flex-wrap gap-x-4">
          {track === 'AIGP' && (
            <Link className={link} to={exam}>
              full diagnostic →
            </Link>
          )}
          {extras[track].map(([name, to]) =>
            offline || to.startsWith('https:') ? (
              <External
                key={to}
                name={name}
                url={to.startsWith('/') ? 'https://jargon.kvmadden.com' + to : to}
              />
            ) : (
              <Link key={to} className={link} to={to}>
                {name} →
              </Link>
            ),
          )}
          <External name={info.link} url={info.guide} />
        </div>
      </details>
      {track === 'CSPO' && (
        <p className={muted}>A short introduction for a course with no certification exam.</p>
      )}
      <p className={muted}>Story progress stays in this browser.</p>
    </section>
  );
}
export default function Study({ user, offline = false }: { user: string; offline?: boolean }) {
  const [params] = useSearchParams();
  const track = tracks.find((k) => k === params.get('cert')?.toUpperCase());
  const learn = params.get('mode') === 'learn';
  const set = params.get('set');
  const form = set === 'diagnostic' ? full : set === 'check' ? checkpoint : null;
  const start = useRef<HTMLDivElement>(null);
  useEffect(() => {
    start.current?.scrollIntoView?.({ block: 'start' });
  }, [track, set, learn]);
  return (
    <div ref={start} className="scroll-mt-[7rem]">
      {form ? (
        <>
          <div className="mx-auto mb-2 max-w-2xl">
            <Link className={link} to={home}>
              ← all study paths
            </Link>
          </div>
          <Diagnostic key={form.id + user} form={form} user={user} />
        </>
      ) : track && learn ? (
        <Learn key={track + user} user={user} track={track} />
      ) : track ? (
        <Story key={track + user} track={track} user={user} offline={offline} />
      ) : (
        <Library
          key={user}
          user={user}
          offline={offline}
          tools={<Tools />}
          history={(t) => {
            const story = readStory(user, t);
            return story.index === steps(t)
              ? 'Review your choices'
              : story.picks.length
                ? story.picks.length + ' of ' + steps(t) + ' decisions made'
                : steps(t) + ' decisions';
          }}
        />
      )}
    </div>
  );
}
