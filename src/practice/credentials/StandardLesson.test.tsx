import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { StandardLesson } from './StandardLesson';
import { firstFile, manuals, practiceOrder, pristineFile } from './standard-files';

afterEach(cleanup);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it.each(practiceOrder.map((i, trial) => [trial, i] as const))(
  'withholds the document key and distinguishes both reasons in case %i',
  (trial, i) => {
    const g = manuals[i]!;
    const state = pristineFile({ ...firstFile(), read: [0, 1, 2, 3], first: trial }, trial);
    const view = render(<StandardLesson state={state} />);
    click('Show a hint');
    const next = { ...state, help: true };
    view.rerender(<StandardLesson state={next} />);
    const prompt = view.container.querySelector('.std-problem')!;
    expect(prompt.textContent?.replace(/\s/g, '')).not.toMatch(/42001|42005|22989|23894/);
    expect(prompt.querySelector('[role=status]')?.textContent?.length).toBeGreaterThan(25);
    view.rerender(<StandardLesson state={{ ...next, stage: 'explain', pick: i }} />);
    const reasons = within(screen.getByRole('group', { name: 'Reason' })).getAllByRole('button');
    expect(reasons).toHaveLength(2);
    expect(reasons.map((n) => n.textContent)).toEqual(expect.arrayContaining([g.reason, g.near]));
    expect(Math.abs(g.reason.length - g.near.length)).toBeLessThan(24);
  },
);

it('does not award unassisted credit for a hint, even with both choices right', () => {
  render(<StandardLesson />);
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: /^Next ·/ }));
  click('Try four new cases');
  for (const [trial, i] of practiceOrder.entries()) {
    const g = manuals[i]!;
    if (trial === 0) click('Show a hint');
    click('ISO/IEC ' + g.number);
    click('Choose the reason');
    click(g.reason);
    click('Check my reasoning');
    expect(screen.getByText(trial === 0 ? 'Right with a hint' : 'Right number and reason')).toBeVisible();
    if (trial !== 3) click('Next case');
  }
  expect(screen.getByText('3 of 4')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Review 42005' })).toBeVisible();
});
