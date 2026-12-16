import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PATH_META } from '../../lib/database.types';
import { cases } from '../catalog';
import { ChangeDetail } from './ChangeDetail';
import { contrasts } from './contrasts';

afterEach(()=>{cleanup(); vi.restoreAllMocks();});

describe('workplace language in context', () => {
  it('has two different example terms for every path and resolves all case references', () => {
    for (const path of Object.keys(PATH_META)) {
      expect(new Set(contrasts.filter(r => r[0] === path).map(r=>r[1])).size).toBeGreaterThanOrEqual(2);
    }
    const lines = new Set<string>();
    for (const [path,id,before,a,b,after,meaningA,meaningB,why] of contrasts) {
      if (path === 'case') expect(cases.some(item=> item.id===id)).toBe(true);
      expect(a).not.toBe(b);
      expect(meaningA).not.toBe(meaningB);
      expect(why.length).toBeGreaterThan(20);
      for (const fact of [a,b]) {
        const line = before + fact + after;
        expect(line).not.toMatch(/  | [,.?!]/);
        expect(lines.has(line)).toBe(false);
        lines.add(line);
      }
    }
  });

  it.each([0,1])('withholds the lesson until a choice, switches the reading, links to study and resets (%i)', async pick => {
    const rows = contrasts.slice(0,2);
    const [first,second] = rows;
    const start = vi.fn();
    const {container,rerender} = render(<ChangeDetail termIds={rows.map(r=>r[1])} onPractice={start}/>);
    expect(container.textContent).not.toContain(first[2]);
    fireEvent.click(screen.getByText('change one detail'));
    await screen.findByText(/which reading fits/);
    const fact = container.querySelector('mark')!.textContent;
    const chosen = fact === first[3] ? 0 : 1;
    expect(container.textContent).not.toContain(first[8]);
    fireEvent.click(screen.getByText(first[6+(chosen ^ pick)]));
    expect(screen.getByRole('status').textContent).toContain(first[6+chosen]);
    expect(container.textContent).toContain(pick ? 'your choice fits' : 'you caught the clue');
    fireEvent.click(screen.getByText('flip the highlighted detail'));
    expect(container.querySelector('mark')!.textContent).toBe(first[4-chosen]);
    expect(screen.getByRole('status').textContent).toContain(first[7-chosen]);
    expect(screen.getByRole('status').textContent).toContain(first[8]);
    fireEvent.click(screen.getByText('return to the first version'));
    expect(container.querySelector('mark')!.textContent).toBe(fact);
    fireEvent.click(screen.getByText('practice this concept →'));
    expect(start).toHaveBeenCalledWith(first[1]);
    fireEvent.click(screen.getByText('another sentence →'));
    expect(screen.queryByRole('status')).toBeNull();
    expect(container.textContent).toContain(second[2]);
    rerender(<ChangeDetail termIds={['unknown']}/>);
    expect(container.textContent).toBe('');
  });
});
