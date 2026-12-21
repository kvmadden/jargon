import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ArrowLeft, Plus, Search, X, ChevronRight, Check, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useModalA11y } from '../../components/use-modal-a11y';
import { IdentifierDecode } from '../IdentifierDecode';
import { identifierDecodes, decodeIdentifier, normalize } from '../decoder';
import { courses, courseName, home, sections, storyPath } from './catalog';
import { minutes, type Reading, type Reference } from './reader';
import type { Track } from './packs';
import type { Mark } from './saves';
import { ExamLinks } from './ExamLinks';

export function Panel({ name, close, children }: { name: string; close: () => void; children: ReactNode }) {
  const ref = useModalA11y(true, close);
  return createPortal(
    <div
      className="lr lr-shade"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div ref={ref} className="lr-panel" role="dialog" aria-label={name} aria-modal="true" tabIndex={-1}>
        <div className="lr-panel-head">
          <h2>{name}</h2>
          <button type="button" onClick={close} aria-label="Close panel">
            <X size={20} />
          </button>
        </div>
        <div className="lr-panel-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function ReadingSources({ refs }: { refs: Reference[] }) {
  const [show, toggle] = useState(false);
  return (
    <details className="lr-refs" onToggle={(e) => toggle(e.currentTarget.open)}>
      <summary>
        References
        <Plus size={18} aria-hidden="true" />
      </summary>
      {show &&
        Array.from(new Map(refs.map(([name, url]) => [url, name]))).map(([url, name]) => (
          <a key={url} href={url} target="_blank" rel="noreferrer">
            {name}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        ))}
    </details>
  );
}
type MenuProps = {
  track: Track;
  user: string;
  mark: Mark;
  go: (id: string) => void;
  close: () => void;
  term?: string;
  lesson?: Reading;
  skip?: () => void;
};
export function ReadingMenu({ track, user, mark, go, close, term, lesson, skip }: MenuProps) {
  const [q, set] = useState('');
  const [glossary, showWords] = useState(!!term);
  const [word, pick] = useState(term);
  const [termsOpen, setTermsOpen] = useState(false);
  const topic = word ? decodeIdentifier(word) : null;
  const course = courses[track];
  const current = sections[track].find(({ card }) => card.id === mark.id);
  const id = normalize(q);
  const matchCard = (c: Reading) =>
    !id ||
    normalize(
      [
        c.title,
        c.anchor,
        ...c.facts.flatMap(([name, meaning]) => [name, meaning]),
        ...c.codes,
        c.example,
        ...(c.context ?? []),
      ].join(' '),
    ).includes(id);
  const matches = course.chapters
    .map((group) => ({ group, cards: group.cards.filter(matchCard) }))
    .filter((r) => r.cards.length);
  const found = identifierDecodes
    .filter(
      (d) =>
        !id ||
        [d.identifier, d.literalExpansion, ...d.aliases, d.meaning].some((t) => normalize(t).includes(id)),
    )
    .sort((a, b) => a.identifier.localeCompare(b.identifier));
  const page = glossary ? 'dictionary' : 'contents';
  return (
    <Panel name={topic ? 'Term guide' : track + ' · ' + page} close={close}>
      {topic ? (
        <>
          <IdentifierDecode key={topic.id} entry={topic} />
          <button className="lr-inline" type="button" onClick={() => pick(undefined)}>
            <ArrowLeft size={18} />
            {glossary ? 'All terms' : 'Back to contents'}
          </button>
        </>
      ) : (
        <>
          <nav className="lr-pick" aria-label="Browse by">
            {['Chapters', 'Dictionary'].map((t, i) => (
              <button key={t} aria-pressed={glossary === !!i} type="button" onClick={() => showWords(!!i)}>
                {t}
              </button>
            ))}
          </nav>
          <label className="lr-input">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={q}
              onChange={(e) => set(e.target.value)}
              placeholder={glossary ? 'Find any term or abbreviation' : 'Find a topic or number'}
              aria-label={glossary ? 'Search the dictionary' : 'Search chapters'}
            />
          </label>
          <div key={page} className="lr-results">
            {glossary ? (
              <>
                <p className="lr-small" role="status">
                  {found.length} {found.length === 1 ? 'entry' : 'entries'} across all four paths
                </p>
                {found.map((d) => (
                  <button type="button" className="lr-select" key={d.id} onClick={() => pick(d.id)}>
                    {d.identifier}
                    <ChevronRight size={18} />
                  </button>
                ))}
              </>
            ) : (
              <>
                {!q && (skip || lesson) && current && (
                  <>
                    <p className="lr-small">
                      Chapter {current.chapterIndex + 1} · page {current.step + 1} of{' '}
                      {current.group.cards.length}
                    </p>
                    <Link to={home} className="lr-next-row">
                      Study paths <ArrowRight size={18} />
                    </Link>
                    {skip && (
                      <button type="button" className="lr-next-row" onClick={skip}>
                        Skip example <ArrowRight size={18} aria-hidden="true" />
                      </button>
                    )}
                  </>
                )}
                {!q && lesson ? (
                  <>
                    <details open={termsOpen} onToggle={(event) => setTermsOpen(event.currentTarget.open)}>
                      <summary>
                        Terms on this page <Plus size={18} aria-hidden="true" />
                      </summary>
                      {lesson.codes.map((code) => {
                        const term = decodeIdentifier(code);
                        return (
                          term && (
                            <button
                              className="lr-select"
                              type="button"
                              key={code}
                              onClick={() => pick(term.id)}
                            >
                              {term.identifier}
                              <ChevronRight size={18} aria-hidden="true" />
                            </button>
                          )
                        );
                      })}
                    </details>
                    <ReadingSources refs={lesson.refs} />
                  </>
                ) : !q && !skip ? (
                  <div className="lr-context">
                    <strong>{courseName[track]}</strong>
                    <p>{course.focus}</p>
                    <div className="lr-small">{course.edition}</div>
                  </div>
                ) : null}
                {!matches.length ? <p role="status">No chapter matched. Try the dictionary.</p> : null}
                {matches.map(({ group, cards }) => {
                  const here = group.cards.some((c) => c.id === mark.id);
                  return (
                    <details key={group.name + (id ? 'match' : 'all')} open={here || !!id}>
                      <summary>
                        <span>
                          {group.name}
                          <small>
                            {cards.length} {cards.length === 1 ? 'page' : 'pages'} · ~{minutes(cards)} min
                          </small>
                        </span>
                        <Plus size={18} />
                      </summary>
                      {cards.map((c) => (
                        <button
                          className="lr-select"
                          aria-current={c.id === mark.id ? 'page' : undefined}
                          key={c.id}
                          type="button"
                          onClick={() => go(c.id)}
                        >
                          <span>{c.title}</span>
                          {mark.seen.includes(c.id) ? (
                            <Check size={18} aria-label="Read" />
                          ) : (
                            <ChevronRight size={18} />
                          )}
                        </button>
                      ))}
                    </details>
                  );
                })}
                {!q ? (
                  <>
                    <Link className="lr-next-row" to={storyPath(track)}>
                      Practice a decision
                      <ArrowRight size={18} />
                    </Link>
                    {track === 'AIGP' ? (
                      <details>
                        <summary>
                          Practice exams
                          <Plus size={18} />
                        </summary>
                        <ExamLinks user={user} />
                      </details>
                    ) : null}
                    {!lesson && <ReadingSources refs={[course.outline]} />}
                  </>
                ) : null}
              </>
            )}
          </div>
        </>
      )}
    </Panel>
  );
}
