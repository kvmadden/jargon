import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { cases } from '../catalog';
import { question } from '../analytics/questions';
import { caseByKey } from '../range/registry';
import { diagnostic } from './forms';
import { empty, key, paper, read, save, summary } from './session';
import { lastSet } from './bookmarks';
import Assessment from './Assessment';

const user='study';
const click=(name:string|RegExp)=>fireEvent.click(screen.getByRole('button',{name}));
const a=paper(0), b=paper(1);
const ids=cases.map(c=>c.id);
function attempt(targets:number[]){
  const s=empty(a);
  const remaining=targets.slice();
  a.items.forEach((q,i)=>{
    s.answers[i]={pick:remaining[q.domain]-->0?q.correct:(q.correct+1)%4,confidence:i%4};
  });
  return {...s,done:true};
}
afterEach(()=>{cleanup();vi.restoreAllMocks();localStorage.clear();});

it('keeps both forms separate from practice, with intact rationales and balanced blocks',()=>{
  const prompts=new Set([...caseByKey.keys()].flatMap(t=>Array.from({length:8},(_,i)=>question(t,i).prompt)));
  const unique=new Set<string>();
  for(const p of [a,b]){
    expect(p.items).toHaveLength(56);
    for(let i=0;i<56;i+=14){
      const block=p.items.slice(i,i+14);
      expect(p.names.map((_,d)=>block.filter(q=>q.domain===d).length)).toEqual([2,2,2,2,2,2,2]);
    }
    for(const q of p.items){
      expect(caseByKey.has(q.topic)).toBe(true);
      expect(prompts.has(q.prompt)).toBe(false);
      unique.add(q.prompt);
      const source=diagnostic.find(item=>item.prompt===q.prompt)!;
      expect(new Set(q.choices).size).toBe(4);
      expect(q.choices[q.correct]).toBe(source.choices[source.correct]);
      expect(q.why).toEqual(q.choices.map(c=>source.why[source.choices.indexOf(c)]));
      expect(q.why.every(x=>x.trim().length>10)).toBe(true);
    }
  }
  expect(unique.size).toBe(112);
});

it('keeps scores hidden, then applies both personal targets to raw counts',()=>{
  const s=attempt([5,5,6,6,6,6,6]);
  expect(summary(a,{...s,done:false})).toBeNull();
  expect(summary(a,s)).toMatchObject({right:40,atTarget:true});
  expect(summary(a,attempt([5,5,5,6,6,6,6]))?.atTarget).toBe(false);
  const failed=summary(a,attempt([4,8,8,8,8,8,8]))!;
  expect(failed.atTarget).toBe(false);
  expect(failed.focus[0].below).toBe(true);
  expect(failed.groups).toHaveLength(7);
  s.answers[2].pick=-1;
  expect(summary(a,s)).toBeNull();
});

it('scopes short tests to the chosen cases with two different prompt pools',()=>{
  for(const n of [1,2,3,5,ids.length]){
    const first=paper(0,ids.slice(0,n)),second=paper(1,ids.slice(0,n));
    expect(first.items).toHaveLength(Math.min(12,n*4));
    const rows=[...first.items,...second.items];
    expect(new Set(rows.map(x=>x.prompt)).size).toBe(rows.length);
    for(const q of rows)expect(ids.slice(0,n)).toContain(caseByKey.get(q.topic)?.id);
  }
});

it('keeps an earlier risk attempt when the diagram supplies the numbers', () => {
  const form = paper(1, ['methods-nnt']);
  const previous = { ...form, id: 'short-1-2818735531' };
  const state = empty(previous);
  state.cursor = 1;
  state.answers[1] = { pick: 0, confidence: 2 };
  save(user, previous, state);
  expect(read(user, form)).toEqual(state);
  const trial = form.items[1];
  expect(trial.prompt).toContain('prevent one event');
  expect(trial.choices).toEqual(['17 in A and 50 in B', '16 in A and 50 in B', '2 in A and 2 in B', '6 in A and 2 in B']);
  expect(trial.correct).toBe(state.answers[1].pick);
});

it('resumes a skipped question, confidence and review interval on the same account',()=>{
  const view=render(<Assessment user={user} leave={()=>{}}/>);
  click('7 questions');click('start A →');click('skip for now →');click('guess');
  click('← pause & return');expect(screen.getByText('resume A →')).toBeTruthy();
  expect(lastSet(user)).toMatchObject({cursor:1,interval:7});
  expect(lastSet('other')).toBeUndefined();
  expect(read('other',a)).toEqual(empty(a));
  view.unmount();
  render(<Assessment user={user} ids={ids} resume leave={()=>{}}/>);
  expect(screen.getByText(a.items[1].prompt)).toBeTruthy();
  expect(screen.getByText('guess').getAttribute('aria-pressed')).toBe('true');
  expect(screen.queryByText('best answer')).toBeNull();
  click('review 0 answered');click('question 7 blank');expect(screen.getByText('check progress')).toBeTruthy();
  click('check progress');click('next unanswered · 1 →');
  expect(screen.getByText(a.items[0].prompt)).toBeTruthy();
});

it('resumes the same single-case set even from the general practice page',()=>{
  const view=render(<Assessment user={user} ids={ids.slice(0,1)} leave={()=>{}}/>);
  click('start B →');click('skip for now →');
  view.unmount();
  render(<Assessment user={user} ids={ids} resume leave={()=>{}}/>);
  expect(screen.getByText(paper(1,ids.slice(0,1)).items[1].prompt)).toBeTruthy();
});

it('requires explicit confirmation for a retake and rejects corrupted state',()=>{
  const s=attempt([6,6,6,6,6,6,6]);
  save(user,a,s);
  render(<Assessment user={user} leave={()=>{}}/>);
  click('retake this set');click('keep result');
  expect(read(user,a)).toEqual(s);
  click('retake this set');click('clear this result');
  expect(read(user,a)).toEqual(empty(a));
  localStorage.setItem(key(user,a),JSON.stringify({...s,cursor:-1}));
  expect(read(user,a)).toEqual(empty(a));
});

it('does not silently overwrite another tab',()=>{
  render(<Assessment user={user} leave={()=>{}}/>);
  click('start A →');save(user,a,{...empty(a),cursor:11});
  click('skip for now →');expect(screen.getByRole('alert').textContent).toContain('another tab');
  click('load saved work');click('resume A →');
  expect(screen.getByText(a.items[11].prompt)).toBeTruthy();
});

it('lets the learner continue in memory when storage is blocked',()=>{
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('unavailable');});
  render(<Assessment user={user} leave={()=>{}}/>);
  click('start A →');click('skip for now →');click('← pause & return');click('resume A →');
  expect(screen.getByText(a.items[1].prompt)).toBeTruthy();
  expect(screen.getByRole('alert').textContent).toContain('temporary session');
});

it('keeps the selected review question and lets the learner jump within a submitted set',()=>{
  const s=attempt([7,7,7,7,7,7,7]);
  save(user,a,s);
  const view=render(<Assessment user={user} leave={()=>{}}/>);
  click('review results A →');
  fireEvent.change(screen.getByLabelText('review answers'),{target:{value:'-2'}});
  fireEvent.change(screen.getByLabelText('jump to reviewed question'),{target:{value:'42'}});
  expect(screen.getByText(a.items[42].prompt)).toBeTruthy();
  view.unmount();
  render(<Assessment user={user} leave={()=>{}}/>);
  click('review results A →');
  click('resume review · question 43 →');
  expect(screen.getByText(a.items[42].prompt)).toBeTruthy();
  expect(read(user,a).answers).toEqual(s.answers);
  click('← other sets');click('retake this set');click('clear this result');
  expect(read(user,a).review).toBeUndefined();
});
