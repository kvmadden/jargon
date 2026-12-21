import { domains } from '../analytics/sequence';
import { caseWording, question } from '../analytics/questions';
import { inScope, weave } from '../range/registry';
import { diagnostic } from './forms';

export type Item = {
  topic: string; domain: number; prompt: string; choices: string[]; correct: number; why: string[];
  figure?: { labels: string[]; values: number[]; unit: string; caption: string };
  exampleIndex?: number;
};
export type Paper = { id: string; names: readonly string[]; items: Item[]; cphq: boolean; form: number };
export type Response = { pick: number; confidence: number };
export type State = { cursor: number; done: boolean; answers: Response[]; review?: { focus:number; pos:number } };

function hash(s: string) {
  return Array.from(s).reduce((a,c)=>Math.imul(a ^ c.charCodeAt(0),16777619),2166136261) >>> 0;
}
function shuffle<T>(list: readonly T[], text: string) {
  const copy = [...list];
  let n = hash(text);
  for(let i=copy.length-1; i>0; i--){
    n = (Math.imul(n,1664525) + 1013904223) >>> 0;
    const j = Math.floor((n / 4294967296) * (i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

// Two independent forms. Every 14-question block samples each domain twice.
// Reorder each rationale alongside its option. No change to the practice bank.
function quality(form: number): Item[] {
  const rows = domains.map((_,d) => shuffle(diagnostic.filter(s=>s.form===form && s.domain===d), 'domain/'+form+'/'+d));
  const positions = shuffle(Array.from({length:56},(_,i)=>i%4),'position/'+form);
  return Array.from({length:4},(_,k)=>shuffle(rows.flatMap(r=>r.slice(2*k,2*k+2)), 'block/'+form+'/'+k)).flat()
    .map((q,i)=>{
      const order = shuffle([0,1,2,3].filter(n=>n!==q.correct),'option/'+i+'/'+form);
      order.splice(positions[i],0,q.correct);
      return {...q,correct:positions[i],choices:order.map(k=>q.choices[k]),why:order.map(k=>q.why[k])};
    });
}

// Without a fixed form, sample only from the selected cases. The two short
// sets draw from disjoint prompt indices even when there is only one topic.
export function paper(form: 0 | 1, ids?: readonly string[]): Paper {
  const groups = ids && inScope(ids);
  const names = groups?.map(g=>g.name) ?? domains;
  const keys = groups ? weave(groups) : [];
  if (groups && !keys.length) throw Error('empty practice scope');
  const items = !groups ? quality(form) : Array.from({length:Math.min(12, keys.length*4)},(_,i) => {
    const topic=keys[(i+form*Math.min(12,Math.floor(keys.length/2)))%keys.length];
    const index=shuffle([0,1,2,3,4,5,6,7],topic)[form*4+Math.floor(i/keys.length)];
    const q=question(topic,index);
    return {topic,domain:groups.findIndex(g=>g.keys.includes(topic)),prompt:q.prompt,choices:q.choices,
      correct:q.correct,why:[q.why],exampleIndex:q.index};
  });
  const stamp=hash(JSON.stringify(items.map(q=>[q.prompt,q.choices,q.correct])));
  return {id:(groups?'short':'cphq')+'-'+form+'-'+stamp,names,
    items: groups ? items.map(q=>caseWording(q.topic,q.exampleIndex,q)) : items,cphq:!groups,form};
}

export const empty = (set: Paper): State => ({cursor:0,done:false,answers:set.items.map(()=>({pick:-1,confidence:0}))});
export const count = (s:State) => s.answers.filter(a=>a.pick>=0).length;
const bounded = (value:number,min:number,max:number)=> Number.isInteger(value) && value>=min && value<=max;
export const key = (user:string,set:Paper) => 'jargon:practice:assessment:v1:'+JSON.stringify([user,set.id]);
export function read(user:string, set:Paper): State {
  try {
    const saved = user && localStorage.getItem(key(user,set));
    if (saved) {
      const s:State = JSON.parse(saved);
      if (bounded(s.cursor,0,set.items.length-1) && typeof s.done==='boolean'
        && Array.isArray(s.answers) && s.answers.length===set.items.length
        && s.answers.every(a=>bounded(a.pick,s.done?0:-1,3) && bounded(a.confidence,0,3))) {
        const state:State={cursor:s.cursor,done:s.done,answers:s.answers.map(({pick,confidence})=>({pick,confidence}))};
        if (s.done && s.review && bounded(s.review.focus,-2,set.names.length-1)
          && bounded(s.review.pos,0,set.items.length-1)) state.review={focus:s.review.focus,pos:s.review.pos};
        return state;
      }
    }
  } catch { /* a blocked or stale store should not stop a session */ }
  return empty(set);
}
export function save(user:string,set:Paper,state:State) {
  if (!user) return false;
  try { localStorage.setItem(key(user,set),JSON.stringify(state)); return true; }
  catch { return false; }
}

export function summary(set:Paper,s:State) {
  if (!s.done || count(s)!==set.items.length) return null;
  const checks=set.items.map((q,i)=>{
    const a=s.answers[i], right=q.correct===a.pick;
    const priority=right ? a.confidence===1 ? 2 : 3 : a.confidence===3 ? 0 : 1;
    return {q,i,a,right,priority};
  });
  const groups = set.names.map((name,d)=>{
    const rows=checks.filter(r=>r.q.domain===d);
    const right=rows.filter(r=>r.right).length;
    return {d,name,right,total:rows.length,below:right*100<rows.length*60,
      confidentMiss:rows.filter(r=>r.priority===0).length,guesses:rows.filter(r=>r.priority===2).length};
  }).filter(g=>g.total);
  const total=checks.length, right=checks.filter(r=>r.right).length;
  const review=checks.filter(r=>r.priority<3).sort((a,b)=>a.priority-b.priority||a.i-b.i);
  const focus=[...groups].sort((a,b)=>a.right/a.total-b.right/b.total || b.confidentMiss-a.confidentMiss || b.guesses-a.guesses);
  return {checks,groups,focus,review,right,total,atTarget:right*100>=total*70 && groups.every(g=>!g.below)};
}
