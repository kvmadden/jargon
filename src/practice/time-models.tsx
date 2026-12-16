import { useState } from 'react';

const months = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const slider = 'block min-h-[44px] w-full accent-accent-jargon-hi';
const grid = 'grid grid-cols-12 gap-px text-center text-xs tabular-nums';

// Inclusive dates in the fictional portfolio from systems-delivery.
// Count the union so a month shared by all three projects still contributes one.
export function ProjectModel() {
  const [queue, setQueue] = useState(3);
  const [reporting, setReporting] = useState(8);
  const projects = [
    { name: 'Migration', start: 1, end: 4 },
    { name: 'Queue redesign', start: queue, end: queue + 3 },
    { name: 'Reporting', start: reporting, end: reporting + 1 },
  ];
  const counts = months.map((_, i) => projects.filter(p => p.start <= i + 1 && p.end >= i + 1).length);
  const total = counts.filter(n => n > 0).length;
  const overlap = months.filter((_, i) => counts[i]! > 1);
  const shared = overlap.length > 1 ? overlap.slice(0, -1).join(', ') + ' and ' + overlap[overlap.length - 1] : overlap[0];
  const period = (start: number, end: number) => months[start - 1] + ' to ' + months[end - 1];
  return <section className="space-y-3 rounded-lg bg-bg-base p-4">
    <h3 className="text-lg font-semibold">can you cover ten distinct months?</h3>
    <p className="text-sm">Keep the migration fixed. Move the other two projects without changing their length. Each active month counts once, even when projects overlap.</p>
    <div className="space-y-2" role="img" aria-label={projects.map(p => p.name + ' from ' + period(p.start, p.end)).join('. ') +
      '. Active months include ' + months.filter((_, i) => counts[i]).join(', ') + '.'}>
      <div className={grid + ' text-text-secondary'}>{months.map(m => <span key={m}>{m[0]}</span>)}</div>
      {projects.map(p => <div key={p.name}>
        <p className="mb-1 text-sm">{p.name} · {months[p.start - 1]!.slice(0, 3)}–{months[p.end - 1]!.slice(0, 3)}</p>
        <div className={grid}>
          {months.map((m, i) => <span key={m} className={'h-3 rounded-sm bg-accent-jargon-hi ' +
            (i + 1 >= p.start && i + 1 <= p.end ? '' : 'opacity-10')} />)}
        </div>
      </div>)}
      <div className="border-t border-border-default pt-2">
        <p className="mb-1 text-sm">projects in each month</p>
        <div className={grid}>
          {months.map((m, i) => <span key={m} className={counts[i]! > 1 ? 'rounded bg-accent-jargon-hi/20 font-semibold text-accent-jargon-hi' : ''}>{counts[i]}</span>)}
        </div>
      </div>
    </div>
    <label className="block text-sm">queue redesign · {period(queue, queue + 3)}
      <input type="range" className={slider} min={1} max={9} step={1} value={queue}
        aria-label="queue redesign start month" aria-valuetext={months[queue - 1]} onChange={e => setQueue(Number(e.target.value))} />
    </label>
    <label className="block text-sm">reporting · {period(reporting, reporting + 1)}
      <input type="range" className={slider} min={1} max={11} step={1} value={reporting}
        aria-label="reporting start month" aria-valuetext={months[reporting - 1]} onChange={e => setReporting(Number(e.target.value))} />
    </label>
    <output className="block space-y-1 text-sm tabular-nums" aria-live="polite">
      <span className="block"><strong>{total} active months</strong></span>
      <span className="block">4 + 4 + 2 − {10 - total} = {total}</span>
      <span className="block">{overlap.length ? 'Projects overlap in ' + shared + '. Subtract one extra count for every project after the first in each month.' :
        'No overlap. All ten months of project work fall in separate calendar months.'}</span>
    </output>
  </section>;
}

// https://csrc.nist.gov/glossary/term/recovery_time_objective
// https://csrc.nist.gov/glossary/term/recovery_point_objective
// Second drill in exam-health-it. One continuous 75-minute scale, 15 minutes before the outage and 60 after.
const clock = (offset: number) => {
  const minute = 14 * 60 + 20 + offset;
  return Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0');
};
const target = (actual: number, limit: number) => actual > limit
  ? 'missed by ' + (actual - limit) + ' min' : actual === limit ? 'met exactly' : 'met';

export function OutageModel() {
  const [downtime, setDowntime] = useState(50);
  const [gap, setGap] = useState(3);
  const position = (offset: number) => (15 + offset) / 75 * 100 + '%';
  return <section className="space-y-3 rounded-lg bg-bg-base p-4">
    <h3 className="text-lg font-semibold">can you meet both recovery targets?</h3>
    <p className="text-sm">The service stops at 14:20. Read left for the gap in recovered data and right for downtime. The dashed lines mark the two limits.</p>
    <div className="relative h-[112px] text-xs tabular-nums" role="img"
      aria-label={'Records through ' + clock(-gap) + ', outage at 14:20, service back at ' + clock(downtime) + '. Data must reach 14:15. Service is due by 15:05.'}>
      <span className="absolute top-0 -translate-x-1/2 whitespace-nowrap font-semibold" style={{ left: position(0) }}>14:20</span>
      <div className="absolute inset-x-0 top-8 h-6 rounded bg-surface-card">
        <span className="absolute inset-y-0 rounded-l-sm bg-accent-jargon-hi/50"
          style={{ left: position(-gap), width: gap / 75 * 100 + '%' }} />
        <span className="absolute inset-y-0 rounded-r-sm bg-accent-jargon-hi"
          style={{ left: position(0), width: downtime / 75 * 100 + '%' }} />
      </div>
      <span className="absolute top-[20px] h-[40px] border-l-2 border-current" style={{ left: position(0) }} />
      {[-5, 45].map(offset => <div key={offset} className="absolute top-6" style={{ left: position(offset) }}>
        <div className="h-[44px] border-l border-dashed border-current" />
        <div className="absolute -translate-x-1/2 text-center">
          {clock(offset)}<br />{offset < 0 ? 'RPO' : 'RTO'}
        </div>
      </div>)}
    </div>
    <label className="block text-sm tabular-nums">downtime · {downtime} min · back at {clock(downtime)}
      <input type="range" className={slider} min={0} max={60} step={1} value={downtime}
        aria-label="downtime in minutes" aria-valuetext={downtime + ' minutes, back at ' + clock(downtime)}
        onChange={e => setDowntime(Number(e.target.value))} />
    </label>
    <label className="block text-sm tabular-nums">data gap · {gap} min · records through {clock(-gap)}
      <input type="range" className={slider} min={0} max={15} step={1} value={gap}
        aria-label="data gap in minutes" aria-valuetext={gap + ' minutes, records through ' + clock(-gap)}
        onChange={e => setGap(Number(e.target.value))} />
    </label>
    <output className="block space-y-1 text-sm tabular-nums" aria-live="polite">
      <span className="block"><strong>RTO {target(downtime, 45)}</strong> · {downtime} min down · 45 min limit</span>
      <span className="block"><strong>RPO {target(gap, 5)}</strong> · {gap} min gap · 5 min limit</span>
      <span className="block">{downtime > 45 && gap > 5 ? 'Review both the recovery steps and the freshness of the restored copy.' :
        downtime > 45 ? 'Look for the slowest step in bringing service back.' :
        gap > 5 ? 'Check whether a more recent copy of the records can be recovered.' :
        'Both targets hold. Try changing one interval while keeping the other fixed.'}</span>
    </output>
  </section>;
}
