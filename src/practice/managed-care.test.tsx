import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PracticeWorkspace } from '../routes/practice';
import { careIds, carePath, studyDestination, studySignIn, studySignInReturn } from './study-path';
import { managedCareCases } from './managed-care';
import { careBackup } from './care-review';
import { parseBackup } from './backup';
import { cases, extensions, weeks } from './catalog';
import { fresh, isCorrect, readPractice, savePractice } from './progress';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

function open(path: string) {
  return render(<MemoryRouter initialEntries={[path]}>
    <Routes><Route path="/practice/:caseId?" element={<PracticeWorkspace user="learner" />} /></Routes>
  </MemoryRouter>);
}

describe('managed care field cases', () => {
  it('keeps the original course intact and a stable three-question contract with ascent', () => {
    expect(weeks).toHaveLength(9);
    expect(managedCareCases.map(c => c.id)).toEqual(careIds);
    expect(managedCareCases.map(c => c.week)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const c of managedCareCases) {
      expect(c.challenges).toHaveLength(3);
      expect(cases.some(x => x.id === extensions[c.id])).toBe(true);
      expect(c.programIds).toContain('payer-pbm');
    }
    const numeric = managedCareCases.flatMap(c => c.challenges.filter(q => q.kind === 'number'));
    expect(numeric.map(q => q.answer)).toEqual([65, 24, 80, 60, 82, 40, 15, 0.6, 6]);
    expect(isCorrect(numeric[7], '0.60')).toBe(true);
    expect(isCorrect(numeric[7], '60%')).toBe(false);
  });

  it('restricts sign-in returns to the known path and exact lesson ids', () => {
    const origin = 'https://example.test';
    for (const destination of [carePath, ...careIds.map(id => '/practice/' + id)]) {
      const url = new URL(destination, origin);
      const entry = studySignIn(url.pathname, url.search);
      const search = new URL(entry, origin).search;
      expect(studyDestination(search)).toBe(destination);
      expect(studySignInReturn({ origin, search: search + '&note=discard' })).toBe(origin + entry);
    }
    expect(studySignIn('/practice/mc-value/other', '')).toBe('/');
    expect(studySignIn('/plan', '?path=managed-care')).toBe('/');
    expect(studySignInReturn({ origin, search: '', hash: '#/?study=mc-pdc' })).toBe(origin + '/?study=mc-pdc');
    expect(studySignInReturn({ origin, search: '', hash: '#/?study=other' })).toBe(origin + '/');
    for (const search of ['', '?study=constructor', '?study=//elsewhere.test', '?study=mc-access%2F..']) {
      expect(studyDestination(search)).toBe('/home');
      expect(studySignInReturn({ origin, search })).toBe(origin + '/');
    }
  });

  it('shows only this path, resumes its next case, and exposes the median and underlying values', () => {
    savePractice('learner', { coverage: { ...fresh(), updated: 10, missed: [0] },
      'mc-measures': { ...fresh(), updated: 12, done: true } });
    open(carePath);
    expect(screen.getByText('1 of 7 finished')).toBeTruthy();
    expect(screen.queryByText('find the refill gap')).toBeNull();
    expect(screen.queryByText(/review missed questions/)).toBeNull();
    expect(screen.getByRole('link', { name: /try this case/ }).getAttribute('href')).toBe('/practice/mc-access?path=managed-care');
    fireEvent.click(screen.getByRole('link', { name: /would you coach/ }));
    expect(screen.getByRole('img', { name: /Baseline median 50%/ })).toBeTruthy();
    expect(screen.getByText('week 16 · 50%', { selector: 'li' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /back to cases/ }).getAttribute('href')).toBe(carePath);
  });

  it('keeps the review queue separate from completion and excludes drafts and unrelated cases', () => {
    const record = { ...fresh(), updated: 100, done: true, missed: [1], draft: 'private', account: 'secret' };
    const raw = careBackup({ coverage: record, 'mc-measures': record });
    expect(raw).not.toMatch(/coverage|private|secret|account|draft/);
    expect(parseBackup(raw)).toEqual({ 'mc-measures': { cursor: 0, updated: 100, done: true, missed: [1] } });
  });

  it.each(managedCareCases)('completes $id and offers a private interview rehearsal', item => {
    open('/practice/' + item.id);
    const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
    expect(screen.getByRole('link', { name: /← managed care/ }).getAttribute('href')).toBe(carePath);
    click(/your turn/);
    item.challenges.forEach((q, i) => {
      if (q.kind === 'choice') fireEvent.click(screen.getAllByRole('radio')[q.correct]);
      else fireEvent.change(screen.getByRole('textbox'), { target: { value: q.kind === 'number' ? String(q.answer) : 'private draft' } });
      click(q.kind === 'brief' ? /compare my response/ : /check my answer/);
      if (q.kind === 'brief') screen.getAllByRole('checkbox').forEach(check => fireEvent.click(check));
      click(i === 2 ? /finish case/ : /next question/);
    });
    expect(screen.getByText('try it in an interview')).toBeTruthy();
    fireEvent.click(screen.getByText('use this practice in ascent'));
    const link = screen.getByRole('link', { name: /open ascent/ });
    expect(link.getAttribute('href')).toBe('https://ascent.kvmadden.com/#managed-care');
    expect(link.getAttribute('rel')).toContain('noreferrer');
    expect(readPractice('learner', cases)[item.id]).toMatchObject({ done: true, missed: [] });
    expect(JSON.stringify(localStorage)).not.toContain('private draft');
  });
});

it('distinguishes a tied week, a break and an earlier shift without changing the case', () => {
  savePractice('learner', { 'mc-variation': { ...fresh(), updated: 10, done: true } });
  open('/practice/mc-variation');
  fireEvent.click(screen.getByText('explore the model again'));
  expect(screen.getByText(/First upward shift in week 19/)).toBeTruthy();
  const slider = screen.getByRole('slider');
  fireEvent.change(slider, { target: { value: '49' } });
  expect(screen.getByText(/No upward shift by week 19/)).toBeTruthy();
  fireEvent.change(slider, { target: { value: '51' } });
  expect(screen.getByText(/First upward shift in week 18/)).toBeTruthy();
  const data = managedCareCases[4].evidence;
  expect(data.kind === 'run' && data.values[15][1]).toBe(50);
});
