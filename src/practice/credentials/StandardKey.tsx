import { useState } from 'react';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import { PronounceButton } from '../../components/pronounce-button';
import { publisherNames, shortName, iecRole, jointRole, labelReferences } from './publishers';
import { manuals } from './standard-files';
import { GuideCover } from './StandardLesson';
import './standard-key.css';

const detail = [
  shortName,
  iecRole,
  'Think of a catalog number. A different number can point to a different document. You learn its purpose from its title.',
  'The colon separates the document number from its publication year. The digits before the colon need no decoding.',
];

function Part({ code, text }: { code: string; text: string }) {
  return code === 'IEC' ? (
    <>
      {text.split(' ').map((w, i) => (
        <span key={w}>
          {i ? ' ' : ''}
          <strong>{w[0]}</strong>
          {w.slice(1)}
        </span>
      ))}
    </>
  ) : (
    <>{text}</>
  );
}

export function StandardKey({ onNext }: { onNext: () => void }) {
  const [focus, set] = useState<number | null>(0);
  const [shown, show] = useState(false);
  const g = manuals[0]!;
  const pieces = [
    ['ISO', publisherNames.ISO],
    ['IEC', publisherNames.IEC],
    [g.number, 'Document number · AI management systems'],
    [String(g.year), 'Year of this edition'],
  ] as const;
  const part = (i: 0 | 1 | 2 | 3) => <b data-on={focus === i}>{pieces[i][0]}</b>;
  const words = pieces.map(([k, v]) => k + '. ' + v + '.').join(' ');
  const picked = focus === null ? jointRole : detail[focus];
  return (
    <section className="std read-label" aria-label="Read an international standard number">
      <div className="std-layout">
        <div className="std-table">
          <h2>how to read the label</h2>
          <p className="label-lead">
            Standards give rules or guidance. This one covers artificial intelligence (AI).
          </p>
          <div className="std-book" data-sample="true" aria-hidden="true">
            <GuideCover i={0} />
          </div>
        </div>
        <div className="key-parts">
          <div className="key-id">
            <div className="key-code">
              <span>
                {part(0)}/{part(1)}
              </span>{' '}
              <span>
                {part(2)}:{part(3)}
              </span>
            </div>
            <PronounceButton className="std-audio" label="Hear the label explained" text={words + ' ' + picked} />
          </div>
          <div className="key-split" role="group" aria-label="Tap a part of the name to learn more">
            {pieces.map(([k, v], i) => (
              <button
                className="key-row"
                key={k}
                type="button"
                aria-expanded={i === focus}
                onClick={() => set(i === focus ? null : i)}
              >
                <b>{k}</b>
                <span>
                  <Part code={k} text={v} />
                </span>
                <ChevronDown size={16} aria-hidden="true" />
                {focus === i ? <span className="key-extra">{detail[i]}</span> : null}
              </button>
            ))}
          </div>
          <div className="key-byline">
            <span aria-hidden="true">/</span>
            <p>{jointRole}</p>
          </div>
          <button type="button" className="std-cta" onClick={onNext}>
            Explore the four standards
            <ArrowRight size={19} aria-hidden="true" />
          </button>
          <details className="std-more key-ref" onToggle={(e) => show(e.currentTarget.open)}>
            <summary>
              References
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div>
              {shown &&
                labelReferences.map(([name, url]) => (
                  <a key={name} href={url} target="_blank" rel="noreferrer">
                    {name}
                    <ExternalLink size={16} />
                  </a>
                ))}
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
