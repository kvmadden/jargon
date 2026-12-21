import { inScope } from '../range/registry';
import { lastSet, rememberSet } from './bookmarks';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { count, empty, paper, read, save, type Paper, type State } from './session';
import { Exhibit } from './Exhibit';
import { Results } from './Results';
import './assessment.css';

const accent = 'border-accent-jargon-hi bg-accent-jargon/[0.16] text-accent-jargon-hi';
const btn = 'min-h-[46px] rounded-lg border px-3 py-2 text-sm font-semibold ';
const soft = 'min-h-[44px] text-left text-sm font-semibold text-accent-jargon-hi';
const neutral = 'border-border-default bg-bg-base';

type Props = { user: string; ids?: readonly string[]; qualityOnly?: boolean; resume?: boolean; leave: () => void };

export default function Assessment(props:Props) {
  return <div className="assessment mx-auto max-w-xl text-text-primary">
    <Desk key={JSON.stringify([props.user,props.ids,props.qualityOnly,props.resume])} {...props}/>
  </div>;
}

function started(s:State) {
  return !s.done && (s.cursor>0 || s.answers.some(a=>a.pick>=0 || a.confidence>0));
}
function Desk({user,ids:scope,qualityOnly:force,leave,resume}:Props) {
  const [mark]=useState(()=>resume?lastSet(user):undefined);
  const ids=mark?.ids && inScope(mark.ids).length?mark.ids:scope;
  const qualityOnly=mark?!mark.ids:force;
  const [breakAt,changeBreak]=useState(mark?.interval??14);
  const [papers]=useState(()=>[paper(0),paper(1)]);
  const [sets]=useState(()=>ids?.length?[paper(0,ids),paper(1,ids)]:[]);
  // Keep progress in memory while the screen is open, even in a private browser.
  const [work,setWork]=useState(()=>
    Object.fromEntries([...papers,...sets].map(p=>[p.id,read(user,p)])) as Record<string,State>);
  const [selected,select]=useState(()=>[...papers,...sets].find(p=>p.id===mark?.id && started(work[p.id])));
  const [quality,choose]=useState(()=>!!qualityOnly || !sets.length || (!mark &&
    (papers.some(p=>started(work[p.id])) && !sets.some(p=>started(work[p.id])))));
  const [offline,temporary]=useState(false);
  const [reset,confirm]=useState('');
  const [lost,stale]=useState(false);
  const home=useRef<HTMLDivElement>(null);
  const move=()=>{home.current?.focus({preventScroll:true});home.current?.scrollIntoView?.({block:'start'});};
  useLayoutEffect(()=>{ if(!selected) move(); },[selected,quality]);
  useEffect(()=>{
    if (mark && ![...papers,...sets].some(p=>p.id===mark.id)) rememberSet(user,mark.id);
  },[mark,papers,sets,user]);
  function write(p:Paper,next:State) {
    if (!offline && JSON.stringify(read(user,p))!==JSON.stringify(work[p.id])) {
      stale(true);
      return;
    }
    if (!save(user,p,next)) temporary(true);
    else rememberSet(user,p.id,started(next)?{id:p.id,form:p.form===1?1:0,
      ids:p.cphq?undefined:ids?.slice(),cursor:next.cursor,length:p.items.length,interval:breakAt}:undefined);
    setWork({...work,[p.id]:next});
  }
  const label=quality?'CPHQ diagnostic':'short set';
  return <div tabIndex={-1} ref={home} className="space-y-3 pb-4 pt-1 scroll-mt-[90px] focus:outline-none">
    <div className="assessment-heading">
      <button className={soft} type="button" onClick={()=>{confirm('');if(selected)select(undefined);else leave();}}>
        ← {selected ? (work[selected.id].done?'other sets':'pause & return') : 'practice'}
      </button>
      <span className="text-sm text-text-secondary">{selected?label+' · '+(selected.form?'B':'A'):'test yourself'}</span>
    </div>
    {offline && <p className="text-sm text-text-secondary" role="alert">temporary session · this browser couldn’t save your work. keep this screen open.</p>}
    {lost ? <div role="alert" className="space-y-3"><p>this set changed in another tab. load the latest answers before continuing.</p>
      <button className={btn+accent} onClick={()=>{select(undefined);confirm('');setWork(Object.fromEntries([...papers,...sets].map(p=>[p.id,read(user,p)])));stale(false);}}>load saved work</button></div>
    : selected ? <Attempt breakAt={breakAt} key={selected.id} set={selected} user={user} state={work[selected.id]} update={next=>write(selected,next)} />
    : <>
      <h2 className="text-2xl font-semibold tracking-tight">answers at the end</h2>
      {!qualityOnly && sets.length>0 && <div className="assessment-switch">
        {['current subject','CPHQ · 7 domains'].map((t,i)=><button key={t} type="button" aria-pressed={quality===!!i}
          onClick={()=>{choose(!!i);confirm('');}} className={btn+(quality===!!i?accent:neutral)}>{t}</button>)}
      </div>}
      {quality ? <>
        <p>Each original form has four blocks of 14, with eight questions per domain across the test. Feedback opens after all 56. You can pause anytime.</p>
        <div role="group" aria-label="review interval" className="flex flex-wrap items-center gap-2">
          <span className="text-sm">check in every</span>
          {[7,14].map(n=><button type="button" key={n} aria-pressed={n===breakAt} className={btn+(n===breakAt?accent:neutral)}
            onClick={()=>changeBreak(n)}>{n} questions</button>)}
        </div>
        <p className="text-sm text-text-secondary">Personal study targets · 70% overall and 60% in each domain. This balanced sample differs from exam weighting and cannot predict a passing score.</p>
      </> : <p>Two short sets from your selected practice questions. Each uses a different selection. You may have seen some while practicing.</p>}
      {(quality?papers:sets).map(set=>{
        const current=work[set.id], n=count(current);
        const action=current.done?'review results':started(current)?'resume':'start';
        return <div key={set.id} className="space-y-2 rounded-xl border border-border-default bg-surface-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h3 className="font-semibold">{quality?'form':'set'} {set.form?'B':'A'}</h3>
              <p className="text-sm text-text-secondary">{current.done?'submitted':n?n+' of '+set.items.length+' answered':set.items.length+' questions'}</p>
            </div>
            <button type="button" className={btn+accent} onClick={()=>{confirm('');select(set);}}>{action} {set.form?'B':'A'} →</button>
          </div>
          {current.done && (reset!==set.id ? <button className={soft} onClick={()=>confirm(set.id)}>retake this set</button> :
            <div className="space-y-2"><p className="text-sm">Retaking replaces this set’s saved result. You’ve already seen these questions.</p>
              <div className="flex flex-wrap gap-3"><button className={btn+neutral} onClick={()=>confirm('')}>keep result</button>
                <button className={btn+accent} onClick={()=>{write(set,empty(set));confirm('');}}>clear this result</button></div></div>)}
        </div>;
      })}
      <p className="text-sm text-text-secondary">Choices and optional confidence ratings stay in this browser when storage is available. They don’t change your practice scores.</p>
    </>}
  </div>;
}

function Attempt({set,user,state,update,breakAt}:{breakAt:number;set:Paper;user:string;state:State;update:(s:State)=>void}) {
  const [map,showMap]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const i=state.cursor, n=count(state), length=set.items.length;
  const row=state.answers[i];
  const block=set.cphq?breakAt:length;
  const page=Math.floor(i/block);
  const q=set.items[i];
  useLayoutEffect(()=>{
    // The heading grows with the text. Align the whole attempt, including Pause.
    const attempt=root.current;
    attempt?.focus({preventScroll:true});
    attempt?.closest('.assessment')?.scrollIntoView?.({block:'start',behavior:'instant'});
  },[i,map,state.done]);
  const go=(cursor:number)=>{showMap(false);update({...state,cursor});};
  function answer(pick:number,confidence:number){
    const answers=state.answers.slice();
    answers[i]={pick,confidence};
    update({...state,answers});
  }
  const incomplete=state.answers.findIndex(r=>r.pick<0);
  const guess=state.answers.findIndex(r=>r.pick>=0 && r.confidence===1);
  const last=(i+1)%block===0;
  return <div tabIndex={-1} ref={root} className="assessment-attempt focus:outline-none">
    {state.done ? <Results set={set} user={user} state={state} onReview={review=>update({...state,review})}/> : <>
      <div className="assessment-blocks flex gap-1" aria-label={n+' of '+length+' answered'} role="progressbar" aria-valuenow={n} aria-valuemin={0} aria-valuemax={length}>
        {Array.from({length:length/block},(_,b)=><div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-card" key={b}>
          <div className="h-full rounded-full bg-accent-jargon-hi motion-safe:transition-all" style={{width:100*state.answers.slice(b*block,(b+1)*block).filter(r=>r.pick>=0).length/block+'%'}}/>
        </div>)}
      </div>
      {map ? <>
        <h2 className="text-xl font-semibold">{n} of {length} answered</h2>
        {incomplete>=0 && <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={btn+accent} onClick={()=>go(incomplete)}>next unanswered · {incomplete+1} →</button>
          <button type="button" className={soft} onClick={()=>showMap(false)}>back to question {i+1}</button>
        </div>}
        {guess>=0 && <button className={soft} type="button" onClick={()=>go(guess)}>revisit first guess · {guess+1} →</button>}
        <p className="text-sm text-text-secondary">Tap a number to revisit it. A dot marks a guess. A dash marks a blank.</p>
        {Array.from({length:length/block},(_,b)=><div key={b} className="space-y-2">
          {set.cphq && <p className="text-sm text-text-secondary">block {1+Math.floor(b*block/14)}{block===7?(b%2?'b':'a'):''} · {state.answers.slice(b*block,(b+1)*block).filter(r=>r.pick>=0).length} of {block}</p>}
          <div className="assessment-map">
            {state.answers.slice(b*block,(b+1)*block).map((r,j)=>{
              const pos=b*block+j;
              return <button type="button" key={pos} className={'min-h-[44px] rounded-lg border text-sm '+(r.pick<0?neutral:accent)}
                aria-label={'question '+(pos+1)+(r.pick<0?' blank':r.confidence===1?' guess':' answered')} onClick={()=>go(pos)}>
                {pos+1}{r.pick<0?' –':r.confidence===1?' •':''}</button>;
            })}
          </div>
        </div>)}
        {incomplete<0 && <><p className="text-sm">Submitting locks your choices and opens your results.</p>
            <button type="button" className={btn+accent+' w-full'} onClick={()=>update({...state,done:true})}>submit {length} answers →</button>
          <button type="button" className={soft} onClick={()=>showMap(false)}>back to question {i+1}</button></>}
      </> : <>
        <div className="assessment-meta text-sm text-text-secondary">
          <span className="assessment-count">{set.cphq&&<span>block {1+Math.floor(i/14)}{block===7?(page%2?'b':'a'):''} · </span>}question {i+1} of {length}</span>
          <button type="button" className={soft} aria-label={'review '+n+' answered'} onClick={()=>showMap(true)}>review<span> {n} answered</span></button>
        </div>
        <p className="assessment-prompt font-medium">{q.prompt}</p>
        <Exhibit item={q}/>
        <div className="grid gap-2">{q.choices.map((c,j)=><button type="button" key={j} aria-pressed={row.pick===j}
          onClick={()=>answer(j,row.confidence)} className={'assessment-option flex min-h-[46px] gap-3 rounded-xl border px-3 text-left text-base leading-snug '+(row.pick===j?accent:neutral)}>
          <span className="font-mono text-accent-jargon-hi">{'ABCD'[j]}</span><span>{c}</span></button>)}</div>
        <div>
          <p className="mb-1 text-sm text-text-secondary">confidence · optional</p>
          <div className="assessment-confidence" role="group" aria-label="confidence">{['guess','moderate','high'].map((label,j)=><button type="button" key={label}
            className={btn+(row.confidence===j+1?accent:neutral)} aria-pressed={row.confidence===j+1}
            onClick={()=>answer(row.pick,row.confidence===j+1?0:j+1)}>{label}</button>)}</div>
        </div>
        <div className="assessment-turn">
          <button type="button" className={soft+' disabled:opacity-40'} disabled={!i} onClick={()=>go(i-1)}>← back</button>
          <button type="button" className={btn+accent} onClick={()=>last?showMap(true):go(i+1)}>
            {last?(i+1===length?'review before submitting':block===7?'check progress':'check block '+(page+1)):row.pick<0?'skip for now →':'next →'}
          </button>
        </div>
      </>}
    </>}
  </div>;
}
