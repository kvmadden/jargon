import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { eligibleScenarioTermIds } from '../../lib/scenario-content';
import { workByTerm, workScenes } from './work-scenes';
import WorkDecision from './WorkDecision';
import { Round, type Word } from './WordPractice';

afterEach(()=>{ cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
const source = workScenes[0];
const foil = workByTerm.get(source.foil)!;
const target: Word = { id:source.id, term:source.label, path:source.path, one_line_definition:'the original meaning' };
const peer: Word = { id:foil.id, term:foil.label, path:foil.path, one_line_definition:'a different meaning' };

describe('recall before recognition', () => {
  it('pairs different terms on the same path, separate from the diagram bank', () => {
    expect(workByTerm.size).toBe(workScenes.length);
    expect(workByTerm.size).toBeGreaterThanOrEqual(602);
    expect(new Set(workScenes.map(s=>s.situation.toLowerCase())).size).toBe(workScenes.length);
    expect(new Set([...eligibleScenarioTermIds,...workByTerm.keys()]).size).toBeGreaterThanOrEqual(831);
    for (const item of workScenes) {
      const comparison = workByTerm.get(item.foil)!;
      if (comparison?.path !== item.path || comparison.label.toLowerCase() === item.label.toLowerCase()
          || item.situation.length < 35 || item.why.length < 45 || eligibleScenarioTermIds.has(item.id)) {
        throw Error('invalid contrast for ' + item.id);
      }
      for(const option of [item,comparison]) {
        if (option.label.length < 3) continue;
        const term = option.label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
        const pattern = new RegExp('(^|[^a-z0-9])'+term+'(?![a-z0-9])','i');
        if (pattern.test(item.situation)) throw Error('answer in situation for ' + item.id);
      }
    }
  });

  it.each(['miss','guess','confident'])('reveals both situations after a %s without crediting the other term', mode=>{
    const record=vi.fn();
    render(<WorkDecision word={target} retry={false} single onDone={record} onNext={vi.fn()} more={<span>explain</span>}>fallback</WorkDecision>);
    expect(screen.queryByText(foil.situation)).toBeNull();
    expect(screen.queryByText(source.label)).toBeNull();
    fireEvent.click(screen.getByText('show the two possibilities'));
    expect(screen.queryByText(source.why)).toBeNull();
    if (mode==='guess') fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByText(mode==='miss'?foil.label:source.label));
    expect(screen.getByRole('status').textContent).toContain(source.why);
    expect(record).toHaveBeenCalledWith(mode!=='confident');
    fireEvent.click(screen.getByText('when would the other term fit?'));
    expect(screen.getByText(foil.situation)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain(foil.why);
    fireEvent.click(screen.getByText('back to my decision'));
    expect(screen.getByText(source.situation)).toBeTruthy();
    expect(record).toHaveBeenCalledTimes(1);
  });

  it('falls back if an ID’s meaning has changed',()=>{
    render(<WorkDecision word={{...target,term:'unrelated'}} retry={false} single onDone={vi.fn()} onNext={vi.fn()}>fallback</WorkDecision>);
    expect(screen.getByText('fallback')).toBeTruthy();
  });

  it('preserves the review flag and changes format after an uncertain workplace decision', async()=>{
    render(<Round user="local" words={[target]} peers={[peer]} />);
    fireEvent.click(await screen.findByText('show the two possibilities'));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByText(source.label));
    expect(localStorage.length).toBe(1);
    expect(JSON.parse(localStorage.getItem(localStorage.key(0)!)!)).toEqual({count:1,retry:true});
    fireEvent.click(screen.getByText('another way →'));
    expect(screen.queryByText(source.situation)).toBeNull();
    expect(screen.getByText(/another look ·/)).toBeTruthy();
  });
});
