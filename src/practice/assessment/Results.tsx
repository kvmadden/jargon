import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { caseByKey, title } from '../range/registry';
import Applied from '../range/Applied';
import { summary, type Paper, type State } from './session';
import { Exhibit } from './Exhibit';

const label='text-sm text-text-secondary';
const link='min-h-[44px] text-left text-sm font-semibold text-accent-jargon-hi';
const btn='min-h-[44px] rounded-lg border border-border-default px-3 py-2 text-sm font-semibold';
const percent=(n:number,d:number)=>Number((100*n/d).toFixed(1))+'%';
type Report=NonNullable<ReturnType<typeof summary>>;
type Check=Report['checks'][number];
const conf=['unrated','guess','moderate','high'];

// A native select keeps the platform picker. Its visible label can wrap to fit.
function ReviewSelect({name,options,value,change}:{
  name:string; options:{id:number; text:string}[]; value:number; change:(v:number)=>void;
}) {
  return <span className="assessment-picker">
    <span aria-hidden="true">{options.find(o=>o.id===value)?.text}</span>
    <ChevronDown size={18} aria-hidden="true" />
    <select aria-label={name} value={value} onChange={e=>change(Number(e.target.value))}>
      {options.map(({id,text})=><option key={id} value={id}>{text}</option>)}
    </select>
  </span>;
}

function ReviewItem({row,user}:{row:Check;user:string}) {
  const {q,a,right}=row;
  const [show,open]=useState(false);
  const item=caseByKey.get(q.topic);
  const answer=(n:number)=>'ABCD'[n]+' · '+q.choices[n];
  return <div className="space-y-3 leading-relaxed">
    <p className={label}>{right?'correct':'missed'} · {conf[a.confidence]}</p>
    <p className="font-medium">{q.prompt}</p>
    <Exhibit item={q}/>
    {!right && <div className="space-y-1 border-l-2 border-border-default pl-3">
      <p className={label}>your answer</p><p className="font-semibold">{answer(a.pick)}</p>
      {q.why.length===4 && <p>{q.why[a.pick]}</p>}
    </div>}
    <div className="space-y-1 border-l-2 border-accent-jargon-hi pl-3">
      <p className="text-sm text-accent-jargon-hi">{right?'your answer · correct':'best answer'}</p>
      <p className="font-semibold">{answer(q.correct)}</p><p>{q.why[q.correct]??q.why[0]}</p>
    </div>
    {q.why.length===4 && <details><summary className={link+' cursor-pointer py-3'}>why the other choices fall short</summary>
      {q.choices.map((_,j)=>j===q.correct||j===a.pick?null:<div key={j} className="mb-3 text-sm"><p className="font-semibold">{answer(j)}</p><p>{q.why[j]}</p></div>)}
    </details>}
    {item && <div>
      <button type="button" className={link} aria-expanded={show} onClick={()=>open(!show)}>
        {show?'close example':'try a related example · '+title(q.topic)+' →'}
      </button>
      {show && <div className="mt-2 rounded-xl border border-border-default p-3"><Applied id={item.id} user={user} practice={false}/></div>}
    </div>}
  </div>;
}

export function Results({set,state,user,onReview}:{set:Paper;state:State;user:string;onReview:(review:NonNullable<State['review']>)=>void}) {
  const data=summary(set,state);
  const root=useRef<HTMLDivElement>(null);
  if (!data) return null;
  const {right,total,groups,review,checks}=data;
  const high=review.filter(r=>r.priority===0).length, guessed=review.filter(r=>r.priority===2).length;
  const selected=state.review?.focus??-1;
  const focus=selected<0 || groups.some(g=>g.d===selected)?selected:-1;
  const filtered=focus===-2 ? checks : focus===-1 ? review : checks.filter(r=>r.q.domain===focus);
  const pos=filtered[state.review?.pos??0] ? state.review?.pos??0 : 0;
  const row=filtered[pos];
  const priority=data.focus.flatMap(g=>{
    const first=review.find(r=>r.q.domain===g.d);
    return first?[first]:[];
  });
  for(const x of review) if(!priority.some(r=>r.i===x.i))priority.push(x);
  function change(d:number,j=0) {
    onReview({focus:d,pos:j});
    root.current?.focus({preventScroll:true});
    root.current?.scrollIntoView?.({block:'start'});
  }
  return <div className="space-y-4">
    <div className="rounded-xl border border-border-default bg-surface-card p-4">
      <h2 className="flex flex-wrap items-baseline gap-3">
        <strong className="text-3xl font-semibold">{percent(right,total)}</strong><span>{right} of {total} correct</span>
      </h2>
      {set.cphq && <>
        <p className="mt-2 font-semibold text-accent-jargon-hi">{data.atTarget?'both personal targets met':'below a personal target'}</p>
        <p className="mt-1 text-sm">70% overall needs 40 of 56. A 60% floor needs 5 of 8 in every domain. Each item moves one domain by 12.5 points.</p>
        <p className={'mt-2 '+label}>Independent diagnostic. Use a separate full practice test for your scheduling decision. This score does not predict a pass.</p>
      </>}
      <p className={'mt-3 '+label}>{high} high-confidence misses · {guessed} correct guesses</p>
    </div>
    {row && <button className={link} type="button" onClick={()=>change(focus,pos)}>
      {state.review?'resume review':'start review'} · question {row.i+1} →
    </button>}
    <div className="space-y-3">
      <h3 className="font-semibold">{set.cphq?'seven domains':'by subject'}</h3>
      {groups.map(g=><button type="button" key={g.d} className="block w-full text-left" onClick={()=>change(g.d)}>
        <span className="assessment-domain text-sm">
          <span>{g.name}{set.cphq&&g.below && <strong className="block text-accent-jargon-hi">below 60% · review first</strong>}</span>
          <span className="shrink-0 font-semibold tabular-nums">{g.right}/{g.total} · {percent(g.right,g.total)}</span>
        </span>
        <span className="relative my-2 block h-2 rounded-full bg-surface-card" aria-hidden="true">
          <span className="block h-full rounded-full bg-accent-jargon-hi" style={{width:100*g.right/g.total+'%'}}/>
          {set.cphq && <span className="absolute bg-text-primary" style={{left:'60%',width:2,top:-3,height:14}}/>}
        </span>
      </button>)}
      <p className={label}>Tap a row to see its questions.{set.cphq?' The line marks your personal floor.':''}</p>
    </div>
    {!!priority.length && <div className="space-y-2 rounded-xl border border-border-default p-3">
      <h3 className="font-semibold">your next study sessions</h3>
      {priority.slice(0,3).map((r,i)=><button type="button" key={r.i} className="block w-full py-2 text-left" onClick={()=>change(-2,r.i)}>
        <span className="block text-sm font-semibold text-accent-jargon-hi">{['now','tomorrow','in three days'][i]} · question {r.i+1} →</span>
        <span className="block text-sm">{set.names[r.q.domain]}</span>
        <span className={'block '+label}>{r.priority===0?'You were confident. Identify the fact that rules out your first choice.':r.priority===1?'Work through the example. Explain when your choice would fit.':'You guessed correctly. Cover the options and reconstruct the reason.'}</span>
      </button>)}
    </div>}
    <div ref={root} className="space-y-4 scroll-mt-4 focus:outline-none" tabIndex={-1}>
      <label className="block font-semibold">review answers
        <ReviewSelect name="review answers" value={focus} change={d=>onReview({focus:d,pos:0})}
          options={[
            {id:-1,text:'misses and guesses · '+review.length},
            {id:-2,text:'all answers · '+total},
            ...groups.map(g=>({id:g.d,text:g.name})),
          ]}/>
      </label>
      {!row ? <p>no misses or flagged guesses. choose all answers to review the reasoning.</p> : <>
        <div className="assessment-jump">
          <ReviewSelect name="jump to reviewed question" value={pos} change={j=>change(focus,j)}
            options={filtered.map((r,j)=>({id:j,text:'question '+(r.i+1)}))}/>
          <span className={label}>{pos+1} of {filtered.length} in review</span>
        </div>
        <ReviewItem key={row.i} row={row} user={user}/>
        <div className="flex flex-wrap justify-between gap-2">
          <button type="button" className={btn+' disabled:opacity-40'} disabled={!pos} onClick={()=>change(focus,pos-1)}>← previous</button>
          {pos+1<filtered.length?<button type="button" className={btn} onClick={()=>change(focus,pos+1)}>next answer →</button>
            :<button type="button" className={link} onClick={()=>root.current?.parentElement?.scrollIntoView?.({block:'start'})}>back to results ↑</button>}
        </div>
      </>}
    </div>
  </div>;
}
