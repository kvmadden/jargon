import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, ChevronRight, Plus, Clock3 } from 'lucide-react';
import { ExamLinks } from './ExamLinks';
import { RecallVisit } from './RecallVisit';
import { nextReview, type Review } from './later';
import { Wordmark } from '../../components/wordmark';
import { exam, mini, courses, sections, studyTracks, nudge, courseName, storyPath } from './catalog';
import { readMark, type Mark } from './saves';
import { learnPath, minutes } from './reader';
import { trackInfo, type Track } from './packs';
import { GuideCover } from './StandardLesson';
import { savedStatus } from './Diagnostic';
import { full } from './full';
import { checkpoint } from './checkpoint';
import './reading.css';

type Status = ReturnType<typeof savedStatus>;
function Reminder({ status, small }: { status: Status; small: boolean }) {
  if (!status || status === 'done') return null;
  return (
    <Link className="lr-timer" to={small ? mini : exam}>
      <Clock3 size={20} />
      <span>The timer is running. Resume the {small ? '20-minute check' : 'full diagnostic'}.</span>
      <ArrowRight size={18} />
    </Link>
  );
}
export function Library({
  user,
  offline,
  tools,
  history,
}: {
  user: string;
  offline: boolean;
  tools: ReactNode;
  history: (k: Track) => string;
}) {
  const [active, review] = useState<Review | null>(null);
  const [marks, setMarks] = useState(
    () => Object.fromEntries(studyTracks.map((t) => [t, readMark(user, t)])) as Record<Track, Mark>,
  );
  const [lead] = useState(() => studyTracks.reduce((a, b) => (marks[b].readAt > marks[a].readAt ? b : a)));
  const m = marks[lead];
  const fullPhase = savedStatus(full, user),
    shortPhase = savedStatus(checkpoint, user);
  const due = [fullPhase, shortPhase].some((phase) => phase && phase !== 'done')
    ? null
    : nextReview(marks, Date.now());
  if (active)
    return (
      <RecallVisit
        user={user}
        review={active}
        mark={marks[active.track]}
        done={() => {
          setMarks({ ...marks, [active.track]: readMark(user, active.track) });
          review(null);
        }}
      />
    );
  const row = sections[lead].find((r) => r.card.id === m.id)!;
  const opening = !m.changed;
  const time = minutes(row.group.cards);
  const leadTitle = m.finished
    ? 'your reading recap'
    : lead === 'AIGP' && opening
      ? 'what do the numbers mean?'
      : row.card.title;
  return (
    <section className="lr lr-hub">
      <header className="lr-bar">
        {offline ? (
          <Wordmark size={21} />
        ) : (
          <Link to="/practice">
            <ArrowLeft aria-hidden="true" size={18} />
            All practice
          </Link>
        )}
        <h1>certification study</h1>
      </header>
      <Reminder status={fullPhase} small={false} />
      <Reminder status={shortPhase} small />
      <div className="lr-main">
        <div className="lr-lead" key={lead}>
          {due ? (
            <>
              <div className="lr-tiny">{due.track} · one short review</div>
              <h2>what stuck?</h2>
              <p>
                A question from a chapter you’ve read. Say the answer before you look. Your place in the lesson
                stays saved.
              </p>
              <button type="button" className="lr-go" onClick={() => review(due)}>
                Try one from memory <ArrowRight size={20} aria-hidden="true" />
              </button>
              <Link className="lr-inline" to={learnPath(lead)}>
                Keep reading {lead}
              </Link>
            </>
          ) : (
            <>
              <div className="lr-tiny">
                {lead} · {trackInfo[lead].name}
              </div>
              <h2>{leadTitle}</h2>
              {lead === 'AIGP' &&
              ['label', 'the-numbers'].includes(m.id) &&
              m.file.stage === 'learn' &&
              m.view === 'books' &&
              !m.finished ? (
                <div aria-hidden="true" className="std lr-sample">
                  <div className="std-table">
                    <div className="std-book" data-sample="true">
                      <GuideCover i={m.id === 'label' ? 0 : m.file.current} />
                    </div>
                  </div>
                </div>
              ) : null}
              <p>
                {m.finished
                  ? 'Pick a topic to revisit or try a decision from memory.'
                  : opening
                    ? nudge[lead]
                    : m.file.stage !== 'learn' && m.id === 'the-numbers'
                      ? 'Continue case ' + (m.file.trial + 1) + ' of 4.'
                      : row.group.name + ' · Part ' + (row.step + 1) + ' of ' + row.group.cards.length}
              </p>
              <Link className="lr-go" to={learnPath(lead)}>
                {m.finished ? 'See my recap' : opening ? 'Start ' + lead : 'Resume ' + lead}
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
              {!m.finished ? (
                <div className="lr-small">
                  {opening ? 'First' : 'This'} chapter · about {time} min to read
                </div>
              ) : null}
            </>
          )}
        </div>
        <div className="lr-choices">
          <h2>study paths</h2>
          <nav aria-label="Study paths">
            {studyTracks.map((t) => {
              const course = courses[t],
                mark = marks[t];
              return (
                <Link key={t} className="lr-track" to={learnPath(t)}>
                  <b>{t}</b>
                  <span>
                    {courseName[t]}
                    <small>
                      {t === 'CSPO' ? 'Short primer · no exam' : course.chapters.length + ' chapters'}
                      {mark.changed ? ' · ' + mark.seen.length + '/' + sections[t].length + ' visited' : ''}
                    </small>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </Link>
              );
            })}
          </nav>
          <details>
            <summary>
              Practice a decision
              <Plus size={18} />
            </summary>
            {studyTracks.map((t) => (
              <Link key={t} className="lr-next-row" to={storyPath(t)}>
                <span>
                  {t} · {trackInfo[t].title}
                  <small>{history(t)}</small>
                </span>
                <ArrowRight size={18} />
              </Link>
            ))}
          </details>
          <details>
            <summary>
              AIGP practice exams
              <Plus size={18} />
            </summary>
            <ExamLinks user={user} />
          </details>
          <div className="lr-tools">{tools}</div>
        </div>
      </div>
      <footer className="lr-tail">
        Progress stays in this browser{offline ? ' with this file' : ''}. You can stop after any page.
      </footer>
    </section>
  );
}
