import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { PracticeWorkspace } from '../routes/practice';
import { cases } from './catalog';
import { fresh, readPractice, savePractice } from './progress';

function open(user: string, path: string) {
  render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/practice/:caseId?" element={<PracticeWorkspace user={user} preview />} />
  </Routes></MemoryRouter>);
}

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const follow = (name: string | RegExp) => fireEvent.click(screen.getByRole('link', { name }));
const type = (value: string) => fireEvent.change(screen.getByRole('textbox'), { target: { value } });

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

it('pauses, resumes, browses and explicitly discards a draft without advancing the cursor', () => {
  open('pause', '/practice/coverage?course=payer-pbm');
  press(/^your turn/);
  const original = readPractice('pause', cases);
  type('77.125');
  press('pause case');
  expect(screen.queryByRole('textbox')).toBeNull();
  press('resume case');
  expect(screen.getByDisplayValue('77.125')).toBeTruthy();
  press('pause case');
  follow('browse cases');
  follow(/find the refill gap/);
  expect(screen.getByDisplayValue('77.125')).toBeTruthy();
  press('pause case');
  follow('discard this answer and leave');
  follow(/find the refill gap/);
  expect(screen.queryByDisplayValue('77.125')).toBeNull();
  expect(readPractice('pause', cases)).toEqual(original);
});

it('keeps a written comparison in tab memory only and isolates learners', () => {
  const saved = { delivery: { ...fresh(), updated: 9, cursor: 2 } };
  savePractice('one', saved);
  savePractice('two', saved);
  open('one', '/practice/delivery');
  type('synthetic first draft');
  press('compare my response');
  fireEvent.click(screen.getAllByRole('checkbox')[0]!);
  press('pause case');
  expect(JSON.stringify([localStorage, sessionStorage])).not.toContain('synthetic first draft');
  cleanup();
  open('two', '/practice/delivery');
  expect(screen.queryByDisplayValue('synthetic first draft')).toBeNull();
  cleanup();
  open('one', '/practice/delivery');
  expect(screen.getByDisplayValue('synthetic first draft')).toBeTruthy();
  expect(screen.getAllByRole('checkbox', { checked: true })).toHaveLength(1);
});

it('restores missed feedback without another attempt and keeps the miss on correction', () => {
  savePractice('retry', { coverage: { ...fresh(), updated: 7, cursor: 1, missed: [0] } });
  open('retry', '/practice/coverage?review=1');
  type('7');
  press('check my answer');
  const before = readPractice('retry', cases);
  press('pause review');
  cleanup();
  open('retry', '/practice/coverage?review=1');
  expect(readPractice('retry', cases)).toEqual(before);
  press('try again');
  type('61');
  press('check my answer');
  press('finish case');
  expect(readPractice('retry', cases).coverage).toMatchObject({ cursor: 1, missed: [0] });
  cleanup();
  open('retry', '/practice/coverage?review=1');
  expect(screen.queryByDisplayValue('61')).toBeNull();
});

it('surfaces a first-question draft in the catalog before a durable cursor exists', () => {
  render(<MemoryRouter initialEntries={['/practice/coverage']}><Routes>
    <Route path="/practice/:caseId?" element={<PracticeWorkspace user="first-click" />} />
  </Routes></MemoryRouter>);
  press(/^your turn/);
  type('77.125');
  press('pause case');
  follow('browse cases');
  follow(/^resume case →/);
  expect(screen.getByDisplayValue('77.125')).toBeTruthy();
  expect(screen.getByText(/question 1 of /)).toBeTruthy();
});

it('keeps an explicitly saved response separate from progress, backup, and other learners', () => {
  const record = { delivery: { ...fresh(), updated: 42, cursor: 2 } };
  savePractice('writer', record);
  const load = () => render(<MemoryRouter initialEntries={['/practice/delivery']}><Routes>
    <Route path="/practice/:caseId?" element={<PracticeWorkspace user="writer" />} />
  </Routes></MemoryRouter>);
  load();
  type('a fictional decision');
  press('pause case');
  expect(JSON.stringify(localStorage)).not.toContain('a fictional decision');
  press('save draft on this device');
  expect(JSON.stringify(localStorage)).toContain('a fictional decision');
  expect(readPractice('writer', cases)).toEqual(record);
  expect(JSON.stringify(sessionStorage)).not.toContain('a fictional decision');
  cleanup();
  open('someone-else', '/practice/delivery');
  expect(screen.queryByDisplayValue('a fictional decision')).toBeNull();
  cleanup();
  load();
  press('pause case');
  follow('discard this answer and leave');
  expect(JSON.stringify(localStorage)).not.toContain('a fictional decision');
});

it('keeps the saved number through a miss on the same question without saving later typing', () => {
  render(<MemoryRouter initialEntries={['/practice/coverage']}><Routes>
    <Route path="/practice/:caseId?" element={<PracticeWorkspace user="miss" />} />
  </Routes></MemoryRouter>);
  press(/^your turn/);
  type('77.125');press('pause case');press('save draft on this device');press('resume case');
  type('28');press('check my answer');
  const record = readPractice('miss', cases).coverage!;
  const row = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('jargon:practice:response:'))!)!);
  expect(row.updated).toBe(record.updated);
  expect(row.value).toBe('77.125');
  expect(row.missed).toBe(true);
});

it('does not replace a later cursor when an older tab checks a wrong answer', () => {
  open('newer-progress', '/practice/coverage');
  press(/^your turn/);
  type('28');
  const newer = { coverage: { ...fresh(), cursor: 1, updated: Date.now() + 1 } };
  savePractice('newer-progress', newer);
  press('check my answer');
  expect(readPractice('newer-progress', cases)).toEqual(newer);
  expect(screen.getByRole('button', { name: 'reload saved case' })).toBeTruthy();
});
