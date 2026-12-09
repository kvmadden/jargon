import type { ReactNode } from 'react';
import { daysLeftLabel, shortDate, stateLabel, type GoalStatus } from '../lib/plan';

// One goal: its name, where it stands, and the pace that gets it done.

export function goalMeta(status: GoalStatus): string {
  const parts: string[] = [];
  if (status.goal.targetDate) parts.push(shortDate(status.goal.targetDate));
  parts.push(daysLeftLabel(status.daysLeft));
  parts.push(`${status.mastered} of ${status.total} terms`);
  return parts.join(' · ');
}

export function goalPace(status: GoalStatus): string {
  if (status.state === 'done') return 'every term mastered.';
  if (status.state === 'no-date') return 'set a date and jargon works out the daily pace.';
  if (status.state === 'overdue') return `${status.remaining} terms still open. move the date or keep going.`;
  const n = status.perDay ?? 0;
  if (n === 0) return 'every term is started. practice carries them to mastered.';
  return `${n} new ${n === 1 ? 'term' : 'terms'} a day gets you there.`;
}

export function GoalCard({
  status,
  lead = false,
  children,
}: {
  status: GoalStatus;
  /** The goal today's session comes from. */
  lead?: boolean;
  children?: ReactNode;
}) {
  const warn = status.state === 'behind' || status.state === 'overdue';
  const good = status.state === 'on-pace' || status.state === 'done';
  return (
    <section
      aria-label={`goal: ${status.title}`}
      className={`rounded-xl border bg-surface-card p-4 ${lead ? 'border-accent-jargon/60' : 'border-border-default'}`}
    >
      {lead && <p className="mb-1 font-mono text-xs text-accent-jargon-hi">next up</p>}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 text-base font-semibold text-text-primary">{status.title}</h3>
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs ${
            warn
              ? 'border-accent-vantage/60 text-accent-vantage'
              : good
                ? 'border-accent-jargon/60 text-accent-jargon-hi'
                : 'border-border-default text-text-secondary'
          }`}
        >
          {stateLabel(status.state)}
        </span>
      </div>
      <p className="mt-1 text-xs text-text-secondary">{goalMeta(status)}</p>
      <div
        className="mt-3 h-1 w-full overflow-hidden rounded-full bg-border-default"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={status.percent}
        aria-label={`${status.title} progress`}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${status.percent}%`, backgroundImage: 'linear-gradient(90deg, var(--accent-jargon), var(--accent-jargon-hi))' }}
        />
      </div>
      <p className="mt-3 text-sm text-text-primary/80">{goalPace(status)}</p>
      {children}
    </section>
  );
}
