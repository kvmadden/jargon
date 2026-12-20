import { useState } from 'react';
import { coverageRows } from './evidence';
import { managedCareCases } from './managed-care';

// Keep the lesson's fills and treatment window intact for the next attempt.
export function coverageAt(day: number, reversed = false) {
  const history = managedCareCases.find(item => item.id === 'mc-pdc')?.evidence;
  if (history?.kind !== 'timeline') throw new Error('missing refill history');
  const fills = history.fills.map(([date, supply], i): [number, number] => [i === 2 ? day : date, supply]);
  const rows = coverageRows({ ...history, fills: reversed ? fills.slice(0, 2) : fills }, true);
  const last = rows[2];
  const days = Array.from({ length: history.days }, (_, i) =>
    rows.findIndex(row => row.start <= i + 1 && i + 1 <= row.end));
  const covered = days.filter(index => index >= 0).length;
  const outside = last ? last.start + last.supply - 1 - last.end : 0;
  return { days, covered, outside, start: last?.start, end: last?.end };
}

export function CoverageModel() {
  const [day, setDay] = useState(81);
  const [reversed, setReversed] = useState(false);
  const { days, covered, start, end, outside } = coverageAt(day, reversed);
  const qualifies = covered >= 80;
  return <section aria-label="Refill timing model" className="space-y-3 rounded-lg bg-bg-base p-3 text-sm sm:p-4">
    <h3 className="text-lg font-semibold">how much can one day change?</h3>
    <p>{reversed ? 'The last claim was reversed. Turn it back on to compare fill dates.' : 'Keep the first two fills on days 1 and 26. Try day 82, then day 80 for the last fill. What changes if that claim is reversed?'}</p>
    <div className="grid min-w-0 grid-cols-2 gap-2">
      <div><span className="block text-text-secondary">A’s PDC</span>
        <strong className="text-2xl tabular-nums">{covered}%</strong></div>
      <div><span className="block text-text-secondary">group at 80%+</span>
        <strong className="text-2xl tabular-nums">{qualifies ? '3/5' : '2/5'}</strong>
        <span className="tabular-nums"> · {qualifies ? 60 : 40}%</span></div>
    </div>
    <div className="grid items-center gap-3 sm:grid-cols-2">
      <svg viewBox="0 0 246 173" className="mx-auto w-full max-w-xs" role="img"
        aria-label={'100 day window. First two fills cover days 1 through 60. ' +
          (reversed ? 'Last claim reversed. ' : 'Last fill covers days ' + start + ' through ' + end + '. ') + (100 - covered) + ' uncovered days.'}>
        {Array.from({ length: 10 }, (_, i) => <text key={i} x="48" y={i * 17 + 12} fontSize="12" fill="currentColor" textAnchor="end">{10 * i + 1}–{10 * i + 10}</text>)}
        {days.map((fill, i) => <g key={i} transform={'translate(' + (55 + (i % 10) * 19) + ' ' + (1 + Math.floor(i / 10) * 17) + ')'}>
          {fill < 0 ? <path d="M3 7H12" stroke="currentColor" strokeWidth="1.5" opacity=".65" />
            : fill === 2 ? <circle cx="7.5" cy="7" r="6.5" fill="var(--accent-jargon-hi)" />
              : <rect width="15" height="14" rx="2" fill="currentColor" opacity=".72" />}
        </g>)}
      </svg>
      <div className="space-y-1">
        <p>Each mark is one day. Squares cover days 1–60, including five days carried forward.</p>
        <p>{reversed ? 'No replacement fill is on file. Dashes mark days 61–100.' : 'Dots show the last fill. Dashes show gaps.'}</p>
      </div>
    </div>
    <label className="flex min-h-[44px] cursor-pointer items-center gap-3 font-semibold">
      <input className="h-[20px] w-[20px] shrink-0 accent-accent-jargon-hi" type="checkbox" checked={reversed}
        onChange={event => setReversed(event.target.checked)} />
      last claim reversed · no replacement
    </label>
    <fieldset disabled={reversed} className="min-w-0 disabled:opacity-60">
      <label className="block font-semibold tabular-nums">last fill · day {day}
        <input className="block min-h-[44px] w-full accent-accent-jargon-hi" type="range" min={51} max={100}
          value={day} disabled={reversed} aria-label="Last refill day" aria-valuetext={'day ' + day}
          onChange={e => setDay(Number(e.target.value))} />
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Compare refill days">
        {[80, 81, 82].map(n => <button key={n} type="button" aria-pressed={day === n} onClick={() => setDay(n)}
          className="min-h-[44px] flex-1 rounded-lg border border-border-default px-1 font-semibold aria-pressed:bg-accent-jargon-lo aria-pressed:underline underline-offset-4">day {n}</button>)}
      </div>
    </fieldset>
    <output className="block leading-relaxed" aria-live="polite" aria-atomic="true">
      <strong>{covered} of 100 covered.</strong>{' '}
      {reversed ? <>The last fill no longer counts. A still has two valid fills and stays in this exercise’s denominator. Check for a replacement claim and verify access before assuming missed doses.</> : <>
        {start > day && 'Early supply starts counting on day ' + start + '. '}
        {outside ? outside + (outside === 1 ? ' day falls' : ' days fall') + ' after day 100. ' : 'All 90 days of supply fit. '}
        {day === 82 ? 'One day later drops A below 80%. In this small group, the qualifying rate falls 20 percentage points.'
          : day > 82 ? 'Only D and E qualify. Find the latest fill date that brings A back to 80%.'
          : day === 81 ? 'A qualifies exactly at 80%, along with D and E. Try day 82.'
          : 'A gained coverage, but the same three members qualify. Try day 82 to see when the group changes.'}
      </>}
    </output>
    <p className="text-text-secondary">This fictional 100-day window assumes five eligible members and one ingredient for A. Claims estimate supply. Ask about actual use.</p>
  </section>;
}
