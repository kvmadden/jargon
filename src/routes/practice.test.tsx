import { question } from '../practice/analytics/questions';
import { readHistory } from '../practice/analytics/sequence';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { PracticeWorkspace } from './practice';
import { activePlace } from '../lib/app-chrome';
import { fresh, readPractice, savePractice } from '../practice/progress';
import { cases } from '../practice/catalog';

function open(path: string) {
  return render(<MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/practice/:caseId?" element={<PracticeWorkspace user="learner" />} />
    </Routes>
  </MemoryRouter>);
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('practice navigation', () => {
  it('opens a searchable example in its case and keeps it outside recorded attempts', async () => {
    open('/practice');
    expect(screen.queryByText(/chart lab/i)).toBeNull();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'UCL' } });
    fireEvent.click(screen.getByRole('link', { name: /compare errors across unequal shifts/ }));
    // Cold imports of the chart module can exceed the default one-second
    // query timeout when the full suite shares a machine.
    fireEvent.click(await screen.findByRole('button', { name: '200' }, { timeout: 3000 }));
    expect(screen.getByText(/34 of 200 failed/)).toBeTruthy();
    expect(readPractice('learner', cases)).toEqual({});
    fireEvent.click(screen.getByRole('button', { name: /your turn/ }));
    expect(screen.queryByText('check my setup')).toBeNull();
    const answer = screen.getByRole('textbox');
    fireEvent.change(answer, { target: { value: '6' } });
    fireEvent.click(screen.getByRole('button', { name: 'see worked example' }));
    fireEvent.click(screen.getByRole('button', { name: /try it · change the audit size/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'return to question 1' }));
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('6');
  });

  it('lets someone revisit a concept while keeping missed questions intact', async () => {
    const stored = { ...fresh(), missed: [1], done: true, updated: 100 };
    savePractice('learner', { 'mc-equity': stored });
    open('/practice/mc-equity?review=1');
    expect(screen.queryByText('check my setup')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'see worked example' }));
    fireEvent.click(screen.getByRole('button', { name: /try it · change the patient mix/ }));
    fireEvent.change(await screen.findByRole('slider', { name: 'site A’s share' }), { target: { value: '80' } });
    fireEvent.click(screen.getByRole('button', { name: 'check my setup' }));
    expect(screen.getByText('you got it.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'return to question 1' }));
    expect(readPractice('learner', cases)['mc-equity']).toEqual(stored);
  });

  it('retains course filters and searches the evidence', () => {
    expect(activePlace('/practice/coverage')).toBe('plan');
    open('/practice?course=payer-pbm');
    expect(screen.queryByText('would the extra pickups pay for the pilot?')).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: /week 1.*adherence analytics/ }));
    fireEvent.click(screen.getByRole('link', { name: /back to cases/ }));
    expect(screen.getByText('Payer and PBM practice')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'CRD' } });
    expect(screen.getByText('trace a prior authorization through the workflow')).toBeTruthy();
  });

  it('keeps the next question when a missed question is reviewed separately', () => {
    const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
    const type = (value: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value } });
    open('/practice/coverage');
    click(/your turn/);
    type('51');
    click(/check my answer/);
    click(/try again/);
    type('61');
    click(/check my answer/);
    click(/next question/);
    cleanup();
    open('/practice/coverage?review=1');
    type('61');
    click(/check my answer/);
    click(/finish case/);
    expect(readPractice('learner', cases).coverage).toMatchObject({ cursor: 1, missed: [], done: false });
    cleanup();
    open('/practice/coverage');
    expect(screen.getByText(/question 2 of/)).toBeTruthy();
  });
});

describe('case activities', () => {
  it('filters cases by the work involved, keeps the course and restores the selection', () => {
    open('/practice?course=pharma-channel');
    const choose = (value: string) => fireEvent.change(screen.getByRole('combobox'), { target: { value } });
    choose('brief');
    expect(screen.queryByText('would the extra pickups pay for the pilot?')).toBeNull();
    const card = screen.getByRole('link', { name: /make the five-minute funding recommendation/ });
    expect(card.getAttribute('href')).toContain('course=pharma-channel&focus=brief');
    fireEvent.click(card);
    fireEvent.click(screen.getByRole('link', { name: /back to cases/ }));
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('brief');
    choose('number');
    expect(screen.getByText('would the extra pickups pay for the pilot?')).toBeTruthy();
    expect(screen.queryByText('make the five-minute funding recommendation')).toBeNull();
  });
  it('reopens the model after completion without writing over saved progress', () => {
    const stored = { ...fresh(), done: true, updated: 50 };
    savePractice('learner', { economics: stored });
    open('/practice?focus=model');
    expect(screen.getByText(new RegExp(cases.length + ' cases · try an interactive example'))).toBeTruthy();
    expect(screen.getByRole('link', { name: /compare errors across unequal shifts/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: /would the extra pickups pay/ }));
    fireEvent.click(screen.getByText('explore the model again'));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '10' } });
    expect(screen.getByText(/-40% ROI/)).toBeTruthy();
    expect(readPractice('learner', cases).economics).toEqual(stored);
  });
  it('keeps the worked model hidden until the full case has been completed', () => {
    open('/practice/economics?review=1');
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.queryByText('explore the model again')).toBeNull();
  });
});

describe('learning from a different scenario', () => {
  it('finds mixed practice from the catalog without advancing the weekly path', async () => {
    open('/practice');
    fireEvent.click(screen.getByRole('link', { name: /CPHQ · try a mixed question/ }));
    await screen.findByRole('region', { name: 'mixed CPHQ practice' });
    fireEvent.click(screen.getByRole('button', { name: 'np' }));
    fireEvent.click(screen.getByRole('button', { name: 'one more like this' }));
    expect(screen.getByText(/9 of 120 consent forms/)).toBeTruthy();
    expect(readPractice('learner', cases)).toEqual({});
    cleanup();
    open('/practice?path=managed-care&q=CPHQ');
    expect(screen.queryByRole('region', { name: 'mixed CPHQ practice' })).toBeNull();
  });

  it('opens AIGP teach-first study from the catalog without starting a CPHQ diagnostic', () => {
    open('/practice');
    fireEvent.click(screen.getByRole('link', { name: /AIGP · teach first/ }));
    expect(screen.getByRole('heading', { name: 'AIGP practice' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /who makes rules/ })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'mixed CPHQ practice' })).toBeNull();
    fireEvent.click(screen.getByText('identifier decoder'));
    expect(screen.getByText(/23894 has no natural decode/)).toBeTruthy();
  });

  it('keeps an incorrect attempt and the saved queue intact on a visual detour', async () => {
    open('/practice/exam-six-sigma');
    fireEvent.click(screen.getByRole('button', { name: /^your turn/ }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'check my answer' }));
    const before = readPractice('learner', cases);
    fireEvent.click(screen.getByRole('button', { name: 'work it out visually' }));
    fireEvent.click(await screen.findByRole('button', { name: '200' }));
    fireEvent.click(screen.getByRole('button', { name: 'return to question 1' }));
    expect(screen.getByRole('button', { name: 'try again' })).toBeTruthy();
    expect(readPractice('learner', cases)).toEqual(before);
  });
});

describe('whole-catalog practice', () => {
  it('keeps a course mix in scope, including its example and follow-up', async () => {
    open('/practice?course=pl300-power-bi');
    fireEvent.click(screen.getByRole('link', { name: /mix these cases/ }));
    const first = question('bi-prepare', 0);
    await screen.findByText(first.prompt);
    expect(screen.queryByText(first.why)).toBeNull();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByText(first.choices[first.correct]));
    expect(readHistory('learner')['bi-prepare']).toMatchObject({ right: 1, revisit: true });
    fireEvent.click(screen.getByRole('button', { name: /try it visually/ }));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '3' } });
    expect(screen.getAllByRole('status').map(s => s.textContent).join(' ')).toContain('18');
    fireEvent.click(screen.getByRole('button', { name: 'one more like this' }));
    expect(screen.getByText(question('bi-prepare', 1).prompt)).toBeTruthy();
    expect(readPractice('learner', cases)).toEqual({});
    fireEvent.click(screen.getByRole('link', { name: /browse cases/ }));
    expect(screen.queryByText(cases.find(c => c.id === 'code-api')!.title)).toBeNull();
    expect(screen.getByText(cases.find(c => c.id === 'bi-model')!.title)).toBeTruthy();
  });
  it('starts in the selected vocabulary path and keeps the path on return', async () => {
    open('/practice?track=git-cli&mix=1');
    await screen.findByText(question('code-branch', 0).prompt);
    expect(screen.getByText('git + cli practice')).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: /browse cases/ }));
    expect(screen.queryByText(cases.find(c => c.id === 'coverage')!.title)).toBeNull();
    fireEvent.click(screen.getByText(cases.find(c => c.id === 'code-review')!.title));
    fireEvent.click(screen.getByRole('link', { name: /back to cases/ }));
    expect(screen.getByText('git + cli practice')).toBeTruthy();
  });

  it('opens the coding model from search and lets one switch change the result', async () => {
    open('/practice/code-api?example=1');
    await screen.findByText('one too many ·');
    fireEvent.click(screen.getByRole('button', { name: 'reuse key' }));
    expect(screen.getByText('one ticket ·')).toBeTruthy();
    expect(readHistory('learner')).toEqual({});
  });
});

it.each(['/practice?q=CPHQ', '/practice?q=Six%20Sigma&mix=1'])('reopens the exact paused mix from the catalog at %s', async path => {
  const view = open(path);
  const pause = await screen.findByRole('button', { name: 'pause · set length' }, { timeout: 4000 });
  const choices = () => [...document.querySelectorAll('button[aria-pressed]')].map(b => b.textContent);
  const first = choices();
  expect(first).toHaveLength(4);
  fireEvent.click(pause);
  expect(JSON.stringify(localStorage)).not.toContain('Six Sigma');
  view.unmount();
  open('/practice');
  fireEvent.click(screen.getByRole('link', { name: /resume mixed practice/ }));
  await screen.findByRole('button', { name: 'pause · set length' });
  expect(choices()).toEqual(first);
  fireEvent.click(document.querySelector('button[aria-pressed]')!);
  fireEvent.click(screen.getByRole('button', { name: 'pause · set length' }));
  fireEvent.click(screen.getByRole('button', { name: 'finish here' }));
  expect(screen.getByRole('searchbox')).toBeTruthy();
  expect(screen.queryByRole('link', { name: /resume mixed practice/ })).toBeNull();
  expect(Object.keys(readHistory('learner'))).toHaveLength(1);
});
