import { useEffect, useId, useState } from 'react';
import type { ReactNode } from 'react';
import type { PracticeId } from './study-path';
import { fieldConnections } from './field-connections';
import { briefs } from './briefs';
import { quiet } from './challenge';

// The second question probes the weakest inference a candidate might make in each case.
export const rehearsal: Record<PracticeId, [string, string]> = {
  'mc-measures': [
    'When did changing a denominator change how you coached a team? Explain who was missing and which decision changed.',
    'The team reached fewer people that week. Could the numbers still look better?'],
  'mc-access': [
    'Recall an access problem that persisted after approval. Who owned the next call, and how did you confirm the patient got the prescription?',
    'What would keep the case visible if the patient never came back?'],
  'mc-pdc': [
    'Tell the interviewer what a refill gap can tell you, what it leaves uncertain and how you would check.',
    'A member says they have plenty left. What would you verify before counting this as a success?'],
  'mc-equity': [
    'Describe a group that the district average hid. What did you test with that group, and what else did you monitor?',
    'The average improved while the gap widened. Would you expand the pilot?'],
  'mc-variation': [
    'Describe a time you questioned a performance dip. How did you decide whether to coach one site or change the process?',
    'What signal would make you reverse that call?'],
  'mc-safety': [
    'Describe a near miss without identifying anyone. What changed in the workflow, and how did you know the change held?',
    'What happens on the next shift if the person who caught it is off?'],
  'mc-value': [
    'Give a one-minute recommendation. Include the cost, the comparison group, a reason to be cautious and the next decision.',
    'Finance wants to book savings this quarter. What would you need to see first?'],
  launch: [
    'A plan adds coverage, but stores still cannot fill the first prescription. Explain how you would locate the bottleneck.',
    'Which signal would separate an inventory problem from a coverage problem?'],
  'customer-pbr': [
    'A partner celebrates more paid claims. Your teams see fewer patients starting treatment. How would you open the business review?',
    'What data would you ask the partner to bring back, and what would your team own?'],
  'customer-time-to-fill': [
    'Tell me about a service metric that looked better because difficult cases disappeared. How did you make those cases visible?',
    'If you could add one line to the report, what would it count?'],
  'industry-buy-and-bill': [
    'Walk me through how you would trace a stalled start across a clinic, a pharmacy and the benefit administrator.',
    'Who holds the inventory risk, and how would that affect your next call?'],
  'exam-real-world-evidence': [
    'A vendor says its program drove better refill rates. What comparison would make you more confident in that claim?',
    'How could differences between volunteers and other patients explain the result?'],
  'industry-claims-history': [
    'Describe how you would validate a refill report before sharing it with field leaders.',
    'What would you check if a paid claim were later reversed?'],
  'exam-fhir': [
    'An order is visible to the clinic but missing at the pharmacy. Translate that into a precise question for an interface team.',
    'What would demonstrate that the receiving workflow actually used the message?'],
  'systems-authorization': [
    'Explain how you would trace an electronic authorization request that appears complete to only one team.',
    'Who follows up when nobody can confirm receipt?'],
  'systems-cutover': [
    'Describe a rollout you would delay despite pressure to hit the date. Give one condition for proceeding.',
    'If one site loses access after launch, who makes the rollback decision?'],
  'ai-review': [
    'An intake assistant is almost always right. Explain to a district leader why you still want a monitored trial.',
    'Which cases would you audit if the team only has time to look at a fraction of the work?'],
  'applied-holdout': [
    'Tell me how you would decide if a prompt revision improved a workflow on cases the team has never seen.',
    'The overall result improved, but a rare high-cost error returned. What happens next?'],
  'applied-policy-sources': [
    'A team member gets a plausible policy answer from an assistant. How would you check where it came from?',
    'What should happen when the current guidance cannot be found?'],
  economics: [
    'Describe a pilot that would have to earn back staff time. Which costs and benefits belong in the calculation?',
    'Which assumption would change your recommendation if it were off by half?'],
  delivery: [
    'Name a handoff that threatened a launch. How did you verify the next person could actually take the work?',
    'What did you change so the next location could run without you?'],
  decision: [
    'Ask an executive to fund, pause or redesign a pilot. Give your recommendation first and identify the biggest uncertainty.',
    'You get half the requested budget. What do you preserve, and what do you cut?'],
  'ops-capacity': [
    'Two managers need the same floating technician. Explain your allocation and how you would communicate it to both managers.',
    'When would you change the split, and who has authority to act while you are away?'],
};

// Unmounting the practice stops the clock. The quiz below keeps its own state.
export function QuickRehearsal({ id, children }: { id: PracticeId; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pane = useId();
  return <div className="mb-6 max-w-2xl border-y border-border-default">
    <button type="button" className="flex min-h-[48px] w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-accent-jargon-hi"
      aria-expanded={open} aria-controls={pane} onClick={() => setOpen(!open)}>
      {open ? 'close rehearsal' : children ? 'practice the interview again' : 'rehearse now · 1 min'}
      <span aria-hidden="true" className="text-xl">{open ? '−' : '+'}</span>
    </button>
    <div id={pane} hidden={!open} className="pb-4">
      {open && (children ?? <Rehearsal id={id} />)}
    </div>
  </div>;
}

function AnswerCheck({ id, real }: { id: PracticeId; real: boolean }) {
  const [marked, setMarked] = useState<number[]>([]);
  const { example, check, followUp } = briefs[id];
  const items = real
    ? ['I named the decision I made and what I personally did.', 'I gave a result I can verify and a limit on what I can claim.', 'I explained how I checked whether the change lasted.']
    : ['Did you open with your decision?', check, 'Did you name who would act next and how you’d check the result?'];
  const remaining = items.findIndex((_, index) => !marked.includes(index));
  return <div className="space-y-2 text-sm">
    <fieldset>
      <legend className="py-1 font-semibold">what made it into your answer?</legend>
      {items.map((line, index) => <label key={index} className="flex min-h-[44px] cursor-pointer items-center gap-3 py-1">
        <input type="checkbox" className="h-[20px] w-[20px] shrink-0 accent-accent-jargon-hi" checked={marked.includes(index)}
          onChange={e => setMarked(e.target.checked ? [...marked, index] : marked.filter(n => n !== index))} />
        {line}
      </label>)}
    </fieldset>
    <p role="status" className="leading-relaxed text-text-secondary">{remaining === -1
      ? 'Try it again in half the time. Keep the decision and the evidence.'
      : remaining === 0 ? 'Try opening with “I decided…” or “I’d recommend…”'
        : remaining === 1 ? (real ? 'What did you actually observe? Say which part is still uncertain.' : 'Try the question above before comparing answers.')
          : 'Close with who checks the result and when.'}</p>
    <details className="border-t border-border-default">
      <summary className="min-h-[44px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">compare with a fictional answer</summary>
      <div className="space-y-2 leading-relaxed">
        <p className="text-text-secondary">This example uses the original case figures, even if you changed the model. Keep your own experience separate.</p>
        {real && <p className="font-semibold">{rehearsal[id][0]}</p>}
        <p>{example}</p>
        <h5 className="font-semibold">answering the follow-up</h5>
        {real && <p>{rehearsal[id][1]}</p>}
        <p>{followUp}</p>
      </div>
    </details>
    <p className="text-text-secondary">If you came from an Ascent role, switch back to that tab. Use only details you can verify in your interview notes.</p>
  </div>;
}

export function Rehearsal({ id }: { id: PracticeId }) {
  return <Round key={id} id={id} />;
}

function Round({ id }: { id: PracticeId }) {
  const [caseQuestion, caseFollowUp] = rehearsal[id];
  const field = fieldConnections[id];
  const [real, setReal] = useState(false);
  const [until, setUntil] = useState<number | null>(null);
  const [left, setLeft] = useState(60);
  const [reveal, setReveal] = useState(false);
  useEffect(() => {
    if (until === null) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) {
        setReveal(true);
        setUntil(null);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [until]);
  function begin() {
    setLeft(60);
    setReveal(false);
    setUntil(Date.now() + 60000);
  }
  function finish() {
    setUntil(null);
    setReveal(true);
  }
  return <section className="space-y-3" aria-label="one-minute interview">
    <h3 className="font-semibold">try it in an interview</h3>
    <p className="leading-relaxed">{real ? field.memory : caseQuestion}</p>
    <div role="group" aria-label="answer from" className="flex rounded-lg border border-border-default p-1 text-sm">
      {['this case', 'my experience'].map((mode, index) => <button key={mode} type="button"
        disabled={until !== null} aria-pressed={real === Boolean(index)}
        className="min-h-[44px] min-w-0 flex-1 rounded-md px-1 font-semibold disabled:cursor-default underline-offset-4 aria-pressed:bg-accent-jargon-lo aria-pressed:underline"
        onClick={() => { if (real !== Boolean(index)) { setReal(Boolean(index)); setUntil(null); setReveal(false); } }}>
        {mode}
      </button>)}
    </div>
    <p className="text-sm leading-relaxed text-text-secondary">{real
      ? 'Use a similar situation you handled. Leave out names. If nothing fits, switch to the fictional case.'
      : 'Use the fictional case. Say what you would do, who would act next and what could change your mind.'} No microphone or recording.</p>
    {until !== null && <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-surface-card">
      <div className="h-full bg-accent-jargon-hi" style={{ width: (left / 60 * 100) + '%' }} />
    </div>}
    <div className="flex flex-wrap items-center gap-2">
      {until === null ? <button type="button" className={quiet} onClick={begin}>{reveal ? 'practice again' : 'start 60 seconds'}</button>
        : <span role="timer" className="font-mono tabular-nums">{left} seconds left</span>}
      {!reveal && <button type="button" className={quiet} onClick={finish}>{until === null ? 'show follow-up' : 'finish early'}</button>}
    </div>
    <div aria-live="polite">{reveal && <div className="space-y-2 border-l-2 border-accent-jargon-hi pl-3">
      <h4 className="font-semibold">one more question</h4>
      <p>{real ? field.evidence : caseFollowUp}</p>
    </div>}</div>
    {reveal && <AnswerCheck id={id} real={real} />}
    {until === null && <div className="border-t border-border-default pt-1">
      <a href={'https://ascent.kvmadden.com/#managed-care/' + id}
        className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi underline underline-offset-4"
        target="_blank" rel="noopener noreferrer">practice this topic in ascent ↗</a>
      <p className="text-xs leading-relaxed text-text-secondary">Match an open role or use a saved example. Only the topic travels with the link.</p>
    </div>}
  </section>;
}
