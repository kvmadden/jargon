import { ComparisonFigures } from '../analytics/ComparisonFigures';
import { CaseFigures } from '../analytics/CaseFigures';
import { ProcessFigures } from '../analytics/ProcessFigures';
import { InferenceFigures } from '../analytics/InferenceFigures';
import { PopulationFigures } from '../analytics/PopulationFigures';
import type { Item } from './session';

export function Exhibit({item}: {item: Item}) {
  const {topic,exampleIndex:index,figure:f} = item;
  if (index !== undefined) return <>
    {index===0 && <CaseFigures topic={topic}/>}
    {index<2 ? <ComparisonFigures topic={topic} second={index===1}/> : <>
      <ProcessFigures topic={topic} index={index}/>
      <InferenceFigures topic={topic} index={index}/>
      <PopulationFigures topic={topic} index={index}/>
    </>}
  </>;
  if(!f) return null;
  const max = Math.max(.0001,...f.values);
  return <figure className="space-y-2 rounded-lg bg-bg-base p-3 text-sm">
    <figcaption className="font-medium">{f.caption}</figcaption>
    {f.labels.map((l,i)=><div key={l} className="flex items-center gap-2 text-sm">
      <span style={{width:'29%'}}>{l}</span>
      <span className="flex-1 rounded bg-surface-card" aria-hidden="true">
        <span className="block h-3 rounded bg-accent-jargon-hi" style={{width:f.values[i]*100/max+'%'}}/>
      </span>
      <span className="tabular-nums" style={{textAlign:'right'}}>{f.values[i]}{f.unit==='%'?'%':' '+f.unit}</span>
    </div>)}
  </figure>;
}
