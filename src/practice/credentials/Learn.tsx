import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, ChevronLeft, List, Check, Plus } from 'lucide-react';
import { StandardKey } from './StandardKey';
import { StandardLesson } from './StandardLesson';
import { ClaimWalk } from './Visuals';
import { claimWalk } from './claims';
import { sections, courses, home, storyPath } from './catalog';
import { type Track } from './packs';
import { readMark, saveMark, bookmarkKey, type Mark, type SaveNotice } from './saves';
import { ReadingMenu } from './ReadingMenu';
import { ReadingPage } from './ReadingPage';
import { ExamLinks } from './ExamLinks';
import { assignReviews } from './later';
import { firstFile, manuals } from './standard-files';
import './reading.css';

export function Learn({ user, track }: { user: string; track: Track }) {
  const pages = sections[track];
  const [mark, set] = useState(() => readMark(user, track));
  const [warning, warn] = useState<SaveNotice>('saved');
  const [recalling, setRecalling] = useState(false);
  const [panel, menu] = useState<string | null>(null);
  const view = mark.view;
  const start = useRef<HTMLElement>(null);
  const last = useRef(mark);
  const position = pages.findIndex(({ card }) => card.id === mark.id);
  const { card, group, chapterIndex, step } = pages[position]!;
  const following = pages[position + 1];
  const previous = pages[position - 1];
  const isKey = track === 'AIGP' && mark.id === 'label';
  const standards = track === 'AIGP' && mark.id === 'the-numbers';
  const practice = standards && mark.file.stage !== 'learn';
  const chart = !mark.finished && track === 'AIGP' && mark.id === 'measure';
  const label = mark.finished
    ? 'Recap'
    : practice
      ? mark.file.trial + 1 + ' / ' + manuals.length
      : step + 1 + ' / ' + group.cards.length;
  const nextText = following ? (following.group === group ? 'Next page' : 'Next chapter') : 'Finish reading';
  const save = (patch: Partial<Mark>) => {
    const next = { ...last.current, ...patch };
    if (patch.seen)
      next.rounds = assignReviews(track, last.current.rounds, next.seen, Date.now(), next.retryGuides);
    const result = saveMark(user, track, next, last.current);
    warn(result);
    set(next);
    last.current = next;
  };
  const jump = (id: string, done = false) => {
    const extra = done ? { seen: [...new Set([...last.current.seen, mark.id])] } : {};
    save({ id, finished: false, ...extra, ...(id !== mark.id ? { fact: 0 } : {}) });
    menu(null);
    if (id === mark.id) scrollTop();
  };
  const next = () => {
    if (following) jump(following.card.id, true);
    else save({ finished: true, seen: [...new Set([...last.current.seen, mark.id])] });
  };
  const reload = () => {
    setRecalling(false);
    const latest = readMark(user, track);
    set(latest);
    last.current = latest;
    warn('saved');
    menu(null);
  };
  const scrollTop = () => {
    start.current?.focus({ preventScroll: true });
    if (start.current && start.current.getBoundingClientRect().top < 56)
      start.current.scrollIntoView?.({ block: 'start' });
  };
  const part = chart ? mark.claimStep : null;
  useLayoutEffect(() => {
    if (part === null) {
      scrollTop();
      return;
    }
    // A new step starts at the heading, even if only the top bar had
    // scrolled away. Dialogs, help and changes in viewport size leave this alone.
    const current = start.current;
    current?.querySelector<HTMLElement>('.jv-heading h3')?.focus({ preventScroll: true });
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [mark.id, mark.finished, part]);
  useEffect(() => {
    function elsewhere(e: StorageEvent) {
      if (e.key === bookmarkKey(user, track) || e.key === null) warn('conflict');
    }
    window.addEventListener('storage', elsewhere);
    return () => window.removeEventListener('storage', elsewhere);
  }, [track, user]);
  const missing = pages.find(({ card: c }) => !mark.seen.includes(c.id));
  return (
    <section className="lr lr-learn" ref={start} tabIndex={-1} aria-label={track + ' study'}>
      {recalling ? null : chart ? (
        <nav className="lr-casebar" aria-label="Example">
          <button
            type="button"
            aria-label="Back"
            onClick={() => {
              if (mark.claimStep > 0) save({ claimStep: mark.claimStep - 1 });
              else if (previous) jump(previous.card.id);
            }}
          >
            <ChevronLeft size={20} aria-hidden="true" />
            <span>Back</span>
          </button>
          <h1>
            <Link to={home} aria-label="AIGP study paths" onClick={() => save({})}>
              {track}
            </Link>
            <span aria-label={'Step ' + (mark.claimStep + 1) + ' of ' + claimWalk.length}>
              {mark.claimStep + 1} / {claimWalk.length}
            </span>
          </h1>
          <button type="button" aria-label="Contents" onClick={() => menu('')} aria-haspopup="dialog">
            <List size={19} aria-hidden="true" />
            <span>Contents</span>
          </button>
        </nav>
      ) : (
        <div className={practice ? 'lr-bar lr-practice-bar' : 'lr-bar'}>
          <Link to={home} aria-label="Study paths" onClick={() => save({})}>
            <ChevronLeft aria-hidden="true" size={19} />
            <span>Study paths</span>
          </Link>
          <h1
            aria-label={
              track +
              (mark.finished || practice
                ? (practice ? ' practice ' : ' ') + label
                : ' · chapter ' + (chapterIndex + 1) + ' · page ' + (step + 1) + ' of ' + group.cards.length)
            }
          >
            {track} <span>{label}</span>
          </h1>
          {practice ? (
            <button
              type="button"
              aria-label="Leave practice and review guides"
              onClick={() => save({ file: { ...firstFile(mark.file.current), read: mark.file.read } })}
            >
              Review guides
            </button>
          ) : (
            <button type="button" aria-label="Contents" onClick={() => menu('')} aria-haspopup="dialog">
              <List size={18} aria-hidden="true" />
              <span>Contents</span>
            </button>
          )}
        </div>
      )}
      {warning === 'temporary' ? (
        <p role="alert" className="lr-warning">
          Your browser couldn’t save this page. Keep it open to hold your place.
        </p>
      ) : null}
      {warning === 'conflict' ? (
        <div role="alert" className="lr-warning">
          Another tab changed your bookmark. This tab is unsaved.
          <button className="lr-inline" type="button" onClick={reload}>
            Use the saved page
          </button>
        </div>
      ) : null}
      {panel !== null && !practice ? (
        <ReadingMenu
          track={track}
          user={user}
          mark={mark}
          go={jump}
          close={() => menu(null)}
          term={panel}
          skip={chart && mark.claimStep < claimWalk.length - 1 ? next : undefined}
          lesson={chart && mark.claimStep !== 3 ? card : undefined}
        />
      ) : null}
      {mark.finished ? (
        <div className="lr-page">
          <div className="lr-intro">
            <div className="lr-tiny">{track} · reading recap</div>
            <h2>{missing ? 'where you left off' : 'what stuck?'}</h2>
            <p className="lr-anchor">
              {mark.seen.length} of {pages.length} pages visited.{' '}
              {missing
                ? 'You can pick up the first one you skipped.'
                : 'Try explaining a term without the picture or its definition.'}
            </p>
            {missing ? (
              <button type="button" className="lr-go" onClick={() => jump(missing.card.id)}>
                Continue reading
                <ArrowRight size={19} />
              </button>
            ) : (
              <Link to={storyPath(track)} className="lr-go">
                Practice a decision
                <ArrowRight size={19} />
              </Link>
            )}
            <button type="button" className="lr-inline" onClick={() => jump(pages[0]!.card.id)}>
              <ArrowLeft size={18} />
              Read again
            </button>
          </div>
          <div className="lr-guide">
            {courses[track].chapters.map((g) => (
              <button key={g.name} className="lr-select" type="button" onClick={() => jump(g.cards[0]!.id)}>
                {g.name}
                {g.cards.every((c) => mark.seen.includes(c.id)) ? (
                  <Check aria-label="Visited" size={18} />
                ) : (
                  <ArrowRight size={18} />
                )}
              </button>
            ))}
            {track === 'AIGP' ? (
              <details>
                <summary>
                  Practice exams <Plus size={18} />
                </summary>
                <ExamLinks user={user} />
              </details>
            ) : null}
          </div>
        </div>
      ) : (
        <>
          <div key={mark.id} className="lr-body">
            {isKey ? (
              <StandardKey onNext={next} />
            ) : standards ? (
              <>
                {!practice && mark.file.current === 1 ? (
                  <p className="lr-turn">
                    <b>Extra comparison</b> · 23894 is a risk guide.
                  </p>
                ) : !practice && view === 'books' ? (
                  <p className="lr-turn">Tap the cover to see why it fits.</p>
                ) : null}
                <StandardLesson
                  state={mark.file}
                  view={view}
                  change={(file) =>
                    save({
                      file,
                      retryGuides: last.current.retryGuides || file.help || file.later.length > 0,
                    })
                  }
                  onFinish={() => {
                    if (practice) save({ file: { ...firstFile(0), read: mark.file.read } });
                    next();
                  }}
                />
              </>
            ) : chart ? (
              <ClaimWalk
                step={mark.claimStep}
                setStep={(claimStep) => save({ claimStep })}
                wide
                onFinish={next}
              />
            ) : (
              <ReadingPage
                recalling={recalling}
                setRecalling={setRecalling}
                card={card}
                track={track}
                fact={mark.fact}
                select={(fact) => save({ fact })}
                open={menu}
                next={next}
                nextText={nextText}
              />
            )}
          </div>
          {!recalling && !practice && !chart ? (
            <footer className="lr-footer">
              {previous ? (
                <button type="button" className="lr-inline" onClick={() => jump(previous.card.id)}>
                  <ArrowLeft size={18} />
                  Previous
                </button>
              ) : (
                <Link className="lr-inline" to={home} onClick={() => save({})}>
                  Pause here
                </Link>
              )}
              {standards ? (
                <button
                  type="button"
                  className="lr-inline"
                  onClick={() => save({ view: view === 'books' ? 'brief' : 'books' })}
                >
                  {view === 'books' ? 'Read without pictures' : 'Show the covers'}
                </button>
              ) : (
                <span>
                  Chapter {chapterIndex + 1} of {courses[track].chapters.length}
                </span>
              )}
            </footer>
          ) : null}
        </>
      )}
    </section>
  );
}
