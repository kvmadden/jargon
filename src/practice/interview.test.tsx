import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PracticeWorkspace } from '../routes/practice';
import { interviewCases, interviewGroups, cases } from './catalog';
import { interviewBackup } from './care-review';
import { careerCases } from './career-cases';
import { parseBackup } from './backup';
import { fresh, readPractice, savePractice } from './progress';
import { rehearsal, Rehearsal } from './rehearsal';
import { careIds, interviewIds, interviewPath, studySignIn, studyDestination, studySignInReturn } from './study-path';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function open(path: string) {
  return render(<MemoryRouter initialEntries={[path]}>
    <Routes><Route path="/practice/:caseId?" element={<PracticeWorkspace user="learner" />} /></Routes>
  </MemoryRouter>);
}

it('links actual cases, keeps only known sign-in destinations and reuses progress across topics', () => {
  expect(interviewGroups).toHaveLength(5);
  expect(interviewCases).toHaveLength(16);
  expect(interviewCases.map(item => item.id)).toEqual(interviewIds);
  expect(new Set([...interviewIds, ...careIds]).size).toBe(23);
  for (const item of interviewCases) expect(cases.find(c => c.id === item.id)).toBe(item);
  const origin = 'https://example.test';
  for (const path of [interviewPath, ...interviewIds.map(id => '/practice/' + id + '?path=interview')]) {
    const url = new URL(path, origin);
    const entry = studySignIn(url.pathname, url.search + '&role=ignored');
    const search = new URL(entry, origin).search;
    expect(entry).not.toContain('ignored');
    expect(studyDestination(search)).toBe(path);
    expect(studySignInReturn({ origin, search })).toBe(origin + entry);
  }
  expect(studyDestination('?study=ai-review%2F..')).toBe('/home');
  expect(studyDestination('?study=//example.test')).toBe('/home');
  savePractice('learner', { launch: { ...fresh(), updated: 15, done: true },
    'mc-access': { ...fresh(), updated: 10, missed: [0] } });
  open(interviewPath);
  expect(screen.getByText('1 of 16 finished')).toBeTruthy();
  expect(screen.queryByText(/review missed questions/)).toBeNull();
  expect(screen.getByRole('link', { name: /try this case/ }).getAttribute('href')).toBe('/practice/customer-pbr?path=interview');
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'packet' } });
  const card = screen.getByRole('link', { name: /99% accurate/ });
  expect(card.getAttribute('href')).toContain('?path=interview');
  fireEvent.click(card);
  fireEvent.click(screen.getByRole('link', { name: /back to cases/ }));
  expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('packet');
});

it.each(careerCases)('supports a complete decision and a fresh interview on $id', item => {
  const path = '/practice/' + item.id + '?path=interview';
  open(path);
  const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
  click(/your turn/);
  item.challenges.forEach((q, i) => {
    if (q.kind === 'choice') fireEvent.click(screen.getAllByRole('radio')[q.correct]);
    else fireEvent.change(screen.getByRole('textbox'), { target: { value: q.kind === 'number' ? String(q.answer) : 'private example' } });
    click(q.kind === 'brief' ? /compare my response/ : /check my answer/);
    if (q.kind === 'brief') screen.getAllByRole('checkbox').forEach(check => fireEvent.click(check));
    click(i === 2 ? /finish case/ : /next question/);
  });
  click(/show follow-up/);
  expect(screen.getByText('one more question')).toBeTruthy();
  expect(readPractice('learner', cases)[item.id]?.done).toBe(true);
  expect(JSON.stringify(localStorage)).not.toContain('private example');
  cleanup();
  open(path);
  fireEvent.click(screen.getByText('practice the interview again'));
  expect(screen.getByText('try it in an interview')).toBeTruthy();
  expect(readPractice('learner', cases)[item.id]?.done).toBe(true);
});

it('counts down to the case-specific follow-up, allows early finish, and stops on unmount', () => {
  vi.useFakeTimers();
  const view = render(<Rehearsal id="ai-review" />);
  fireEvent.click(screen.getByText('start 60 seconds'));
  act(() => { vi.advanceTimersByTime(47000); });
  expect(screen.getByRole('timer').textContent).toContain('13 seconds');
  act(() => { vi.advanceTimersByTime(13000); });
  expect(screen.getByText(rehearsal['ai-review'][1])).toBeTruthy();
  fireEvent.click(screen.getByText('practice again'));
  expect(screen.queryByText(rehearsal['ai-review'][1])).toBeNull();
  fireEvent.click(screen.getByText('finish early'));
  expect(screen.getByText('one more question')).toBeTruthy();
  fireEvent.click(screen.getByText('practice again'));
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('copies only this set, excludes written work and offers a file fallback', async () => {
  const record = { ...fresh(), updated: 12, done: true, draft: 'sensitive' };
  const progress = { 'ai-review': record, 'mc-value': record, coverage: record };
  const write = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('unavailable'));
  vi.stubGlobal('navigator', { clipboard: { writeText: write } });
  savePractice('learner', progress);
  const raw = interviewBackup(progress);
  expect(raw).not.toMatch(/mc-value|sensitive|draft|coverage/);
  expect(Object.keys(parseBackup(raw))).toEqual(['ai-review']);
  open(interviewPath);
  fireEvent.click(screen.getByText('use this practice in ascent'));
  expect(write).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('copy progress'));
  await waitFor(() => expect(screen.getByText(/Copied\./)).toBeTruthy());
  expect(write).toHaveBeenCalledWith(raw);
  fireEvent.click(screen.getByText('copy progress'));
  await waitFor(() => expect(screen.getByText(/Copy is unavailable/)).toBeTruthy());
  expect(screen.getByText('save interview progress')).toBeTruthy();
});

it('allows one-minute practice for every linked case without an attempt or an answer in progress', () => {
  for (const id of [...careIds, ...interviewIds]) {
    open('/practice/' + id);
    fireEvent.click(screen.getByRole('button', { name: /rehearse now/ }));
    expect(screen.getByText(rehearsal[id][0])).toBeTruthy();
    const link = screen.getByRole('link',{name:/practice this topic in ascent/});
    expect(link.getAttribute('href')).toBe('https://ascent.kvmadden.com/#managed-care/' + id);
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.getAttribute('target')).toBe('_blank');
    fireEvent.click(screen.getByText('show follow-up'));
    expect(screen.getByText(rehearsal[id][1])).toBeTruthy();
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    fireEvent.click(screen.getByText('compare with a fictional answer'));
    expect(screen.getByText('answering the follow-up')).toBeTruthy();
    cleanup();
  }
  expect(readPractice('learner', cases)).toEqual({});
});

it('keeps rehearsal choices temporary and preserves a partially answered question', () => {
  const stored = { ...fresh(), cursor: 1, missed: [0], updated: 99 };
  savePractice('learner', { 'mc-pdc': stored });
  open('/practice/mc-pdc');
  const input = screen.getByRole('textbox') as HTMLInputElement;
  fireEvent.change(input, { target: { value: '61' } });
  fireEvent.click(screen.getByText(/rehearse now/));
  fireEvent.click(screen.getByText('my experience'));
  fireEvent.click(screen.getByText('show follow-up'));
  const checks = screen.getAllByRole('checkbox');
  for (const check of checks) fireEvent.click(check);
  expect(screen.getByText(/half the time/)).toBeTruthy();
  fireEvent.click(screen.getByText('this case'));
  expect(screen.queryByText('one more question')).toBeNull();
  fireEvent.click(screen.getByText('show follow-up'));
  expect(screen.getAllByRole('checkbox').every(box => !(box as HTMLInputElement).checked)).toBe(true);
  fireEvent.click(screen.getByText('close rehearsal'));
  expect(screen.queryByText('one more question')).toBeNull();
  expect(input.value).toBe('61');
  expect(readPractice('learner', cases)['mc-pdc']).toEqual(stored);
});

it.each([false, true])('stops the clock when closing a rehearsal, completed %s', done => {
  vi.useFakeTimers();
  if (done) savePractice('learner', { 'mc-value': { ...fresh(), done, updated: 44 } });
  open('/practice/mc-value');
  const start = () => fireEvent.click(screen.getByText(/practice the interview again|rehearse now/));
  start();
  fireEvent.click(screen.getByText('start 60 seconds'));
  expect(screen.getByRole('timer')).toBeTruthy();
  fireEvent.click(screen.getByText('close rehearsal'));
  act(() => { vi.advanceTimersByTime(61000); });
  start();
  expect(screen.getByText('start 60 seconds')).toBeTruthy();
  expect(screen.queryByText('one more question')).toBeNull();
  expect(readPractice('learner', cases)['mc-value']?.done ?? false).toBe(done);
});

it('keeps rehearsals out of the preview workspace and unrelated cases', () => {
  render(<MemoryRouter initialEntries={['/practice/mc-access']}>
    <Routes><Route path="/practice/:caseId" element={<PracticeWorkspace user="demo" preview />} /></Routes>
  </MemoryRouter>);
  expect(screen.queryByText(/rehearse now/)).toBeNull();
  cleanup();
  open('/practice/coverage');
  expect(screen.queryByText(/rehearse now/)).toBeNull();
});
