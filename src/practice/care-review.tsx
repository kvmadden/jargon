import { useState } from 'react';
import { backupText } from './backup';
import { quiet } from './challenge';
import { careIds, interviewIds, isInterviewCase } from './study-path';
import type { CareId, PracticeId } from './study-path';
import type { Progress } from './progress';
import { Rehearsal } from './rehearsal';

const measures = ['IHI · choosing measures', 'https://www.ihi.org/library/model-for-improvement/establishing-measures'];
const stars = 'https://www.cms.gov/files/document/2027-star-ratings-technical-notes.pdf#page=';
const sources: Record<CareId, string[][]> = {
  'mc-measures': [measures],
  'mc-access': [['Medicare · drug plan rules', 'https://www.medicare.gov/health-drug-plans/part-d/what-drug-plans-cover/plan-rules']],
  'mc-pdc': [['CMS · 2027 Stars, D10', stars + '115'], ['CMS · eligible members', stars + '116'], ['CMS · overlapping fills', stars + '182']],
  'mc-equity': [measures, ['IHI · testing changes', 'https://www.ihi.org/library/model-for-improvement/testing-changes']],
  'mc-variation': [['IHI · run charts', 'https://www.ihi.org/library/tools/run-chart-tool'],
    ['Perla et al. · shift rule', 'https://www.elft.nhs.uk/sites/default/files/import-news/perla_provost_murray-run-charts-analytical-tool.pdf#page=3']],
  'mc-safety': [['IHI · RCA²', 'https://www.ihi.org/library/tools/rca2-improving-root-cause-analyses-and-actions-prevent-harm'],
    ['IHI · FMEA', 'https://www.ihi.org/library/tools/failure-modes-and-effects-analysis-fmea-tool'],
    ['AHRQ · just culture', 'https://psnet.ahrq.gov/primer/culture-safety']],
  'mc-value': [['AHRQ · estimating impact', 'https://www.ahrq.gov/ncepcr/tools/pcmh/implement/appendix-c.html']],
};
const link = 'inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi';

export function CareSources({ id }: { id: CareId }) {
  return <div className="flex flex-wrap gap-x-4">
    {sources[id].map(([title, href]) => <a key={href} href={href} className={link} rel="noopener noreferrer" target="_blank">{title} ↗</a>)}
  </div>;
}

export function careBackup(data: Progress) {
  return backupText(Object.fromEntries(careIds.map(id => [id, data[id]])));
}

export function interviewBackup(data: Progress) {
  return backupText(Object.fromEntries(interviewIds.map(id => [id, data[id]])));
}

export function bothPathsBackup(data: Progress) {
  return backupText(Object.fromEntries([...careIds, ...interviewIds].map(id => [id, data[id]])));
}

export function AscentPractice({ data, id, interview = !!id && isInterviewCase(id) }: {
  data: Progress; id?: PracticeId; interview?: boolean;
}) {
  const [message, setMessage] = useState('');
  const [both, setBoth] = useState(false);
  const canCombine = careIds.some(key => data[key]) && interviewIds.some(key => data[key]);
  const combined = canCombine && both;
  const available = (interview ? interviewIds : careIds).some(key => data[key]);
  const snapshot = () => combined ? bothPathsBackup(data) : interview ? interviewBackup(data) : careBackup(data);
  async function copy() {
    try {
      await navigator.clipboard.writeText(snapshot());
      setMessage('Copied. Open ascent, choose Paste progress and paste once.');
    } catch { setMessage('Copy is unavailable here. Save the file and choose Preview progress file in ascent.'); }
  }
  function download() {
    try {
      const anchor = document.createElement('a');
      const url = URL.createObjectURL(new Blob([snapshot()], { type: 'application/json' }));
      anchor.href = url;
      anchor.download = combined ? 'jargon-both-paths.json' : interview ? 'jargon-interview.json' : 'jargon-managed-care.json';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage('Choose Preview progress file under Certifications in ascent.');
    } catch { setMessage('Couldn’t save the file. Try copying your progress.'); }
  }
  return <section aria-label="interview practice" className="space-y-2 border-t border-border-default pt-4">
    {id && <Rehearsal key={id} id={id} />}
    <details>
      <summary className="min-h-[44px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">use this practice in ascent</summary>
      <p className="text-sm leading-relaxed">{available
        ? 'Share case position, completion, timestamps and question numbers to revisit. Answers stay here. Practice never earns a credential.'
        : 'After your first question, you can share progress for this path with ascent.'}</p>
      {canCombine && <label className="mt-2 flex min-h-[44px] cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" checked={combined} className="h-[20px] w-[20px] shrink-0 accent-accent-jargon-hi"
          onChange={e => { setBoth(e.target.checked); setMessage(''); }} />
        Include both managed care and interview progress
      </label>}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {available && <>
          <button className={quiet} type="button" onClick={copy}>copy progress</button>
          <button className={quiet} type="button" onClick={download}>{combined ? 'save both paths' : interview ? 'save interview progress' : 'save managed care progress'}</button>
        </>}
        <a href="https://ascent.kvmadden.com/#managed-care" className={link} rel="noopener noreferrer" target="_blank">open ascent ↗</a>
      </div>
      <p role="status" className="text-sm">{message}</p>
    </details>
  </section>;
}
