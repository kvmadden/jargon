import { ExplainExample } from '../ExplainTerm';
import { Tracer } from './Tracer';
import { Charter } from './Charter';
import { Reach } from './Reach';
import { Fairness } from './Fairness';
import { Forest } from './Forest';
import { Agreement } from './Agreement';
import { useState } from 'react';
import { Mailing } from './Mailing';
import { Receipt } from './Receipt';
import { Timeliness } from './Timeliness';
import { OfficialPractice } from './OfficialPractice';
import { AnotherCase } from './AnotherCase';
import { Limits, Orders, Signals } from './variation';
import { Mix, Runs, Speed } from './decisions';
import { Confidence, Tests, Waits } from './data';
import { Alerts, Risk, Studies } from './evidence';
import type { Example } from './examples';

const charts = {
  tracer: Tracer, charter: Charter, reach: Reach, fairness: Fairness, forest: Forest, agreement: Agreement,
  voice: Receipt, mailing: Mailing, timeliness: Timeliness,
  orders: Orders, limits: Limits, signals: Signals, runs: Runs,
  waits: Waits, '95% CI': Confidence, tests: Tests,
  studies: Studies, alerts: Alerts, risk: Risk, speed: Speed, mix: Mix,
};

const sources: Partial<Record<Example['kind'], [string, string]>> = {
  tracer: ['Joint Commission · tracer methodology', 'https://www.jointcommission.org/en-us/knowledge-library/support-center/survey-or-review-preparation/tracer-methodology'],
  charter: ['IHI · spreading changes', 'https://www.ihi.org/library/model-for-improvement/spreading-changes'],
  fairness: ['AHRQ · just culture', 'https://psnet.ahrq.gov/glossary/just-culture'],
  reach: ['AHRQ · discharge planning', 'https://psnet.ahrq.gov/primer/discharge-planning-and-transitions-care'],
  forest: ['Cochrane · effect measures', 'https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-06'],
  agreement: ['NCBI Bookshelf · agreement', 'https://www.ncbi.nlm.nih.gov/books/NBK519796/'],
};

export default function InteractiveExample({ item, user, practice = true }: {
  item: Example; user?: string; practice?: boolean;
}) {
  const source = sources[item.kind];
  const [round, setRound] = useState(0);
  const Chart = charts[item.kind];
  return <div className="mx-auto max-w-xl">
    <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
      <p className="text-sm text-text-secondary">try a change · unscored</p>
      <button type="button" className="min-h-[44px] text-sm font-semibold text-accent-jargon-hi"
        onClick={() => setRound(r => r + 1)}>reset</button>
    </div>
    <div className="space-y-4 leading-relaxed" key={round}>
      <Chart />
      <ExplainExample id={item.id} user={user} />
      {practice && <AnotherCase topic={item.kind} user={user} />}
    </div>
    {practice && (source ? <a className="inline-flex min-h-[44px] items-center text-sm text-accent-jargon-hi underline" href={source[1]}>{source[0]} ↗</a> :
    ['voice', 'mailing', 'timeliness'].includes(item.kind) ? <OfficialPractice /> :
    <details className="text-sm text-text-secondary">
      <summary className="cursor-pointer py-3">where the methods come from</summary>
      <ul className="space-y-3 underline underline-offset-4">
        <li><a href="https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc33.htm">NIST · attribute control charts</a></li>
        <li><a href="https://www.ihi.org/library/tools/run-chart-tool">IHI · run charts</a></li>
        <li><a href="https://stats.oarc.ucla.edu/other/mult-pkg/whatstat/">UCLA · choosing a statistical test</a></li>
        <li><a href="https://training.cochrane.org/handbook/current/chapter-15">Cochrane · interpreting effect estimates</a></li>
      </ul>
    </details>)}
  </div>;
}
