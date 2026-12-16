import { useState } from 'react';

type Control = { label: string; value: number; onChange: (value: number) => void };

export function Range({ label, value, onChange, min, max, step = 1, display }: Control & {
  min: number; max: number; step?: number; display?: string;
}) {
  return <label className="block">
    <span className="flex flex-wrap justify-between gap-2 text-sm">
      <span>{label}</span>
      <strong className="tabular-nums text-accent-jargon-hi">{display ?? value}</strong>
    </span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-label={label} aria-valuetext={display} onChange={e => onChange(e.currentTarget.valueAsNumber)}
      className="block h-[44px] w-full cursor-pointer accent-accent-jargon-hi" />
  </label>;
}

export function Choices({ label, value, onChange, options }: Control & { options: readonly string[] }) {
  return <fieldset className="min-w-0">
    <legend className="mb-2 text-sm text-text-secondary">{label}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map((option, i) => <button type="button" key={option} aria-pressed={i === value}
        className={'min-h-[44px] flex-auto rounded-lg border px-2 py-1 text-sm font-medium ' + (i === value
          ? 'border-accent-jargon-hi bg-bg-base text-accent-jargon-hi'
          : 'border-border-default bg-bg-base')}
        onClick={() => onChange(i)}>{option}</button>)}
    </div>
  </fieldset>;
}

export function Check({ question, pass, hint, why }: {
  question: string; pass: boolean; hint: string; why: string;
}) {
  const [answer, setAnswer] = useState<boolean>();
  // Feedback describes the submitted state. Never reveal a solution on slider movement.
  if (answer !== undefined && answer !== pass) setAnswer(undefined);
  return <div className="space-y-2 rounded-xl border border-border-default bg-bg-base p-3">
    <p className="font-medium">{question}</p>
    <button type="button" onClick={() => setAnswer(pass)}
      className="min-h-[44px] rounded-lg border border-accent-jargon-hi px-4 text-sm font-semibold text-accent-jargon-hi">
      check my setup
    </button>
    <p role="status" className="text-sm empty:hidden">{answer === undefined ? null : answer
      ? <><strong>you got it. </strong>{why}</>
      : <><strong>try again. </strong>{hint}</>}</p>
  </div>;
}
