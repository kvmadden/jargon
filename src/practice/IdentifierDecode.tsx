import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PronounceButton } from '../components/pronounce-button';
import { associationLabel, decodeIdentifier, type IdentifierDecode as Decode } from './decoder';
import './identifier.css';

function Expansion({ entry }: { entry: Decode }) {
  const phrase = entry.literalExpansion;
  const firstLetters = phrase
    .split(' ')
    .filter((w) => !['of', 'for', 'in', 'and', 'the'].includes(w.toLowerCase()))
    .map((w) => w[0])
    .join('');
  if (!/^[A-Za-z]+$/.test(entry.identifier) || firstLetters.toLowerCase() !== entry.identifier.toLowerCase())
    return <>{phrase}</>;
  return (
    <>
      {phrase.split(' ').map((w, i) => (
        <span key={i}>
          {i ? ' ' : ''}
          {['of', 'for', 'in', 'and', 'the'].includes(w.toLowerCase()) ? (
            w
          ) : (
            <>
              <strong>{w[0]}</strong>
              {w.slice(1)}
            </>
          )}
        </span>
      ))}
    </>
  );
}
export function IdentifierDecode({ query, entry }: { query?: string; entry?: Decode }) {
  const d = entry ?? (query ? decodeIdentifier(query) : undefined);
  const [source, show] = useState(false);
  if (!d) {
    if (!query) return null;
    return (
      <section className="identifier-entry" aria-label={'decode ' + query}>
        <b>{query}</b>
        <p>There’s no catalog decode on file. Use the definition from the lesson.</p>
      </section>
    );
  }
  const kind = d.numberAssociation.kind;
  return (
    <section className="identifier-entry" aria-label={'decode ' + d.identifier}>
      <div className="identifier-title">
        <h3>{d.identifier}</h3>
        <PronounceButton
          text={d.literalExpansion + '. ' + d.meaning}
          label={'Hear ' + d.identifier + ' explained'}
        />
      </div>
      <p className="identifier-full">
        <Expansion entry={d} />
      </p>
      <p>{d.meaning}</p>
      {d.pieces ? (
        <dl className="identifier-pieces">
          {d.pieces.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>{d.wordRoots}</p>
      )}
      <div className="identifier-cue">
        <b>
          {d.pieces && kind === 'real'
            ? 'How it fits'
            : kind === 'artificial'
              ? 'Memory trick · artificial association'
              : associationLabel(kind)}
        </b>
        <p>{d.pieces && kind === 'real' ? d.logicalExplanation : d.numberAssociation.text}</p>
      </div>
      {!d.pieces || kind !== 'real' ? (
        <details>
          <summary>Why this name?</summary>
          <p>{d.logicalExplanation}</p>
        </details>
      ) : null}
      <details>
        <summary>What can I confuse it with?</summary>
        <p>{d.confusable.join(' · ')}</p>
      </details>
      <details>
        <summary>How do I recall it?</summary>
        <p>{d.reverseReconstruction}</p>
      </details>
      <details onToggle={(e) => show(e.currentTarget.open)}>
        <summary>Reference</summary>
        {source &&
          (d.source.startsWith('http') ? (
            <a href={d.source} rel="noopener noreferrer" target="_blank">
              Read the source <ExternalLink size={16} aria-hidden="true" />
            </a>
          ) : (
            <p>{d.source}</p>
          ))}
      </details>
    </section>
  );
}
