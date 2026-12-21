import type { SVGProps } from 'react';
import './case-drawing.css';

type Drawing = SVGProps<SVGSVGElement> & { label: string };

// A viewBox scales its type down with the plot. Reuse the accessible name
// for an optional text version that follows the reader’s font size.
export function CaseDrawing({ label, ...drawing }: Drawing) {
  return <figure className="case-drawing">
    <svg fontSize={15} {...drawing} role="img" aria-label={label} />
    <details key={label}>
      <summary>Read as text</summary>
      <p>{label}</p>
    </details>
  </figure>;
}
