import { useState } from 'react';
import type { Sample } from '../../lib/demo-links';
import { Limits } from '../analytics/variation';
import { ClaimTally, EarnedValue, FaxView, Switch } from '../credentials/Visuals';
import { claims, groups, views, percent } from '../credentials/claims';

function Evaluation() {
  const [metric, select] = useState(0);
  const v = views[metric];
  return <section aria-label="claims audit" className="sample-example">
    <p>Reviewers checked {groups.reduce((n, g) => n + g.count, claims.clear)} claims. The chart leaves out the {claims.clear} with no flag or error.</p>
    <div className="jv jv-walk">
      <Switch name="Rate" value={metric} options={['Precision', 'Recall']} onChange={select} />
      <p className="font-semibold jv-stable" data-fit={views[1 - metric].why}><span>{v.why}</span></p>
      <ClaimTally screen={metric + 1} />
      <div role="status" aria-atomic="true" className="jv-insight">
        <div className="jv-equation jv-math">
          <span>{v.count} ÷ {v.base} =</span><b>{percent(v.count, v.base)}</b>
        </div>
        <p className="jv-stable" data-fit={views[1 - metric].cue}><span>{v.cue}</span></p>
      </div>
    </div>
    <p className="sample-rule">To find misses, check unflagged claims.</p>
  </section>;
}

export function CredentialExample({ topic }: { topic: Exclude<Sample, 'systems'> }) {
  switch (topic) {
    case 'AIGP':
      return <Evaluation />;
    case 'CPHQ':
      return <section aria-label="control chart" className="sample-example">
        <Limits guided={false} />
      </section>;
    case 'PMP':
      return <section aria-label="upgrade project" className="sample-example">
        <p>Each upgrade earns $10,000 of budgeted value when finished. Try to reach 1.00.</p>
        <EarnedValue focusPair />
      </section>;
    case 'CSPO':
      return <section aria-label="member paperwork" className="sample-example">
        <p>A member faxed the same packet three times. All three arrived without page 2.</p>
        <FaxView />
        <p className="sample-rule">The Product Owner decides what comes first in the Product Backlog. Test both ideas with members. What gets easier or harder?</p>
      </section>;
  }
}
