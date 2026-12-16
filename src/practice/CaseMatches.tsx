import { ChangeDetail } from './range/ChangeDetail';
import { Link } from 'react-router-dom';
import { examples } from './analytics/examples';
import { routes } from './range/links';

// Match only curated, specific phrases. A pasted line never goes in the URL
// or to the question service. "CI" in a build log is not a confidence interval.
const broad = new Set(['ci','sd','shift','spread','trend','mean','service goal','follow up','sponsor','sensitivity','worker','authorization','decision','queue','retry','support','branch','cache','median','git']);
const normalize = (s:string) => s.toLowerCase().replace(/[‘’]/g,"'").replace(/[-‐‑–\s]+/g,' ').trim();
const lookup = [
  ...examples.map(e => ({id:e.id,title:e.title,terms:[e.title,...e.terms]})),
  {id:'improvement',title:'test a change',terms:['PDSA','plan do study act']},
  {id:'methods-dpmo',title:'count defect opportunities',terms:['DPMO','defects per million opportunities']},
  ...routes.map(([id,title,...terms])=>({id,title,terms:[title,...terms]})),
].flatMap(({id,title,terms})=>terms.filter(t => !broad.has(normalize(t))).map(t => {
  const token = normalize(t).replace(/[.*+?^$}{()|[\]\\]/g,'\\$&');
  return {id,title,pattern:new RegExp('(?:^|[^\\p{L}\\p{N}_])('+token+')(?![\\p{L}\\p{N}_])','u')};
}));

export function matchingCases(text: string) {
  const line = normalize(text.slice(0,16000));
  if (!line) return [];
  const seen = new Set<string>();
  return lookup.flatMap(({pattern,id,title}) => {
    const m = pattern.exec(line);
    if (!m) return [];
    const pos = m.index + m[0].length - m[1].length;
    return [{id,title,pos,len:m[1].length}];
  }).sort((a,b) => a.pos - b.pos || b.len - a.len).filter(hit=>{
    if (seen.has(hit.id)) return false;
    seen.add(hit.id);
    return true;
  });
}

export function CaseMatches({text}: {text:string}) {
  const found = matchingCases(text);
  if (!found.length) return null;
  return <section className="my-3 rounded-xl border border-border-default p-3">
    <h2 className="text-sm text-text-secondary">try an example from this passage</h2>
    {found.slice(0,5).map(c=><Link key={c.id} to={'/practice/'+c.id+'?example=1'}
      className="flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi">{c.title} →</Link>)}
    <ChangeDetail caseIds={found.map(t=>t.id)} />
  </section>;
}
