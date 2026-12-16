import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Decisions } from './AnotherCase';
import { attempts, readHistory } from './sequence';

afterEach(()=>{cleanup();localStorage.clear();});
const click=(name:string|RegExp)=>fireEvent.click(screen.getByRole('button',{name}));
function answer(){
  const choice=document.querySelector('button[aria-pressed]')!;
  fireEvent.click(choice);
}

it('keeps a pause inside one learner and stops after three decisions even on reload',()=>{
  const view=render(<Decisions user="one"/>);
  click('pause · set length');click('3');
  answer();click(/1 \/ 3 · pause/);click('resume practice →');
  expect(attempts(readHistory('one'))).toBe(1);
  click('next question →');answer();click('next question →');answer();
  expect(screen.getByRole('status')).toBeTruthy();
  view.unmount();
  const other=render(<Decisions user="two"/>);
  expect(screen.queryByText('set complete')).toBeNull();
  other.unmount();
  render(<Decisions user="one"/>);
  expect(screen.getByText('set complete')).toBeTruthy();
  click('another 3 →');
  expect(screen.getByText('0 / 3 · pause')).toBeTruthy();
  expect(attempts(readHistory('one'))).toBe(3);
});

it('keeps a manually paused mix until the user resumes it',()=>{
  const view=render(<Decisions user="one"/>);
  click('pause · set length');view.unmount();
  render(<Decisions user="one"/>);
  expect(screen.getByText('practice paused')).toBeTruthy();
  click('resume practice →');
  expect(screen.queryByText('practice paused')).toBeNull();
});

it('returns to the explanation after leaving a paused mix without storing the picked answer or scoring twice',()=>{
  const view=render(<Decisions user="feedback"/>);
  click('pause · set length');click('5');
  click('np');
  const why=screen.getByRole('status').textContent;
  click(/1 \/ 5 · pause/);
  view.unmount();
  render(<Decisions user="feedback"/>);
  click('resume practice →');
  expect(screen.getByRole('status').textContent).toContain('u divides all omissions');
  expect(why).toContain('u divides all omissions');
  expect(screen.getByRole('button',{name:'np'})).toBeDisabled();
  expect(JSON.stringify(localStorage)).not.toMatch(/omission|answerIndex|guessing|selectedOption/);
  click('next question →');
  expect(screen.getByText('1 / 5 · pause')).toBeTruthy();
  expect(attempts(readHistory('feedback'))).toBe(1);
});

it('keeps the specific follow-up from one more like this across a full remount',()=>{
  const view=render(<Decisions user="target"/>);
  click('u');click('one more like this');
  const next=document.querySelector('button[aria-pressed]')!.textContent;
  click('pause · set length');
  view.unmount();
  render(<Decisions user="target"/>);
  click('resume practice →');
  expect(document.querySelector('button[aria-pressed]')!.textContent).toBe(next);
  expect(screen.queryByRole('status')).toBeNull();
  answer();
  expect(readHistory('target').orders?.count).toBe(2);
});

it('prevents a stale tab from resetting the newer set position or counting an answer twice', () => {
  const first = render(<Decisions user="tabs" />);
  click('pause · set length'); click('3');
  const second = render(<Decisions user="tabs" />);
  fireEvent.click(first.container.querySelector('button[aria-pressed]')!);
  fireEvent.click(second.container.querySelector('button[aria-pressed]')!);
  fireEvent.click(second.container.querySelector('button')!);
  cleanup();
  render(<Decisions user="tabs" />);
  expect(screen.getByText('1 / 3 · pause')).toBeVisible();
  expect(attempts(readHistory('tabs'))).toBe(1);
});
