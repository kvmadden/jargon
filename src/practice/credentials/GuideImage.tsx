import type { PrintSubject } from './standard-files';

// One contour language, one object per purpose. All four share a square art
// board and baseline. The words on the cover carry the lesson on their own.
const drawings = {
  management: (
    <>
      <rect x="24" y="18" width="80" height="99" rx="9" />
      <rect x="44" y="10" width="40" height="19" rx="6" fill="var(--std-paper)" />
      <path d="m43 70 14 14 28-32" fill="none" strokeWidth="7" />
    </>
  ),
  risk: (
    <>
      <path d="M55 21Q64 5 73 21L118 99Q125 112 109 112H19Q3 112 10 99Z" />
      <path d="M64 48V75" strokeWidth="8" />
      <circle cx="64" cy="93" r="4.5" fill="currentColor" stroke="none" />
    </>
  ),
  impact: (
    <>
      <circle cx="89" cy="40" r="17" />
      <path d="M60 106V95C60 76 73 67 89 67S119 76 119 95V106Z" />
      <circle cx="42" cy="36" r="21" />
      <path d="M7 113V99C7 78 21 68 42 68S77 78 77 99V113Z" fill="var(--std-paper)" />
    </>
  ),
  terms: (
    <>
      <path d="M8 22Q38 12 64 28Q90 12 120 22V106Q90 96 64 112Q38 96 8 106Z" />
      <path d="M64 28V112" fill="none" />
      <path d="M86 20V56L96 48L106 54V19Q96 18 86 20Z" fill="currentColor" strokeWidth="2" />
    </>
  ),
};
export function GuideImage({ subject }: { subject: PrintSubject }) {
  return (
    <svg
      className="std-symbol"
      aria-hidden="true"
      viewBox="0 0 128 128"
      fill="var(--print-white)"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {drawings[subject]}
    </svg>
  );
}
