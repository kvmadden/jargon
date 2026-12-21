import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PracticeWorkspace } from '../routes/practice';
import { careIds, carePath } from './study-path';
import { answerRound, dueDay, localDay, readRound, readRounds, recallKey, saveRound, upcoming } from './recall';
import { recallItems } from './recall-items';
import { RecallPractice } from './recall-practice';
import { fresh, savePractice, storageKey } from './progress';
import { bothPathsBackup } from './care-review';

const base = +new Date(2026,11,13,23,50);
const day = localDay(base);
const finished = {...fresh(), done:true, updated:base};
const data = { 'mc-measures':finished };
const initial = upcoming(data,{})[0].state;
const key = recallKey('a','mc-measures');
const screenAt = (date:number, path=carePath, preview=false) => {
  vi.useFakeTimers();
  vi.setSystemTime(date);
  savePractice('a',data);
  return render(<MemoryRouter initialEntries={[path]}>
    <Routes><Route path="/practice/:caseId?" element={<PracticeWorkspace user="a" preview={preview} />} /></Routes>
  </MemoryRouter>);
};
const show = () => fireEvent.click(screen.getByText(/quick recall/));
afterEach(() => {cleanup();vi.useRealTimers();vi.restoreAllMocks();localStorage.clear();});

it('chooses the earliest completed case, prioritizing missed questions on a tie', () => {
  const queue = upcoming({...data,'mc-pdc':{...finished,updated:+new Date(2026,11,14),missed:[1]},
    'mc-equity':{...finished,done:false},'ai-review':finished},{});
  expect(queue.map(q=>q.id)).toEqual(['mc-pdc','mc-measures']);
  expect(queue.map(q=>q.due)).toEqual([day+2,day+2]);
  expect(localDay(+new Date(2027,2,15))-localDay(+new Date(2027,2,13))).toBe(2);
  expect(localDay(+new Date(2026,10,2))-localDay(+new Date(2026,9,31))).toBe(2);
});

it('uses actual review dates, rotates missed questions, and ends only after three different successes', () => {
  expect(answerRound(initial,true,day+1)).toBe(initial);
  const retry = answerRound(initial,false,day+4);
  expect(retry.left).toEqual([1,2,0]);
  expect(dueDay(retry)).toBe(day+5);
  expect(answerRound(retry,true,day+4)).toBe(retry);
  const one = answerRound(retry,true,day+5);
  expect(dueDay(one)).toBe(day+12);
  const two = answerRound(one,true,day+12);
  expect(dueDay(two)).toBe(day+33);
  expect(two.left).toEqual([0]);
  const again = answerRound(two,false,day+33);
  expect(dueDay(again)).toBe(day+34);
  const done = answerRound(again,true,day+34);
  expect(upcoming(data,{'mc-measures':done})).toEqual([]);
  expect(upcoming({'mc-measures':{...finished,updated:base+1}}, {'mc-measures':done})[0].state.left).toEqual([0,1,2]);
});

it('has 21 different questions with separate explanations and balanced answer positions', () => {
  const items = careIds.flatMap(id=>recallItems[id]);
  expect(new Set(items.map(q=>q.prompt)).size).toBe(21);
  for (const i of [0,1,2]) expect(items.filter(item=>item.correct===i)).toHaveLength(7);
  for(const item of items){
    expect(new Set(item.choices).size).toBe(3);
    expect(new Set(item.why).size).toBe(3);
    expect(item.why[item.correct].length).toBeGreaterThan(20);
  }
});

it('shows a review at local midnight and keeps its schedule out of the two-path export', () => {
  const page = screenAt(+new Date(2026,11,14,23,59,59));
  expect(screen.queryByText(/quick recall/)).toBeNull();
  expect(screen.getByText(/next recall · Dec 15/)).toBeTruthy();
  act(()=>{vi.advanceTimersByTime(1200);});
  show();
  const card=within(screen.getByRole('region',{name:'spaced recall'}));
  const previous=localStorage.getItem(storageKey('a'));
  const q = recallItems['mc-measures'][0];
  expect(card.getByRole('group')).toHaveAccessibleName(q.prompt);
  expect(card.getByText(q.setup)).toBeVisible();
  for (const [label, value] of q.facts!) {
    expect(card.getByText(label).nextElementSibling?.textContent).toBe(value);
  }
  const backup=bothPathsBackup(data);
  const check=card.getByText('check recall') as HTMLButtonElement;
  expect(check.disabled).toBe(true);
  fireEvent.click(card.getAllByRole('radio')[1]);
  fireEvent.click(check);
  expect(card.getByText(/Next review for this topic · Dec 22/)).toBeTruthy();
  expect(card.getByRole('link').getAttribute('href')).toBe('/practice/customer-pbr?path=interview');
  fireEvent.click(card.getByText('compare the choices'));
  expect(card.getByText(q.setup)).toBeVisible();
  for (const [label, value] of q.facts!) {
    expect(card.getByText(label).nextElementSibling?.textContent).toBe(value);
  }
  expect(readRound('a','mc-measures')?.left).toEqual([1,2]);
  expect(readRound('b','mc-measures')).toBeUndefined();
  expect(Object.keys(JSON.parse(localStorage.getItem(key)!)).sort()).toEqual(['base','day','left','retry']);
  expect(localStorage.getItem(storageKey('a'))).toBe(previous);
  expect(bothPathsBackup(data)).toBe(backup);
  fireEvent.click(card.getByText('finish review'));
  expect(screen.getByText(/next recall · Dec 22/)).toHaveFocus();
  expect(screen.queryByText(/quick recall/)).toBeNull();
  page.unmount();
  act(()=>{vi.advanceTimersByTime(1000);});
  expect(vi.getTimerCount()).toBe(0);
});

it('shows a miss and a correct explanation on a direct weekly link, then waits for another day', () => {
  const page=screenAt(+new Date(2026,11,15),'/practice/mc-access');
  show();
  const container=within(screen.getByRole('region',{name:'spaced recall'}));
  fireEvent.click(container.getAllByRole('radio')[0]);
  fireEvent.click(container.getByText('check recall'));
  expect(container.getByRole('status').textContent).toContain(recallItems['mc-measures'][0].why[0]);
  expect(container.getByRole('status').textContent).toContain(recallItems['mc-measures'][0].why[1]);
  expect(container.getByRole('link').getAttribute('href')).toBe('/practice/mc-measures');
  expect(container.getByText(/Next review for this topic · Dec 16/)).toBeTruthy();
  page.unmount();
  screenAt(+new Date(2026,11,15,20));
  expect(screen.queryByText(/quick recall/)).toBeNull();
  expect(upcoming(data,readRounds('a'))[0].state.left[0]).toBe(1);
});

it('withholds recall in previews and does not change the saved question during storage failure', () => {
  const page=screenAt(+new Date(2026,11,15),carePath,true);
  expect(screen.queryByText(/quick recall/)).toBeNull();
  page.unmount();
  render(<MemoryRouter><RecallPractice user="a" data={data} /></MemoryRouter>);
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error('blocked');});
  show();
  fireEvent.click(screen.getAllByRole('radio')[0]);
  fireEvent.click(screen.getByText('check recall'));
  expect(screen.getByText(/could not save the review/)).toBeTruthy();
  expect(localStorage.getItem(key)).toBeNull();
});

it('ignores broken state and a second tab cannot overwrite an answer already given today', () => {
  const now=+new Date(2026,11,15);
  for(const stale of [{...initial,left:[1,1]},{...initial,left:[-1]},{...initial,day:NaN},{...initial,retry:3}]){
    localStorage.setItem(key,JSON.stringify(stale));
    expect(readRound('a','mc-measures')).toBeUndefined();
  }
  screenAt(now);
  show();
  fireEvent.click(screen.getAllByRole('radio')[0]);
  const saved=answerRound(initial,true,day+2);
  saveRound('a','mc-measures',saved);
  fireEvent.click(screen.getByText('check recall'));
  expect(readRound('a','mc-measures')).toEqual(saved);
});

it('does not replace a newer completion and its recall schedule from an older tab', () => {
  const now = +new Date(2026, 11, 20);
  screenAt(now);
  show();
  fireEvent.click(screen.getAllByRole('radio')[0]);
  const freshPass = { ...finished, updated: +new Date(2026, 11, 16) };
  const updated = { 'mc-measures': freshPass };
  savePractice('a', updated);
  const newer = answerRound(upcoming(updated, {})[0].state, true, localDay(now));
  saveRound('a', 'mc-measures', newer);
  fireEvent.click(screen.getByText('check recall'));
  expect(readRound('a', 'mc-measures')).toEqual(newer);
  expect(screen.getByText(/newer attempt/i)).toBeTruthy();
});

it('keeps the right choice from standing out by length', () => {
  for (const [topic, questions] of Object.entries(recallItems)) {
    for (const q of questions) {
      const sizes = q.choices.map((answer) => answer.length);
      const longestOther = Math.max(...sizes.filter((_, i) => i !== q.correct));
      expect
        .soft(sizes[q.correct], topic + ' · ' + q.prompt)
        .toBeLessThanOrEqual(Math.max(10, longestOther * 1.33));
    }
  }
});
