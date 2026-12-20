import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';
import { decodeIdentifier } from '../decoder';
import { cphqCoverage, cphqAddedLessonIds } from '../cphq-coverage';
import { cphqLessons, orderedCphqLessons } from '../cphq-lessons';
import { AigpStudy } from './AigpStudy';
import { bokCompetencies, bokCoverageClaim, bokIndicatorCount } from './coverage';
import { aigpLessons, lessonsForMinutes, minutesScheduled, orderedAigpLessons, packLessons } from './lessons';
import { aigpPractice } from './practice';
import { readCertStudy, saveCertStudy } from './progress';
import { aigpSources } from './sources';

afterEach(() => { cleanup(); localStorage.clear(); });

it('teaches before recall and labels ISO 23894 as having no natural decode', () => {
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: '10 min' }));
  expect(screen.getByRole('heading', { name: /who makes rules/ })).toBeTruthy();
  expect(screen.queryByLabelText(/which standard specifies/i)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /recall without looking/ }));
  expect(screen.getByLabelText(/who offers the AIGP credential/i)).toBeTruthy();
  fireEvent.click(screen.getByText('identifier decoder'));
  expect(screen.getAllByText(/no natural decode/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/23894 has no natural decode/)).toBeTruthy();
});

it('saves the study position and answers for one learner without writing another learner', () => {
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: /recall without looking/ }));
  fireEvent.change(screen.getByLabelText(/who offers the AIGP credential/i), { target: { value: 'IAPP' } });
  fireEvent.click(screen.getByRole('button', { name: 'pause' }));
  expect(readCertStudy('learner')?.stage).toBe('recall');
  expect(readCertStudy('learner')?.recall).toBe('IAPP');
  expect(readCertStudy('learner')?.paused).toBe(true);
  expect(readCertStudy('other')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'resume' }));
  expect(screen.getByDisplayValue('IAPP')).toBeTruthy();
});

it('schedules complete material for every budget from 5 to 120 minutes', () => {
  for (const budget of [5, 10, 15, 30, 60, 90, 120]) {
    const aigp = lessonsForMinutes(budget);
    const cphq = packLessons(orderedCphqLessons(), budget);
    expect(aigp.length).toBeGreaterThan(0);
    expect(cphq.length).toBeGreaterThan(0);
    expect(minutesScheduled(aigp)).toBeLessThanOrEqual(budget);
    expect(minutesScheduled(cphq)).toBeLessThanOrEqual(budget);
    expect(minutesScheduled(aigp)).toBeGreaterThanOrEqual(Math.min(budget, 5));
    expect(minutesScheduled(cphq)).toBeGreaterThanOrEqual(Math.min(budget, 5));
  }
  expect(minutesScheduled(lessonsForMinutes(15))).toBe(15);
  expect(minutesScheduled(lessonsForMinutes(120))).toBe(120);
  expect(minutesScheduled(packLessons(orderedCphqLessons(), 120))).toBe(120);
  expect(aigpLessons.some(lesson => lesson.id === 'standards')).toBe(true);
});

it('uses a five-minute complete lesson rather than an empty block', () => {
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: '5 min' }));
  expect(screen.getByRole('heading', { name: /OECD recommendations|five-minute contrast|training and testing types/ })).toBeTruthy();
  expect(screen.queryByRole('heading', { name: /who makes rules/ })).toBeNull();
});

it('covers every public BOK competency and performance indicator', () => {
  expect(bokCoverageClaim).toBe('complete');
  expect(bokCompetencies.map(item => item.id)).toEqual([
    'I.A', 'I.B', 'I.C', 'II.A', 'II.B', 'II.C', 'II.D', 'III.A', 'III.B', 'III.C', 'IV.A', 'IV.B', 'IV.C',
  ]);
  const ids = new Set(aigpLessons.map(lesson => lesson.id));
  expect(bokIndicatorCount()).toBeGreaterThanOrEqual(50);
  for (const item of bokCompetencies) {
    expect(item.lessonIds.length).toBeGreaterThan(0);
    expect(item.remaining).toEqual([]);
    expect(item.indicators.length).toBeGreaterThan(0);
    for (const lessonId of item.lessonIds) expect(ids.has(lessonId)).toBe(true);
    for (const indicator of item.indicators) {
      expect(indicator.lessonIds.length).toBeGreaterThan(0);
      for (const lessonId of indicator.lessonIds) expect(ids.has(lessonId)).toBe(true);
    }
  }
  expect(orderedAigpLessons()).toHaveLength(aigpLessons.length);
  expect(lessonsForMinutes(120).some(lesson => lesson.id === 'ai-types')).toBe(true);
  expect(aigpLessons.some(lesson => /risky climb|five fingers|two robots|call number/i.test(lesson.teach))).toBe(false);
  for (const lesson of aigpLessons) {
    expect(lesson.teach.length).toBeGreaterThan(80);
    expect(lesson.recall).toBeTruthy();
    expect(lesson.apply).toBeTruthy();
    for (const identifier of lesson.identifiers) expect(decodeIdentifier(identifier), identifier).toBeTruthy();
  }
});

it('shows complete BOK coverage, hard practice, and dated official logistics sources', () => {
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  expect(screen.getByText(/public BOK competencies I.A–IV.C are covered/)).toBeTruthy();
  fireEvent.click(screen.getByText('BOK coverage'));
  expect(screen.getByText(/covers every public BOK competency/)).toBeTruthy();
  fireEvent.click(screen.getByText('source inventory'));
  expect(screen.getByText(/Nonmember \$799, member \$649/)).toBeTruthy();
  expect(screen.getByText(/presented in a PDF/)).toBeTruthy();
  expect(aigpSources.every(source => source.verified === '2026-12-19')).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: 'hard practice' }));
  expect(screen.getByLabelText('hard AIGP practice')).toBeTruthy();
  expect(aigpPractice.length).toBeGreaterThanOrEqual(24);
  expect(new Set(aigpPractice.map(item => item.competency)).size).toBe(13);
});

it('schedules CPHQ outline lessons and keeps the diagnostic links', () => {
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'cphq' }));
  fireEvent.click(screen.getByRole('button', { name: '10 min' }));
  expect(screen.getByRole('heading', { name: /quality leadership/ })).toBeTruthy();
  expect(screen.getByRole('link', { name: /56-question diagnostic/ }).getAttribute('href')).toBe('/practice?q=CPHQ&challenge=1');
  expect(cphqCoverage).toHaveLength(7);
  expect(cphqAddedLessonIds().every(id => cphqLessons.some(lesson => lesson.id === id))).toBe(true);
  for (const lesson of cphqLessons) {
    for (const identifier of lesson.identifiers) expect(decodeIdentifier(identifier), identifier).toBeTruthy();
  }
});

function startWith(lessonId:string) {
  saveCertStudy('learner',{version:1,track:'aigp',minutes:120,lessonId,stage:'teach',updated:Date.now()});
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{name:/recall without looking/}));
}
it('withholds all answer cues until the learner asks for feedback',()=>{
  startWith('standards');
  expect(screen.getByRole('region',{name:'recall'}).textContent).not.toMatch(/42001|23894/);
  expect(screen.queryByRole('heading',{name:/ISO|standard/i})).toBeNull();
});
it.each([['standards','ISO/IEC 42001'],['standards','iso 42001:2023'],['gdpr','GDPR Article 22']])('recognizes the full name of %s written as %s',(id,text)=>{
  startWith(id);
  fireEvent.change(screen.getByRole('textbox'),{target:{value:text}});
  fireEvent.click(screen.getByRole('button',{name:'check recall'}));
  expect(screen.getByRole('status').textContent).toMatch(/matches the taught answer/);
});
it('rejects mixed guesses and keeps the worked answer covered on the next screen',()=>{
  startWith('standards');
  fireEvent.change(screen.getByRole('textbox'),{target:{value:'42001 or 23894'}});
  fireEvent.click(screen.getByRole('button',{name:'check recall'}));
  expect(screen.getByRole('status').textContent).not.toMatch(/matches the taught answer/);
  fireEvent.click(screen.getByRole('button',{name:/apply it to/}));
  expect(screen.queryByText('ISO/IEC 22989.')).toBeNull();
  fireEvent.click(screen.getByRole('button',{name:/compare with a worked answer/}));
  expect(screen.getByRole('status').textContent).toContain('22989');
});
it('can resume a lesson beyond the first block without returning to the start',()=>{
  startWith('five-min-contrast');
  expect(screen.getByRole('textbox').closest('label')?.textContent).toMatch(/risk management/i);
});
it('leaves the last lesson of a block for the next available block',()=>{
  render(<MemoryRouter><AigpStudy user="learner" /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button',{name:'10 min'}));
  const before=readCertStudy('learner')!.lessonId;
  fireEvent.click(screen.getByRole('button',{name:/recall without looking/}));
  fireEvent.click(screen.getByRole('button',{name:/apply it to/}));
  fireEvent.click(screen.getByRole('button',{name:/next block|block complete/}));
  expect(readCertStudy('learner')!.lessonId).not.toEqual(before);
});
