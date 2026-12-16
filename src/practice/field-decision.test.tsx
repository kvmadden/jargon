import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PracticeWorkspace } from '../routes/practice';
import { AscentPractice, bothPathsBackup } from './care-review';
import { cases, interviewCases } from './catalog';
import { FieldDecision } from './field-decision';
import { fieldConnections } from './field-connections';
import { fresh, savePractice, storageKey } from './progress';
import { Rehearsal, rehearsal } from './rehearsal';
import { careIds, interviewIds } from './study-path';
import { transferDrills } from './transfer-drills';
import { parseBackup } from './backup';

afterEach(() => { cleanup(); localStorage.clear(); vi.useRealTimers(); vi.unstubAllGlobals(); });

it('checks each decision against the scenario and the live catalog', () => {
  expect(careIds.map(id => transferDrills[id].choices[transferDrills[id].correct])).toEqual([
    (65 + 1 - 50) + ' of 20', 'Hour ' + (72 - 24 - 12 - 2), (60 + 100 - 82 + 1) + '%',
    (0.75 * 80 + 0.25 * 50) + '%', 'Week 10', 'Hold release and reconcile each ID with its destination.',
    Math.floor(12 - 12000 / 500 / 5) + ' points',
  ]);
  expect(new Set(Object.values(transferDrills).map(d => d.interview)).size).toBe(7);
  expect(Object.keys(fieldConnections)).toHaveLength(23);
});

it.each(careIds)('explains all choices and links to a related interview case from %s', id => {
  const drill = transferDrills[id];
  const target = interviewCases.find(item => item.id === drill.interview)!;
  render(<MemoryRouter><FieldDecision id={id} /></MemoryRouter>);
  fireEvent.click(screen.getByText(/one more decision/));
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.queryByRole('figure')).toBeNull();
  for (const [i, choice] of drill.choices.entries()) {
    fireEvent.click(screen.getByRole('button', { name: choice }));
    expect(screen.getByRole('button', { name: choice }).textContent).toContain(i === drill.correct ? '✓' : '×');
    expect(screen.getByRole('status').textContent).toContain(drill.why[i]);
    expect(screen.getByRole('status').textContent).toContain(i === drill.correct ? 'Correct.' : 'Try a different answer.');
    expect(screen.getByRole('link').getAttribute('href')).toBe('/practice/' + target.id + '?path=interview');
    expect(screen.getByRole('link').textContent).toContain(target.title);
  }
  expect(localStorage.length).toBe(0);
});

it('keeps review and completion when reopening a bonus decision', () => {
  const record = {...fresh(),done:true,missed:[1],updated:100};
  savePractice('test',{'mc-pdc':record});
  const before = localStorage.getItem(storageKey('test'));
  render(<MemoryRouter initialEntries={['/practice/mc-pdc']}><Routes>
    <Route path="/practice/:caseId" element={<PracticeWorkspace user="test" />} />
  </Routes></MemoryRouter>);
  fireEvent.click(screen.getByText(/one more decision/));
  fireEvent.click(screen.getByRole('button',{name:'80%'}));
  fireEvent.click(screen.getByText('see the solution'));
  expect(screen.getByRole('figure',{name:'bonus decision solution'}).textContent).toContain('79%');
  expect(screen.getByText('retry missed questions')).toBeTruthy();
  expect(localStorage.getItem(storageKey('test'))).toBe(before);
});

it('changes the memory prompt and follow-up for all 23 cases and clears the old question', () => {
  for (const id of [...careIds,...interviewIds]) {
    const view = render(<Rehearsal id={id} />);
    fireEvent.click(screen.getByText('my experience'));
    expect(screen.getByText(fieldConnections[id].memory)).toBeTruthy();
    expect(screen.queryByText(rehearsal[id][0])).toBeNull();
    fireEvent.click(screen.getByText('show follow-up'));
    expect(screen.getByText(fieldConnections[id].evidence)).toBeTruthy();
    fireEvent.click(screen.getByText('this case'));
    expect(screen.getByText(rehearsal[id][0])).toBeTruthy();
    expect(screen.queryByText(fieldConnections[id].evidence)).toBeNull();
    view.unmount();
  }
  expect(localStorage.length).toBe(0);
});

it('exports both paths only by choice, excluding unrelated progress, drafts and account fields', async () => {
  const record = { ...fresh(), updated: 10, draft: 'omitted', ownerId: 'private' };
  const data = Object.fromEntries(cases.map(c => [c.id,record]));
  const write = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', {clipboard:{writeText:write}});
  render(<AscentPractice data={data} />);
  fireEvent.click(screen.getByText('use this practice in ascent'));
  const both = screen.getByRole('checkbox') as HTMLInputElement;
  expect(both.checked).toBe(false);
  fireEvent.click(both);
  expect(write).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('copy progress'));
  await waitFor(() => expect(screen.getByText(/Copied\./)).toBeTruthy());
  const text = write.mock.calls[0][0];
  expect(text).toBe(bothPathsBackup(data));
  expect(text).not.toMatch(/omitted|private|ownerId|draft/);
  expect(Object.keys(parseBackup(text)).sort()).toEqual([...careIds,...interviewIds].sort());
  fireEvent.click(both);
  fireEvent.click(screen.getByText('copy progress'));
  await waitFor(() => expect(screen.getByText(/Copied\./)).toBeTruthy());
  expect(Object.keys(parseBackup(write.mock.calls[1][0])).sort()).toEqual([...careIds].sort());
});
