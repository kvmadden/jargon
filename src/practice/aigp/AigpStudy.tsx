import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AigpShortExam } from './AigpShortExam';
import { AigpTimedExam } from './AigpTimedExam';
import { IdentifierDecode } from '../IdentifierDecode';
import { MemoryHooks } from '../MemoryHooks';
import { decodeIdentifier, decodesForTrack } from '../decoder';
import { primary, quiet } from '../challenge';
import { cphqCoverage, cphqCoverageClaim } from '../cphq-coverage';
import { orderedCphqLessons } from '../cphq-lessons';
import { bokCompetencies, bokIndicatorCount } from './coverage';
import { lessonsForMinutes, lessonBlocks, orderedAigpLessons, minutesScheduled, packLessons, type AigpLesson } from './lessons';
import { readCertStudy, saveCertStudy } from './progress';
import { aigpPractice, scoreAigpPractice } from './practice';
import { aigpSources } from './sources';

const budgets = [5, 10, 15, 30, 60, 90, 120] as const;
const smallLink = 'inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi';

function matches(expected: string, given: string) {
  const want = expected.trim().toLowerCase();
  const got = given.trim().toLowerCase();
  if (!got) return false;
  if (got === want) return true;
  if (want === '22') return /^(?:gdpr\s*)?(?:art(?:icle)?\.?\s*)?22\.?$/i.test(got);
  if (/^\d{5}$/.test(want)) {
    const match=got.match(/^(?:(?:iso(?:\s*\/?\s*iec)?)\s*)?(\d{5})(?::\s*(\d{4}))?\.?$/i);
    return match?.[1]===want && (!match[2] || !!decodeIdentifier('ISO/IEC '+want+':'+match[2]));
  }
  const term=decodeIdentifier(want);
  return !!term && decodeIdentifier(got)?.id===term.id;
}

function lessonsForTrack(track: 'aigp' | 'cphq', minutes: number) {
  return track === 'aigp' ? lessonsForMinutes(minutes) : packLessons(orderedCphqLessons(), minutes);
}

export function AigpStudy({ user }: { user: string }) {
  const saved = readCertStudy(user);
  const [params, setParams] = useSearchParams();
  const [track, setTrack] = useState<'aigp' | 'cphq'>(['timed', 'short'].includes(params.get('set') ?? '') ? 'aigp' : saved?.track ?? 'aigp');
  const [minutes, setMinutes] = useState(saved?.minutes ?? 15);
  const [mode, setMode] = useState<'study' | 'practice' | 'timed' | 'short'>(
    params.get('set') === 'timed' ? 'timed' : params.get('set') === 'short' ? 'short' : saved?.mode === 'practice' ? 'practice' : 'study',
  );
  const lessons=useMemo(()=>track==='aigp'?orderedAigpLessons():orderedCphqLessons(),[track]);
  const blocks=useMemo(()=>lessonBlocks(lessons,minutes),[lessons,minutes]);
  const [block,setBlock]=useState(()=>Math.max(0,blocks.findIndex(items=>items.some(x=>x.id===saved?.lessonId))));
  const queue=blocks[block]??[];
  const [index,setIndex]=useState(()=>Math.max(0,queue.findIndex(x=>x.id===saved?.lessonId)));
  const [decoder,setDecoder]=useState(false);
  const [stage, setStage] = useState<'teach' | 'recall' | 'apply'>(saved?.stage ?? 'teach');
  const [recall, setRecall] = useState(saved?.recall ?? '');
  const [apply, setApply] = useState(saved?.apply ?? '');
  const [checked, setChecked] = useState(false);
  const [paused, setPaused] = useState(!!saved?.paused);
  const [failed, setFailed] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(saved?.practiceIndex ?? 0);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>(saved?.practiceAnswers ?? {});
  const [practiceChecked, setPracticeChecked] = useState(false);
  const lesson: AigpLesson | undefined = queue[index];
  const scheduled = minutesScheduled(queue);

  const persist = (next: Partial<{
    track: 'aigp' | 'cphq';
    minutes: number;
    lessonId: string;
    stage: 'teach' | 'recall' | 'apply';
    recall: string;
    apply: string;
    paused: boolean;
    mode: 'study' | 'practice' | 'timed' | 'short';
    practiceIndex: number;
    practiceAnswers: Record<string, number>;
  }>) => {
    const state = {
      version: 1 as const,
      track: next.track ?? track,
      minutes: next.minutes ?? minutes,
      lessonId: next.lessonId ?? lesson?.id ?? queue[0]?.id ?? 'organizations',
      stage: next.stage ?? stage,
      recall: next.recall ?? recall,
      apply: next.apply ?? apply,
      paused: next.paused ?? paused,
      mode: next.mode ?? mode,
      practiceIndex: next.practiceIndex ?? practiceIndex,
      practiceAnswers: next.practiceAnswers ?? practiceAnswers,
      updated: Date.now(),
    };
    setFailed(!saveCertStudy(user, state));
  };

  const resetLessonFields = () => {
    setRecall('');
    setApply('');
    setChecked(false);
    setStage('teach');
    setIndex(0);
    setBlock(0);
    setDecoder(false);
    setPaused(false);
  };

  const visit=(item:AigpLesson)=>{
    const budget=item.minutes<=minutes?minutes:(budgets.find(min=>min>=item.minutes)??120);
    const next=budget===minutes?blocks:lessonBlocks(lessons,budget);
    const n=next.findIndex(items=>items.includes(item));
    if(n<0)return;
    resetLessonFields();
    setMinutes(budget);
    setBlock(n);
    setIndex(next[n]!.indexOf(item));
    persist({lessonId:item.id,minutes:budget,stage:'teach',recall:'',apply:'',paused:false});
  };
  return <div className="mt-4 space-y-4">
    <p className="text-sm text-text-secondary">
      teach first, then recall, then apply. this path does not estimate a pass chance and does not replace the official practice exam.
      {track === 'aigp'
        ? ` public BOK competencies I.A–IV.C are covered: ${bokCompetencies.length} competencies and ${bokIndicatorCount()} performance indicators.`
        : ` CPHQ outline tasks are taught against the 2026 handbook. coverage claim: ${cphqCoverageClaim}.`}
      {' '}a {minutes}-minute block schedules {scheduled} minutes of complete lessons.
    </p>
    {failed && <p role="alert" className="text-sm">progress is temporary. this browser couldn't save it.</p>}
    <div className="flex flex-wrap gap-2" role="group" aria-label="study track">
      {(['aigp', 'cphq'] as const).map(option =>
        <button key={option} type="button" aria-pressed={track === option} className={quiet}
          onClick={() => {
            setTrack(option);
            setMode('study');
            resetLessonFields();
            persist({ track: option, mode: 'study', lessonId: lessonsForTrack(option, minutes)[0]?.id, stage: 'teach', recall: '', apply: '', paused: false });
          }}>
          {option}
        </button>)}
    </div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="minutes available">
      {budgets.map(option =>
        <button key={option} type="button" aria-pressed={minutes === option} className={quiet}
          onClick={() => {
            setMinutes(option);
            resetLessonFields();
            persist({ minutes: option, lessonId: lessonsForTrack(track, option)[0]?.id, stage: 'teach', recall: '', apply: '', paused: false });
          }}>
          {option} min
        </button>)}
    </div>
    {track === 'aigp' && <div className="flex flex-wrap gap-2" role="group" aria-label="study mode">
      <button type="button" aria-pressed={mode === 'study'} className={quiet} onClick={() => {
        setMode('study');
        persist({ mode: 'study' });
        const next = new URLSearchParams(params);
        next.delete('set');
        setParams(next, { replace: true });
      }}>lessons</button>
      <button type="button" aria-pressed={mode === 'practice'} className={quiet} onClick={() => {
        setMode('practice');
        persist({ mode: 'practice' });
        const next = new URLSearchParams(params);
        next.delete('set');
        setParams(next, { replace: true });
      }}>hard practice</button>
      <button type="button" aria-pressed={mode === 'timed'} className={quiet} onClick={() => {
        setMode('timed');
        persist({ mode: 'timed' });
        const next = new URLSearchParams(params);
        next.set('q', 'AIGP');
        next.set('set', 'timed');
        setParams(next, { replace: true });
      }}>timed 100-question practice</button>
      <button type="button" aria-pressed={mode === 'short'} className={quiet} onClick={() => {
        setMode('short');
        persist({ mode: 'short' });
        const next = new URLSearchParams(params);
        next.set('q', 'AIGP');
        next.set('set', 'short');
        next.delete('n');
        setParams(next, { replace: true });
      }}>short 5-question practice</button>
    </div>}
    {mode === 'timed' && track === 'aigp' && <p className="text-sm text-text-secondary">
      legacy review set · <Link className={smallLink} to="/practice?q=AIGP&set=diagnostic">use the new diagnostic to plan study time →</Link>
    </p>}
    {mode === 'timed' && track === 'aigp' ? <AigpTimedExam user={user} onLeave={() => {
      setMode('study');
      persist({ mode: 'study' });
      const next = new URLSearchParams(params);
      next.delete('set');
      next.delete('n');
      setParams(next, { replace: true });
    }} /> : mode === 'short' && track === 'aigp' ? <AigpShortExam user={user} onLeave={() => {
      setMode('study');
      persist({ mode: 'study' });
      const next = new URLSearchParams(params);
      next.delete('set');
      next.delete('n');
      setParams(next, { replace: true });
    }} /> : paused ? <section className="space-y-3" aria-label="paused study">
      <p>paused. resume returns to the same lesson, stage and answers on this device.</p>
      <button type="button" className={primary} onClick={() => { setPaused(false); persist({ paused: false }); }}>resume</button>
    </section> : mode === 'practice' && track === 'aigp' ? <PracticeBlock
      index={practiceIndex}
      answers={practiceAnswers}
      checked={practiceChecked}
      onChoose={(id, choice) => {
        const next = { ...practiceAnswers, [id]: choice };
        setPracticeAnswers(next);
        setPracticeChecked(false);
        persist({ practiceAnswers: next, mode: 'practice' });
      }}
      onCheck={() => setPracticeChecked(true)}
      onNext={() => {
        const next = Math.min(practiceIndex + 1, aigpPractice.length - 1);
        setPracticeIndex(next);
        setPracticeChecked(false);
        persist({ practiceIndex: next, mode: 'practice' });
      }}
    /> : lesson ? <>
      <p className="font-mono text-sm text-text-secondary">Block {block+1} of {blocks.length} · Lesson {index+1} of {queue.length} · {lesson.minutes} min</p>
      <h2 className="text-2xl font-semibold">{stage==='teach'?lesson.title:stage==='recall'?'What do you remember?':'Try a different case'}</h2>
      {stage === 'teach' && <section className="space-y-3" aria-label="teach">
        <p className="leading-relaxed">{lesson.teach}</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[16rem] text-left text-sm">
            <caption className="mb-2 text-left font-semibold">keep these distinct</caption>
            <tbody>
              {lesson.contrast.map(([name, meaning]) =>
                <tr key={name} className="border-t border-border-default">
                  <th className="py-2 pr-3 font-semibold">{name}</th>
                  <td className="py-2">{meaning}</td>
                </tr>)}
            </tbody>
          </table>
        </div>
        <p>{lesson.example}</p>
        <MemoryHooks key={user + '-' + lesson.id} user={user} track={track} identifiers={lesson.identifiers} />
        {lesson.identifiers.map(id => <IdentifierDecode key={id} query={id} />)}
        <details><summary className={smallLink+' cursor-pointer'}>Source and context</summary>
        <p>{lesson.domain}</p><a className={smallLink} href={lesson.source} rel="noopener noreferrer" target="_blank">Read the original source ↗</a></details>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={primary} onClick={() => { setChecked(false); setDecoder(false); setStage('recall'); persist({ stage: 'recall' }); }}>I have read this · recall without looking</button>
          <button type="button" className={quiet} onClick={() => { setPaused(true); persist({ paused: true }); }}>pause</button>
        </div>
      </section>}
      {stage === 'recall' && <section className="space-y-3" aria-label="recall">
        <label className="block">
          <span className="mb-2 block font-semibold">{lesson.recall}</span>
          <input className="min-h-[48px] w-full rounded-lg border border-border-default bg-surface-card px-4" value={recall}
            onChange={e => { setRecall(e.target.value); setChecked(false); persist({ recall: e.target.value }); }} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={quiet} onClick={() => setChecked(true)}>check recall</button>
          <button type="button" className={quiet} onClick={() => { setPaused(true); persist({ paused: true, recall }); }}>pause</button>
        </div>
        {checked && <div role="status" className="space-y-2">
          <p>{matches(lesson.answer, recall)?'That matches the taught answer.':!recall.trim()?'Here’s the answer.':/^\d+$/.test(lesson.answer)?'Check the number.':'Compare the idea with your wording.'}</p>
          <p className="font-semibold">{lesson.answer}</p>
          <details><summary className={smallLink+' cursor-pointer'}>Try the reverse</summary><p>{lesson.reverse}</p></details>
          {!matches(lesson.answer, recall) && <details>
            <summary className={smallLink+' cursor-pointer'}>Need a memory hook for next time?</summary>
            <div className="mt-2"><MemoryHooks key={user + '-recall-' + lesson.id} user={user} track={track} identifiers={lesson.identifiers} /></div>
          </details>}
        </div>}
        <button type="button" className={primary} onClick={() => { setChecked(false); setDecoder(false); setStage('apply'); persist({ stage: 'apply' }); }}>apply it to a new case</button>
      </section>}
      {stage === 'apply' && <section className="space-y-3" aria-label="apply">
        <label className="block">
          <span className="mb-2 block font-semibold">{lesson.apply}</span>
          <textarea className="min-h-[96px] w-full rounded-lg border border-border-default bg-surface-card px-4 py-3" value={apply}
            onChange={e => { setApply(e.target.value); setChecked(false); persist({ apply: e.target.value }); }} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={quiet} onClick={() => setChecked(true)}>compare with a worked answer</button>
          <button type="button" className={quiet} onClick={() => { setPaused(true); persist({ paused: true, apply }); }}>pause</button>
        </div>
        {checked && <p role="status">{lesson.applyAnswer}</p>}
        <button type="button" className={primary} onClick={() => {
          visit(queue[index+1]??blocks[block+1]?.[0]??blocks[0]![0]!);
        }}>{index+1<queue.length?'next lesson':block+1<blocks.length?'next block':'start this time plan again'}</button>
        {index+1===queue.length&&block+1===blocks.length&&<p>You’ve reached the end of the lessons that fit. Change the time above or choose a topic from the list.</p>}
      </section>}
      {stage!=='recall'&&<details key={lesson.id} className="rounded-lg border border-border-default px-4">
       <summary className="cursor-pointer py-3 font-semibold">All {lessons.length} lessons</summary>
       <p className="text-sm text-text-secondary">Choosing a longer lesson increases this time block to fit.</p>
       <div className="flex flex-col items-start">{lessons.map(row=><button key={row.id} type="button" className={smallLink+' text-left'} onClick={()=>visit(row)}>{row.title} · {row.minutes} min</button>)}</div>
      </details>}
    </> : <p>no lesson fits that time.</p>}
    {track === 'cphq' && <section className="space-y-3" aria-label="CPHQ study block">
      <p>keep the existing CPHQ diagnostic and seven-week cases. this block adds timed outline lessons.</p>
      <div className="flex flex-wrap gap-3">
        <Link className={smallLink} to="/practice?q=CPHQ">CPHQ mixed practice →</Link>
        <Link className={smallLink} to="/practice?path=managed-care">seven-week cases →</Link>
        <Link className={smallLink} to="/practice?q=CPHQ&challenge=1">56-question diagnostic →</Link>
      </div>
    </section>}
    <details key={track+stage+mode} open={decoder} className="rounded-xl border border-border-default bg-surface-card px-4">
      <summary onClick={e=>{e.preventDefault();setDecoder(!decoder)}} className="min-h-[48px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">identifier decoder</summary>
      <p className="pb-2 text-sm text-text-secondary">Real naming conventions are taught as real. Catalog numbers with no natural decode are retrieved by contrast. Artificial aids, if used, are labeled artificial.</p>
      {decoder&&decodesForTrack(track).map(entry => <IdentifierDecode key={entry.id} entry={entry} />)}
    </details>
    <details className="rounded-xl border border-border-default bg-surface-card px-4">
      <summary className="min-h-[48px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">{track === 'aigp' ? 'BOK coverage' : 'CPHQ outline coverage'}</summary>
      {track === 'aigp' ? <>
        <p className="pb-2 text-sm text-text-secondary">this path covers every public BOK competency I.A–IV.C with teach, recall and apply. it is not a claim about every live-exam item or the copyrighted textbook.</p>
        <ul className="space-y-2 pb-4 text-sm">
          {bokCompetencies.map(item => <li key={item.id}>
            <span className="font-semibold">{item.id}</span> · {item.title}
            <span className="block text-text-secondary">lessons: {item.lessonIds.join(', ')}. indicators: {item.indicators.map(indicator => indicator.id).join(', ')}.</span>
          </li>)}
        </ul>
      </> : <ul className="space-y-2 pb-4 text-sm">
        {cphqCoverage.map(domain => <li key={domain.name}>
          <span className="font-semibold">{domain.name}</span> · {domain.items} scored items
          <span className="block text-text-secondary">{domain.tasks.map(task => task.id + ' ' + task.text).join(' · ')}</span>
        </li>)}
      </ul>}
    </details>
    <details className="rounded-xl border border-border-default bg-surface-card px-4">
      <summary className="min-h-[48px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">source inventory</summary>
      <ul className="space-y-2 pb-4 text-sm">
        {aigpSources.map(source => <li key={source.id}>
          <a className={smallLink} href={source.url} rel="noopener noreferrer" target="_blank">{source.title}</a>
          <span className="block text-text-secondary">{source.role} · checked {source.verified}</span>
        </li>)}
      </ul>
    </details>
  </div>;
}

function PracticeBlock({
  index, answers, checked, onChoose, onCheck, onNext,
}: {
  index: number;
  answers: Record<string, number>;
  checked: boolean;
  onChoose: (id: string, choice: number) => void;
  onCheck: () => void;
  onNext: () => void;
}) {
  const item = aigpPractice[index]!;
  const chosen = answers[item.id];
  const score = scoreAigpPractice(answers);
  return <section className="space-y-3" aria-label="hard AIGP practice">
    <p className="font-mono text-sm text-text-secondary">{index + 1} of {aigpPractice.length} · {item.competency}</p>
    <p className="leading-relaxed">{item.prompt}</p>
    <div className="flex flex-col gap-2">
      {item.options.map((option, choice) =>
        <button key={option} type="button" aria-pressed={chosen === choice} className={quiet + ' justify-start text-left'}
          onClick={() => onChoose(item.id, choice)}>
          {option}
        </button>)}
    </div>
    <button type="button" className={quiet} onClick={onCheck} disabled={chosen === undefined}>check with explanation</button>
    {checked && <p role="status">{chosen === item.answer ? 'Correct. ' : 'Not this one. '}{item.explanation}</p>}
    {checked && <details><summary>Source</summary><a className={smallLink} href={item.source} rel="noopener noreferrer" target="_blank">Read the original ↗</a></details>}
    <p className="text-sm text-text-secondary">{score.correct} correct of {Object.keys(answers).length} answered · {score.total} in this set. this is not a scaled exam score.</p>
    <button type="button" className={primary} onClick={onNext}>{index === aigpPractice.length - 1 ? 'practice set complete' : 'next question'}</button>
  </section>;
}
