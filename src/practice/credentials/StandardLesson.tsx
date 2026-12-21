import { useId, useRef, useState, useLayoutEffect, type ReactNode } from 'react';
import { ArrowRight, ArrowLeft, Check, ChevronRight, Eye, Lightbulb, Plus, ExternalLink } from 'lucide-react';
import { PronounceButton } from '../../components/pronounce-button';
import { ExpansionLine } from '../../components/expansion-line';
import { GuideImage } from './GuideImage';
import { publisherNames } from './publishers';
import {
  manuals,
  firstFile,
  openFile,
  pristineFile,
  resolveFile,
  reasonOrder,
  reasonWasRight,
  fileOrder,
  manualRefs,
  type FileProgress,
  type Guide,
} from './standard-files';
import './lesson-motion.css';
import './standard-lesson.css';

export type StandardApproach = 'books' | 'brief';
function Lower({ name, children }: { name: string; children: ReactNode }) {
  return (
    <details className="std-more">
      <summary>
        {name}
        <Plus size={18} aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  );
}
export function StandardDefinitions() {
  return (
    <div className="std-abbr">
      <p>
        <b>ISO</b> is the short name of the {publisherNames.ISO}.
      </p>
      <ExpansionLine
        term="IEC"
        expansion={{
          parts: [
            { abbr: 'IEC', expansion: publisherNames.IEC, kind: 'letters' },
            { abbr: 'AI', expansion: 'artificial intelligence', kind: 'letters' },
          ],
        }}
      />
      <p>The five digits identify a document. The year identifies the edition.</p>
    </div>
  );
}
export function GuideCover({ i, explain = false }: { i: number; explain?: boolean }) {
  const g = manuals[i]!;
  return (
    <span className="std-front" aria-hidden="true">
      <span className="std-art">
        <GuideImage subject={g.id} />
        <span className="std-artline">{g.action}</span>
      </span>
      <span className="std-catalog">
        <span>ISO/IEC</span>
        <strong>{g.number}</strong>
      </span>
      <span className="std-whole">
        <span>{g.label}</span>
        <span className="std-printnote">
          {g.kind} · {g.year}
        </span>
      </span>
      {explain ? (
        <span className="std-keyback">
          <span className="std-guide-id">
            <b>{g.number}</b> · Document number
          </span>
          <span className="std-guide-id">
            <b>{g.year}</b> · Edition year
          </span>
          <span>{g.shape}</span>
          <span className="std-return">
            <ArrowLeft size={16} /> Back to cover
          </span>
        </span>
      ) : null}
    </span>
  );
}
type Change = (next: FileProgress) => void;
type ShelfProps = { p: FileProgress; go: Change; side: StandardApproach };
function Shelf({ p, go, side }: ShelfProps) {
  const isCover = side === 'books';
  const [turned, flip] = useState<number | null>(null);
  const turn = turned === p.current;
  // The active cover precedes its shortcuts in both reading and keyboard order.
  const indices = manuals.map((_, i) => i);
  const order = isCover ? [p.current, ...indices.filter((i) => i !== p.current)] : indices;
  useLayoutEffect(() => {
    flip(null);
  }, [p.current]);
  const descId = useId();
  return (
    <div
      className={isCover ? 'std-shelf' : 'std-list'}
      role="group"
      aria-label={isCover ? 'Four ISO and IEC study guides' : 'Four requests for the appeals team'}
    >
      {order.map((i) => {
        const g = manuals[i]!;
        const chosen = p.current === i;
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              if (!chosen) {
                flip(null);
                go(openFile(p, i));
              } else if (isCover) flip(turn ? null : p.current);
            }}
            className={isCover ? 'std-book' : 'std-job'}
            aria-pressed={chosen}
            aria-expanded={isCover && chosen ? turn : undefined}
            aria-describedby={isCover && chosen && turn ? descId : undefined}
            aria-label={
              isCover
                ? 'ISO/IEC ' +
                  g.number +
                  ' · ' +
                  g.label +
                  (chosen ? (turn ? ' · Back to cover' : ' · Explain the picture') : '')
                : g.question
            }
          >
            {isCover ? (
              <>
                <GuideCover i={i} explain={turn && chosen} />
                {turn && chosen ? (
                  <span id={descId} className="std-sr">
                    {g.number} identifies this document. It was published in {g.year}. {g.shape}
                  </span>
                ) : null}
                <span className="std-spine" aria-hidden="true">
                  <b>{g.number}</b>
                  <span>{g.label}</span>
                  {p.read.includes(i) ? <Check size={18} /> : <ChevronRight size={18} />}
                </span>
              </>
            ) : (
              <>
                <span className="std-count" aria-hidden="true">
                  {p.read.includes(i) && !chosen ? <Check size={18} /> : '0' + (i + 1)}
                </span>
                <span>{g.question}</span>
                <ChevronRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
function Request({ g }: { g: Guide }) {
  return (
    <blockquote className="std-request">
      “{g.request[0]}
      <mark>{g.request[1]}</mark>
      {g.request[2]}”
    </blockquote>
  );
}
function Speech({ g }: { g: Guide }) {
  return (
    <PronounceButton
      text={'I S O, I E C, ' + g.number.split('').join(' ') + ' ' + g.rule}
      label={'Hear ISO/IEC ' + g.number + ' and its meaning'}
      className="std-audio"
    />
  );
}
function Cue({ g }: { g: Guide }) {
  return (
    <Lower name="How to remember it">
      <div className="std-cueto">
        <Lightbulb size={20} aria-hidden="true" />
        <p>{g.cue}</p>
      </div>
      <p className="std-fine">This is a memory trick. The number itself is just an identifier.</p>
    </Lower>
  );
}
function Observe({
  p,
  go,
  side,
  exit,
}: {
  p: FileProgress;
  go: Change;
  side: StandardApproach;
  exit?: () => void;
}) {
  const g = manuals[p.current]!;
  const next = manuals.findIndex((_, i) => !p.read.includes(i));
  const perhaps = next < 0 ? null : manuals[next]!;
  const alt = side === 'brief';
  return (
    <div className={'std-layout ' + (alt ? 'std-brief' : 'std-books')}>
      <div className="std-table">
        {alt ? (
          <>
            <p className="std-mono">Appeals team · Four requests</p>
            <h3 className="std-scene">
              one health plan, <br />
              <span>four questions</span>
            </h3>
          </>
        ) : null}
        <Shelf key={side} p={p} go={go} side={side} />
      </div>
      <div className="std-copy">
        <div className="std-text" aria-live="polite" aria-atomic="true" key={g.number}>
          {alt ? (
            <>
              <Request g={g} />
              <div className="std-line">
                <div className="std-placard">
                  <span>ISO/IEC</span>
                  <b>{g.number}</b>
                </div>
                <Speech g={g} />
              </div>
              <p className="std-word">
                {g.label} · {g.kind.toLowerCase()}
              </p>
            </>
          ) : (
            <>
              <div className="std-line">
                <h3 className="std-heading">{g.title}</h3>
                <Speech g={g} />
              </div>
              <Request g={g} />
            </>
          )}
          <p className="std-rule">
            <b>{g.number}</b> {g.rule}
          </p>
        </div>
        <div className="std-actions">
          {perhaps ? (
            <button type="button" onClick={() => go(openFile(p, next))} className="std-cta">
              <span>{'Next · ' + (alt ? 'Request ' + (next + 1) : perhaps.label)}</span>
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          ) : (
            <>
              <button type="button" className="std-cta" onClick={() => go(pristineFile(p, 0))}>
                Try four new cases
                <ArrowRight size={20} aria-hidden="true" />
              </button>
              {exit ? (
                <button className="std-alt" type="button" onClick={exit}>
                  Keep reading
                </button>
              ) : null}
            </>
          )}
        </div>
        <div className="std-under" key={'detail-' + g.number}>
          <Cue g={g} />
          <Lower name="A pharmacy example">
            <p>{g.example}</p>
            <p>{g.contrast}</p>
          </Lower>
        </div>
      </div>
    </div>
  );
}

function Practice({
  p,
  go,
  exit,
  onComplete,
}: {
  p: FileProgress;
  go: Change;
  exit?: () => void;
  onComplete?: (result: FileProgress) => void;
}) {
  const guide = manuals[p.current]!;
  const feedback = p.stage === 'feedback';
  const reason = p.stage === 'explain';
  const ask = p.stage === 'choose';
  const good = p.pick === p.current;
  const clueGood = reasonWasRight(p);
  const end = p.trial === manuals.length - 1;
  const answers = reason ? [guide.reason, guide.near] : [];
  if (reasonOrder[p.trial]) answers.reverse();
  const items = reason ? answers : fileOrder[p.trial]!.map((i) => manuals[i]!.number);
  const [selected, pick] = useState<number | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const message = useId();
  useLayoutEffect(() => {
    head.current?.focus({ preventScroll: true });
  }, [p.stage, p.trial]);
  const review = () => go({ ...firstFile(p.current), read: manuals.map((_, i) => i) });
  return (
    <div className="std-case">
      <div className="std-problem">
        <div className="std-scene-head">
          <h3 ref={head} tabIndex={-1}>
            {exit ? guide.scene : 'Case ' + (p.trial + 1) + ' of ' + manuals.length}
          </h3>
          {!feedback ? (
            <button
              type="button"
              className="std-hint"
              disabled={p.help}
              onClick={() => go({ ...p, help: true })}
              aria-controls={message}
            >
              <Eye size={17} aria-hidden="true" />
              {p.help ? 'Hint shown' : 'Show a hint'}
            </button>
          ) : null}
        </div>
        <p className="std-question">{guide.challenge}</p>
        {reason ? (
          <p className="std-first">
            <span>Your choice</span> <b>ISO/IEC {manuals[p.pick!]!.number}</b>
          </p>
        ) : null}
        <div id={message} role="status">
          {p.help && !feedback ? <p className="std-prompt">{guide.prompt}</p> : null}
        </div>
      </div>
      {feedback ? (
        <div className="std-correction" role="status">
          <div className="std-verdict">
            {!good
              ? 'Compare the two documents'
              : !clueGood
                ? 'Right number. Check the reason.'
                : p.help
                  ? 'Right with a hint'
                  : 'Right number and reason'}
          </div>
          {p.revision !== 2 && <p>This result is from an earlier case. Here is the updated example.</p>}
          <div className="std-rationale">
            <strong>
              ISO/IEC {guide.number} · {guide.label}
            </strong>
            <p>{guide.rationale}</p>
          </div>
          {!good && p.revision === 2 ? (
            <p>
              You picked {manuals[p.pick!]!.number}. That guide {manuals[p.pick!]!.rule}
            </p>
          ) : null}
          {!clueGood ? <p>{guide.distinction}</p> : null}
          {end ? (
            <div className="std-finish">
              <strong>{p.first} of 4</strong> with the right document and reason, without hints.
              <p>
                {p.later.length
                  ? 'Revisit ' + p.later.map((i) => manuals[i]!.number).join(', ') + '.'
                  : 'Try it again another day without looking.'}{' '}
                This practice result is separate from your exam score.
              </p>
            </div>
          ) : null}
          {end ? (
            <button
              type="button"
              className="std-cta"
              onClick={() => {
                if (p.later.length) go({ ...firstFile(p.later[0]), read: p.read });
                else if (exit) exit();
                else review();
              }}
            >
              {p.later.length
                ? 'Review ' + manuals[p.later[0]!]!.number
                : exit
                  ? 'Next lesson'
                  : 'Back to the guides'}
              <ArrowRight aria-hidden="true" size={20} />
            </button>
          ) : (
            <button type="button" className="std-cta" onClick={() => go(pristineFile(p, p.trial + 1))}>
              Next case
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      ) : (
        <div className="std-answers">
          <h4>{ask ? 'Which document fits this request?' : 'Which fact determines the choice?'}</h4>
          <div
            className={ask ? 'std-options' : 'std-options why'}
            role="group"
            aria-label={ask ? 'Document number' : 'Reason'}
          >
            {items.map((a, i) => (
              <button type="button" key={a} aria-pressed={selected === i} onClick={() => pick(i)}>
                {ask ? (
                  <>
                    <span>ISO/IEC</span> <b>{a}</b>
                  </>
                ) : (
                  a
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="std-cta"
            disabled={selected === null}
            onClick={() => {
              if (selected === null) return;
              if (reason) {
                const result = resolveFile(p, p.pick!, selected);
                go(result);
                if (end) onComplete?.(result);
              } else go({ ...p, stage: 'explain', pick: fileOrder[p.trial]![selected]! });
              pick(null);
            }}
          >
            {reason ? 'Check my reasoning' : 'Choose the reason'}
            <ArrowRight aria-hidden="true" size={20} />
          </button>
        </div>
      )}
      {!exit && (!end || !feedback) ? (
        <button type="button" className="std-hint return" onClick={review}>
          <ArrowLeft size={18} aria-hidden="true" />
          Leave practice and review
        </button>
      ) : null}
    </div>
  );
}
export function StandardLesson({
  view = 'books',
  state,
  change,
  start = 0,
  onFinish,
  onComplete,
  showSources = true,
}: {
  view?: StandardApproach;
  state?: FileProgress;
  change?: Change;
  start?: number;
  onFinish?: () => void;
  onComplete?: (result: FileProgress) => void;
  showSources?: boolean;
}) {
  const [value, set] = useState(() => firstFile(start));
  const p = state ?? value;
  const top = useRef<HTMLElement>(null);
  const learn = p.stage === 'learn';
  const go = (next: FileProgress) => {
    set(next);
    change?.(next);
    if (typeof window !== 'undefined' && top.current && top.current.getBoundingClientRect().top < 0)
      top.current.scrollIntoView?.({ block: 'start' });
  };
  return (
    <section className="jv std" ref={top} aria-label="AI standards">
      {learn ? (
        <Observe p={p} side={view} go={go} exit={onFinish} />
      ) : (
        <Practice p={p} go={go} onComplete={onComplete} exit={onFinish} />
      )}
      {learn && showSources ? (
        <div className="std-bottom">
          <Lower name="Which three does AIGP name?">
            <p>
              The AIGP outline lists 22989, 42001 and 42005 in section II.D. We include 23894 to help you
              distinguish managing a risk from assessing an impact.
            </p>
          </Lower>
          <Lower name="What ISO and IEC mean">
            <StandardDefinitions />
          </Lower>
          <Lower name="References">
            <p>
              These study guides are Jargon originals. The marks on their covers are memory cues. Check the
              documents for the official scope.
            </p>
            {manualRefs.map(([title, url]) => (
              <a key={title} href={url} target="_blank" rel="noreferrer">
                {title}
                <ExternalLink aria-hidden="true" size={16} />
              </a>
            ))}
          </Lower>
        </div>
      ) : null}
    </section>
  );
}
