import { ChartModel, SafeguardModel } from './quality-models';
import { OutageModel, ProjectModel } from './time-models';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { backupText, parseBackup, PracticeBackup } from './backup';
import { CapabilityModel } from './capability';
import { cases, extensions, weeks } from './catalog';
import { Question } from './challenge';
import { Exhibit, ScreenModel } from './evidence';
import { fresh, mergePractice } from './progress';

afterEach(cleanup);

describe('moving progress between browsers', () => {
  const state = { ...fresh(), missed: [1], updated: 100, cursor: 1 };
  it('exports just known progress and keeps a newer device record', () => {
    const record = { ...state, draft: 'secret text', account: 'secret id' };
    const raw = backupText({ coverage: record, secret: record });
    expect(raw).not.toContain('secret');
    const restored = parseBackup(raw);
    expect(restored).toEqual({ coverage: state });
    const newer = { ...state, updated: 105, missed: [] };
    expect(mergePractice({ coverage: newer }, restored)).toEqual({ coverage: newer });
    expect(mergePractice(restored, { coverage: newer })).toEqual({ coverage: newer });
  });
  it('clears the temporary import warning after a successful retry', async () => {
    const restore = vi.fn();
    const panel = (failed: boolean) => <PracticeBackup data={{}} restore={restore} failed={failed} />;
    const { rerender } = render(panel(true));
    fireEvent.click(screen.getByText('move practice to another device'));
    const file = { size: 123, text: async () => backupText({ coverage: state }) };
    fireEvent.change(screen.getByLabelText('practice backup'), { target: { files: [file] } });
    const button = await screen.findByText('use newer progress');
    expect(restore).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(restore).toHaveBeenCalledWith({ coverage: state });
    expect(screen.getByRole('status').textContent).toContain('this visit only');
    rerender(panel(false));
    expect(screen.getByRole('status').textContent).toContain('combined on this device');
  });
  it('rejects unknown formats and bad records before changing any case', () => {
    const original = JSON.parse(backupText({ coverage: state }));
    for (const patch of [{ id: '__proto__' }, { count: 0 }, { updated: 800000 }, { missed: [-1] },
      { cursor: 100 }, { cursor: 0.3 }, { missed: [0, 0] }, { missed: ['1'] }, { done: 'true' }]) {
      expect(() => parseBackup(JSON.stringify({ ...original, records: [{ ...original.records[0], ...patch }] }), 100)).toThrow();
    }
    expect(() => parseBackup(JSON.stringify({ ...original, records: [...original.records, ...original.records] }))).toThrow();
    expect(() => parseBackup('{"format":"old"}')).toThrow();
    expect(() => parseBackup(' ')).toThrow();
  });
});

describe('explore a result', () => {
  it('connects every weekly case to a different authored case', () => {
    const ids = cases.map(c => c.id);
    for (const item of weeks) expect(extensions[item.id]).toBeTruthy();
    for (const [id, target] of Object.entries(extensions)) {
      expect(ids).toContain(id);
      expect(ids).toContain(target);
      expect(target).not.toBe(id);
    }
  });
  it('holds sensitivity and specificity fixed when the error rate changes', () => {
    render(<ScreenModel />);
    expect(screen.getByText('NPV 94.7%')).toBeTruthy();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '5' } });
    expect(screen.getByText('NPV 98.8%')).toBeTruthy();
    expect(screen.getByText('PPV 29.6%')).toBeTruthy();
  });
  it('moves the mean and then changes spread with fixed limits', () => {
    render(<CapabilityModel />);
    expect(screen.getByText('1.00')).toBeTruthy();
    fireEvent.change(screen.getByRole('slider', { name: /mean/ }), { target: { value: '19' } });
    expect(screen.getAllByText('1.50')).toHaveLength(2);
    fireEvent.change(screen.getByRole('slider', { name: /deviation/ }), { target: { value: '3' } });
    expect(screen.getAllByText('1.00')).toHaveLength(2);
  });
  it('shows the exact risk interval and projects all three estimates relative to the null', () => {
    const { container } = render(<Exhibit data={cases.find(c => c.id === 'depth-forest')!.evidence} />);
    expect(screen.getByText('(0.65–1.19)')).toBeTruthy();
    const relative = [...container.querySelectorAll('circle')].map(n => Number(n.getAttribute('cx')) < 150);
    expect(relative).toEqual([true, true, false]);
  });
  it('keeps a second private draft behind a prompt and allows revision', () => {
    const item = cases.find(c => c.id === 'decision')!;
    const q = item.challenges.find(x => x.kind === 'brief')!;
    if (q.kind !== 'brief') throw Error('expected a written response');
    render(<Question evidence={item.evidence} q={q} last onMiss={vi.fn()} onNext={vi.fn()} />);
    const type = (v: string) => fireEvent.change(screen.getAllByRole('textbox').at(-1)!, { target: { value: v } });
    type('Hold the launch.');
    fireEvent.click(screen.getByText('compare my response'));
    fireEvent.click(screen.getByText('take a follow-up question'));
    expect(screen.queryByText(q.followUp!.example)).toBeNull();
    type('What about the extra minute?');
    fireEvent.click(screen.getByText('compare my reply'));
    expect(screen.getByText(q.followUp!.example)).toBeTruthy();
    fireEvent.click(screen.getByText('revise my reply'));
    expect(screen.getByDisplayValue('What about the extra minute?')).toBeTruthy();
  });
});

describe('changes to the scenario', () => {
  const move = (name: string, value: string) =>
    fireEvent.change(screen.getByRole('slider', { name }), { target: { value } });
  it('distinguishes service recovery from the age of recovered data', () => {
    render(<OutageModel />);
    expect(screen.getByText('RTO missed by 5 min')).toBeTruthy();
    expect(screen.getByText('RPO met')).toBeTruthy();
    move('downtime in minutes', '45');
    move('data gap in minutes', '5');
    expect(screen.getByText('RTO met exactly')).toBeTruthy();
    expect(screen.getByText('RPO met exactly')).toBeTruthy();
    move('data gap in minutes', '10');
    expect(screen.getByText('RPO missed by 5 min')).toBeTruthy();
  });
  it('counts the union of months, including three-way overlap', () => {
    render(<ProjectModel />);
    expect(screen.getByText('8 active months')).toBeTruthy();
    move('queue redesign start month', '5');
    move('reporting start month', '9');
    expect(screen.getByText('10 active months')).toBeTruthy();
    move('queue redesign start month', '1');
    move('reporting start month', '1');
    expect(screen.getByText('4 active months')).toBeTruthy();
  });
  it('uses the selected signal, moving range and actual noon denominator', () => {
    render(<ChartModel />);
    expect(screen.getByText(/3.5 seconds in magnitude/)).toBeTruthy();
    move('Noon test time', '6');
    expect(screen.getByText(/moving range exceeds/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Failure fraction' }));
    expect(screen.getByText(/Try a p-chart/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'p-chart' }));
    expect(screen.getByText(/Within the upper limit/)).toBeTruthy();
    move('Noon audit size', '300');
    expect(screen.getByText(/10.00%.*Above the upper limit/)).toBeTruthy();
  });
  it('checks a missing receipt and duplicate on top of the queue alert', () => {
    render(<SafeguardModel />);
    expect(screen.getByText(/2 of 4 simulated errors/)).toBeTruthy();
    for (const name of ['Receipt match', 'Duplicate check']) fireEvent.click(screen.getByRole('checkbox', { name }));
    expect(screen.getByText(/0 of 4 simulated errors/)).toBeTruthy();
  });
});
